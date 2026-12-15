(function (global) {
  'use strict';

  global.KrillionEngine = global.KrillionEngine || {};

  let ctx = null;
  let enabled = true;
  let ambientEnabled = false;
  let ambientNodes = null;

  function ensureContext() {
    try {
      if (!ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function unlock() {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      // Silent 1-sample buffer to unlock iOS/Safari audio
      const buffer = audioCtx.createBuffer(1, 1, 22050);
      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.connect(audioCtx.destination);
      src.start(0);
      if (ambientEnabled && enabled && !ambientNodes) {
        startAmbient();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function startAmbient() {
    try {
      if (!enabled || !ambientEnabled || ambientNodes) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;

      // Subtle warm cosmic space-pad hum (detuned root + fifth + sub drone)
      const oscRoot = audioCtx.createOscillator();
      oscRoot.type = 'sine';
      oscRoot.frequency.setValueAtTime(110, now);

      const oscFifth = audioCtx.createOscillator();
      oscFifth.type = 'triangle';
      oscFifth.frequency.setValueAtTime(164.81, now);
      oscFifth.detune.setValueAtTime(4, now);

      const oscSub = audioCtx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(55, now);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, now);
      filter.Q.setValueAtTime(0.9, now);

      // Slow cosmic shimmer LFO gently breathing the pad filter
      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, now);

      const lfoGain = audioCtx.createGain();
      lfoGain.gain.setValueAtTime(120, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const rootGain = audioCtx.createGain();
      rootGain.gain.setValueAtTime(0.28, now);

      const fifthGain = audioCtx.createGain();
      fifthGain.gain.setValueAtTime(0.14, now);

      const subGain = audioCtx.createGain();
      subGain.gain.setValueAtTime(0.32, now);

      const masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(0.036, now + 1.4);

      oscRoot.connect(rootGain);
      oscFifth.connect(fifthGain);
      oscSub.connect(subGain);

      rootGain.connect(filter);
      fifthGain.connect(filter);
      subGain.connect(filter);

      filter.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      oscRoot.start(now);
      oscFifth.start(now);
      oscSub.start(now);
      lfo.start(now);

      ambientNodes = {
        oscRoot,
        oscFifth,
        oscSub,
        lfo,
        masterGain
      };
    } catch (e) {
      ambientNodes = null;
    }
  }

  function stopAmbient() {
    if (!ambientNodes) return;
    const nodes = ambientNodes;
    ambientNodes = null;
    try {
      if (ctx) {
        const now = ctx.currentTime;
        nodes.masterGain.gain.cancelScheduledValues(now);
        nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
        nodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
      setTimeout(function () {
        try {
          nodes.oscRoot.stop();
          nodes.oscFifth.stop();
          nodes.oscSub.stop();
          nodes.lfo.stop();
          nodes.oscRoot.disconnect();
          nodes.oscFifth.disconnect();
          nodes.oscSub.disconnect();
          nodes.masterGain.disconnect();
        } catch (e) {}
      }, 420);
    } catch (e) {}
  }

  function setEnabled(bool) {
    enabled = Boolean(bool);
    if (!enabled) {
      stopAmbient();
    } else if (ambientEnabled) {
      startAmbient();
    }
  }

  function setAmbient(bool) {
    ambientEnabled = Boolean(bool);
    if (ambientEnabled && enabled) {
      startAmbient();
    } else {
      stopAmbient();
    }
  }

  function getReadyContext() {
    if (!enabled) return null;
    return ensureContext();
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const startTime = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, startTime);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
      }

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume || 0.12, startTime + Math.min(0.012, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch (e) {}
  }

  function playPadNote(freq, duration, volume, delay) {
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const startTime = audioCtx.currentTime + (delay || 0);
      const oscA = audioCtx.createOscillator();
      const oscB = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      oscA.type = 'sine';
      oscA.frequency.setValueAtTime(freq, startTime);

      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(freq, startTime);
      oscB.detune.setValueAtTime(6, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4800, freq * 3.2), startTime);

      const gB = audioCtx.createGain();
      gB.gain.setValueAtTime(0.35, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume || 0.11, startTime + Math.min(0.025, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      oscA.connect(filter);
      oscB.connect(gB);
      gB.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.03);
      oscB.stop(startTime + duration + 0.03);
    } catch (e) {}
  }

  function playClick() {
    // Crisp retro-futuristic telemetry key chirp
    playTone(1380, 920, 0.032, 'triangle', 0.075, 0);
    playTone(2120, 1760, 0.022, 'sine', 0.035, 0.012);
  }

  function playBubble() {
    // Soft space-comms chime / thruster telemetry blip
    playTone(540, 980, 0.075, 'sine', 0.085, 0);
    playTone(1080, 1320, 0.09, 'triangle', 0.045, 0.025);
  }

  function playSonar() {
    // Sci-fi orbital radar sweep ping
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;

      const sweepOsc = audioCtx.createOscillator();
      const sweepGain = audioCtx.createGain();
      sweepOsc.type = 'sine';
      sweepOsc.frequency.setValueAtTime(420, now);
      sweepOsc.frequency.exponentialRampToValueAtTime(1760, now + 0.16);
      sweepGain.gain.setValueAtTime(0.0001, now);
      sweepGain.gain.linearRampToValueAtTime(0.06, now + 0.02);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      sweepOsc.connect(sweepGain);
      sweepGain.connect(audioCtx.destination);
      sweepOsc.start(now);
      sweepOsc.stop(now + 0.24);

      const pingOsc = audioCtx.createOscillator();
      const pingHarm = audioCtx.createOscillator();
      const harmGain = audioCtx.createGain();
      const pingGain = audioCtx.createGain();

      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(1318.51, now + 0.08);
      pingHarm.type = 'triangle';
      pingHarm.frequency.setValueAtTime(2637.02, now + 0.08);

      harmGain.gain.setValueAtTime(0.22, now + 0.08);

      pingGain.gain.setValueAtTime(0.0001, now + 0.08);
      pingGain.gain.linearRampToValueAtTime(0.12, now + 0.1);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

      pingOsc.connect(pingGain);
      pingHarm.connect(harmGain);
      harmGain.connect(pingGain);
      pingGain.connect(audioCtx.destination);

      pingOsc.start(now + 0.08);
      pingHarm.start(now + 0.08);
      pingOsc.stop(now + 1.08);
      pingHarm.stop(now + 1.08);
    } catch (e) {}
  }

  function playTick() {
    playTone(1120, 880, 0.028, 'triangle', 0.055, 0);
  }

  function playDangerTick() {
    playTone(1480, 1080, 0.048, 'square', 0.055, 0);
    playTone(1760, 1320, 0.042, 'triangle', 0.05, 0.055);
  }

  function playMiss() {
    // Low power-down telemetry drop
    playTone(210, 74, 0.25, 'sawtooth', 0.065, 0);
    playTone(140, 52, 0.3, 'sine', 0.1, 0.03);
  }

  function playDecoyGlitch() {
    // Cheeky FM glitch warble for Decoy Signal ('too_clever')
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const carrier = audioCtx.createOscillator();
      const mod = audioCtx.createOscillator();
      const modGain = audioCtx.createGain();
      const gain = audioCtx.createGain();

      carrier.type = 'triangle';
      carrier.frequency.setValueAtTime(620, now);
      carrier.frequency.setValueAtTime(465, now + 0.09);
      carrier.frequency.exponentialRampToValueAtTime(240, now + 0.36);

      mod.type = 'square';
      mod.frequency.setValueAtTime(28, now);
      mod.frequency.linearRampToValueAtTime(14, now + 0.36);
      modGain.gain.setValueAtTime(95, now);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      carrier.connect(gain);
      gain.connect(audioCtx.destination);

      carrier.start(now);
      mod.start(now);
      carrier.stop(now + 0.4);
      mod.stop(now + 0.4);
    } catch (e) {}
  }

  function playTier(tierId) {
    if (!enabled) return;
    switch (tierId) {
      case 'miss':
        playMiss();
        break;
      case 'plankton':
        // Gravity Well: muted low-orbit telemetry pulse
        playTone(392, 329.63, 0.14, 'triangle', 0.085, 0);
        break;
      case 'too_clever':
        // Decoy Signal: cheeky FM glitch warble
        playDecoyGlitch();
        break;
      case 'schooler':
        // Low Orbit: crisp two-tone telemetry chime
        playPadNote(523.25, 0.16, 0.1, 0);
        playPadNote(783.99, 0.22, 0.11, 0.075);
        break;
      case 'rare':
        // Deep Space: bright celestial triad chime
        playPadNote(587.33, 0.18, 0.095, 0);
        playPadNote(739.99, 0.2, 0.1, 0.065);
        playPadNote(880.0, 0.3, 0.12, 0.13);
        break;
      case 'deep_cut':
        // Nebula: lush cosmic synth-pad harmonic cascade
        playPadNote(440.0, 0.28, 0.095, 0);
        playPadNote(554.37, 0.28, 0.095, 0.06);
        playPadNote(659.25, 0.32, 0.105, 0.12);
        playPadNote(987.77, 0.44, 0.115, 0.18);
        break;
      case 'krillion':
        // Singularity: shimmering celestial arpeggio + octave sparkle
        playPadNote(523.25, 0.28, 0.1, 0);
        playPadNote(659.25, 0.28, 0.1, 0.055);
        playPadNote(783.99, 0.32, 0.11, 0.11);
        playPadNote(987.77, 0.36, 0.11, 0.165);
        playPadNote(1174.66, 0.46, 0.12, 0.22);
        playPadNote(1567.98, 0.62, 0.11, 0.275);
        playTone(2093.0, 2093.0, 0.55, 'sine', 0.055, 0.31);
        break;
      default:
        playBubble();
        break;
    }
  }

  function playPufferInflate(stage) {
    // Escalating plasma-core turbine hum/charge pulse
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const s = Math.max(1, Math.min(6, Number(stage) || 1));
      const baseFreq = 165 + s * 62;

      const osc = audioCtx.createOscillator();
      const sub = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.18);

      sub.type = 'triangle';
      sub.frequency.setValueAtTime(baseFreq * 0.5, now);
      sub.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, now + 0.18);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420 + s * 220, now);
      filter.frequency.exponentialRampToValueAtTime(980 + s * 320, now + 0.18);
      filter.Q.setValueAtTime(3.2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.22);
      sub.stop(now + 0.22);

      // Subtle charge-lock telemetry pulse
      playTone(baseFreq * 2, baseFreq * 2.5, 0.08, 'sine', 0.045, 0.05);
    } catch (e) {}
  }

  function playPufferPop() {
    // Deep supernova bass drop + filtered white-noise burst
    const audioCtx = getReadyContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;

      // Sub-bass supernova drop
      playTone(220, 36, 0.34, 'sine', 0.2, 0);
      playTone(130, 42, 0.28, 'triangle', 0.12, 0);

      // Crisp white-noise shockwave burst
      const sampleRate = audioCtx.sampleRate || 44100;
      const len = Math.floor(sampleRate * 0.26);
      const buffer = audioCtx.createBuffer(1, len, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
      }

      const src = audioCtx.createBufferSource();
      src.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.25);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.25);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start(now);
    } catch (e) {}
  }

  function playUnlock() {
    playPadNote(587.33, 0.2, 0.1, 0);
    playPadNote(739.99, 0.22, 0.1, 0.065);
    playPadNote(880.0, 0.26, 0.11, 0.13);
    playPadNote(1174.66, 0.48, 0.13, 0.195);
    playTone(1760.0, 1760.0, 0.35, 'sine', 0.05, 0.23);
  }

  global.KrillionEngine.Audio = {
    unlock,
    setEnabled,
    setAmbient,
    playClick,
    playBubble,
    playSonar,
    playTick,
    playDangerTick,
    playTier,
    playMiss,
    playPufferInflate,
    playPufferPop,
    playUnlock
  };
})(window);
