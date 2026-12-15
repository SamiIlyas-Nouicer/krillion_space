/**
 * APOGEE — Reactor Rush Mode (2-6 Players: Human Pass-and-Play & AI Bots)
 * Preserves window.KrillionPuffer = { init, openLobby, destroy }
 */
(function (global) {
  'use strict';

  const BOT_PROFILES = {
    cadet_nova: {
      id: 'cadet_nova',
      name: 'Cadet Nova',
      iconKey: 'launchpad',
      elo: 1050,
      tagline: 'Safe & steady — sticks to Gravity Well / Low Orbit',
      delayRange: [2300, 3800],
      mistypeChance: 0.16,
      brainFreezeChance: 0.08,
      weights: { plankton: 48, schooler: 35, too_clever: 8, rare: 7, deep_cut: 2, krillion: 0 }
    },
    orbit_7: {
      id: 'orbit_7',
      name: 'Orbit-7',
      iconKey: 'scan',
      elo: 1220,
      tagline: 'Balanced telemetry unit — targets Low Orbit / Deep Space',
      delayRange: [1800, 3000],
      mistypeChance: 0.11,
      brainFreezeChance: 0.05,
      weights: { plankton: 18, schooler: 40, rare: 26, too_clever: 8, deep_cut: 6, krillion: 2 }
    },
    valkyrie: {
      id: 'valkyrie',
      name: 'Valkyrie',
      iconKey: 'tier_schooler',
      elo: 1450,
      tagline: 'Ace interceptor — hunts Nebula & Singularity picks',
      delayRange: [1400, 2400],
      mistypeChance: 0.06,
      brainFreezeChance: 0.03,
      weights: { plankton: 5, schooler: 18, rare: 30, deep_cut: 31, krillion: 13, too_clever: 3 }
    },
    mirage: {
      id: 'mirage',
      name: 'Mirage',
      iconKey: 'copilots',
      elo: 1300,
      tagline: 'Trickster pilot — loves Decoy Signals & Deep Space',
      delayRange: [1600, 2900],
      mistypeChance: 0.13,
      brainFreezeChance: 0.05,
      weights: { plankton: 10, too_clever: 38, rare: 32, schooler: 12, deep_cut: 6, krillion: 2 }
    }
  };

  const BOT_ORDER = ['orbit_7', 'cadet_nova', 'mirage', 'valkyrie'];

  const REACTOR_TIER_RULES = {
    plankton: { points: 15, fuseDelta: -1.5, tag: 'OVERHEAT -1.5s', kind: 'heat' },
    too_clever: { points: 20, fuseDelta: -1.5, tag: 'OVERHEAT -1.5s', kind: 'heat' },
    schooler: { points: 35, fuseDelta: 0, tag: 'NOMINAL +0s', kind: 'neutral' },
    rare: { points: 65, fuseDelta: 2.0, tag: 'VENT +2.0s', kind: 'cool' },
    deep_cut: { points: 95, fuseDelta: 3.5, tag: 'CRYO VENT +3.5s', kind: 'cool' },
    krillion: { points: 130, fuseDelta: 5.0, tag: 'STABILIZE +5.0s', kind: 'cool' }
  };

  const STAGE_META = [
    { stage: 1, label: 'NOMINAL', color: '#10B981' },
    { stage: 2, label: 'WARMING', color: '#38BDF8' },
    { stage: 3, label: 'STRAINED', color: '#F5B700' },
    { stage: 4, label: 'VOLATILE', color: '#D97742' },
    { stage: 5, label: 'CRITICAL!', color: '#E6482E' }
  ];

  const MAX_ANSWERS_PER_PROMPT = 12;
  const MIN_TURN_SAFETY_FLOOR = 6.0;
  const BLITZ_DURATION_SECONDS = 180;
  const BLITZ_OVERLOAD_PENALTY = 40;
  const STARTING_HEARTS = 3;
  const OVERLOAD_PAUSE_MS = 1600;

  let container = null;
  let callbacks = {
    onExit: function () {},
    onMatchComplete: function () {},
    onToast: function () {}
  };

  // Lobby configuration persists across rematches
  let lobbyConfig = {
    mode: 'classic', // 'classic' | 'blitz'
    seats: [
      { type: 'human', name: 'You', botId: 'orbit_7' },
      { type: 'bot', name: 'Orbit-7', botId: 'orbit_7' }
    ]
  };

  // Active match runtime state
  let match = null;

  // Strict timer & listener registries
  const activeIntervals = new Set();
  const activeTimeouts = new Set();
  let keydownHandler = null;
  let stylesInjected = false;

  /* ========================================================================
     Icon, Timer & Utility Helpers
     ======================================================================== */

  function icon(name, extraClass) {
    return (global.ApogeeIcons && typeof global.ApogeeIcons.get === 'function')
      ? global.ApogeeIcons.get(name, extraClass)
      : '';
  }

  function registerInterval(fn, ms) {
    const id = global.setInterval(fn, ms);
    activeIntervals.add(id);
    return id;
  }

  function clearTrackedInterval(id) {
    if (id != null) {
      global.clearInterval(id);
      activeIntervals.delete(id);
    }
  }

  function registerTimeout(fn, ms) {
    const id = global.setTimeout(function () {
      activeTimeouts.delete(id);
      fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }

  function clearTrackedTimeout(id) {
    if (id != null) {
      global.clearTimeout(id);
      activeTimeouts.delete(id);
    }
  }

  function clearAllTimers() {
    activeIntervals.forEach(function (id) {
      global.clearInterval(id);
    });
    activeIntervals.clear();

    activeTimeouts.forEach(function (id) {
      global.clearTimeout(id);
    });
    activeTimeouts.clear();
  }

  function detachKeyListener() {
    if (keydownHandler && global.document) {
      global.document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function tierToClass(tierId) {
    return 'tier-' + String(tierId || 'schooler').replace(/_/g, '-');
  }

  function getTierInfo(tierId) {
    const tiers = global.KrillionEngine && global.KrillionEngine.Scoring && global.KrillionEngine.Scoring.TIERS;
    if (tiers && tiers[tierId]) return tiers[tierId];
    return { id: tierId || 'schooler', label: tierId || 'Low Orbit', iconKey: 'tier_schooler', color: '#E6482E' };
  }

  function getCategoryInfo(catId) {
    const cats = global.KrillionEngine && global.KrillionEngine.Scoring && global.KrillionEngine.Scoring.CATEGORIES;
    if (cats && cats[catId]) return cats[catId];
    return { id: catId || 'general', label: catId || 'Sector', iconKey: 'scan', color: '#F5B700' };
  }

  function getStoredElo() {
    try {
      const st = global.KrillionEngine && global.KrillionEngine.Storage && global.KrillionEngine.Storage.load();
      return st && st.stats && typeof st.stats.pufferElo === 'number' ? st.stats.pufferElo : 1200;
    } catch (e) {
      return 1200;
    }
  }

  function playAudio(method, arg) {
    try {
      const audio = global.KrillionEngine && global.KrillionEngine.Audio;
      if (audio && typeof audio[method] === 'function') {
        audio[method](arg);
      }
    } catch (e) {}
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return String(mins).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function normalizeText(str) {
    if (global.KrillionEngine && global.KrillionEngine.Matcher) {
      return global.KrillionEngine.Matcher.normalize(str);
    }
    return String(str || '').toLowerCase().trim();
  }

  function getHeatCoolSummary() {
    const tPlankton = getTierInfo('plankton').label;
    const tDecoy = getTierInfo('too_clever').label;
    const tRare = getTierInfo('rare').label;
    const tNebula = getTierInfo('deep_cut').label;
    const tSingularity = getTierInfo('krillion').label;
    return (
      tPlankton + ' & ' + tDecoy + ' overheat the reactor (-1.5s fuse); ' +
      tRare + ', ' + tNebula + ', and ' + tSingularity +
      ' vent & stabilize the core (+2.0s / +3.5s / +5.0s fuse relief + bonus Flux Points).'
    );
  }

  /* ========================================================================
     Scoped Styles (APOGEE Flight Board Noir — Mechanical Solari Console)
     ======================================================================== */

  function ensureScopedStyles() {
    if (stylesInjected || !global.document) return;
    if (global.document.getElementById('puffer-party-scoped-styles')) {
      stylesInjected = true;
      return;
    }
    const style = global.document.createElement('style');
    style.id = 'puffer-party-scoped-styles';
    style.textContent = [
      '.puffer-setup-card,.puffer-arena-card,.puffer-result-card{background:var(--bg-panel,#1C1E22);border:1px solid var(--seam,#2B2E35);border-radius:var(--radius-md,4px);padding:22px;box-shadow:none}',
      '.puffer-setup-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}',
      '.puffer-rule-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
      '.puffer-rule-chip{display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:.72rem;font-weight:600;padding:4px 10px;border-radius:var(--radius-xs,2px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35);color:var(--text-secondary,#A6ABB6)}',
      '.puffer-heat-note{margin-top:10px;padding:12px 14px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35);font-family:var(--font-sans);font-size:.81rem;color:var(--text-secondary,#A6ABB6);line-height:1.45}',
      '.puffer-mode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:20px}',
      '.puffer-mode-btn,.puffer-mode-card{text-align:left;padding:16px 18px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35);transition:border-color 130ms ease,background 130ms ease;display:flex;flex-direction:column;gap:6px;box-shadow:none}',
      '.puffer-mode-btn:hover,.puffer-mode-card:hover{border-color:var(--seam-strong,#3C404A);background:var(--bg-elevated,#22252B)}',
      '.puffer-mode-btn.selected,.puffer-mode-card.selected{border-color:var(--accent-amber,#F5B700);background:rgba(245,183,0,.11);box-shadow:none}',
      '.puffer-mode-title{font-family:var(--font-display);font-weight:700;font-size:1.2rem;color:var(--text-primary,#FAFAFA);display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.puffer-mode-name{display:inline-flex;align-items:center;gap:8px}',
      '.puffer-mode-desc{font-family:var(--font-sans);font-size:.83rem;color:var(--text-secondary,#A6ABB6);line-height:1.45}',
      '.puffer-roster-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}',
      '.puffer-roster-list{display:flex;flex-direction:column;gap:8px;margin-bottom:16px}',
      '.puffer-seat-row{display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;gap:10px;padding:10px 14px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35)}',
      '.puffer-seat-badge{width:38px;height:38px;border-radius:var(--radius-sm,3px);display:grid;place-items:center;font-size:1.15rem;color:var(--accent-amber,#F5B700);background:var(--bg-panel,#1C1E22);border:1px solid var(--seam,#2B2E35)}',
      '.puffer-seat-main{display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.puffer-seat-input,.puffer-seat-select{width:100%;padding:7px 12px;border-radius:var(--radius-sm,3px);background:var(--bg-chassis,#161719);border:1px solid var(--seam-strong,#3C404A);color:var(--text-primary,#FAFAFA);font-family:var(--font-sans);font-size:.9rem;font-weight:600}',
      '.puffer-seat-input:focus,.puffer-seat-select:focus{outline:none;border-color:var(--accent-amber,#F5B700);box-shadow:none}',
      '.puffer-seat-meta{font-family:var(--font-mono);font-size:.72rem;color:var(--text-muted,#8E95A3)}',
      '.puffer-lobby-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--seam,#2B2E35)}',
      '.puffer-side-col{display:flex;flex-direction:column;gap:10px}',
      '.puffer-fighter{padding:14px 16px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35);transition:border-color 130ms ease}',
      '.puffer-fighter.active-turn{border-color:var(--accent-amber,#F5B700)}',
      '.puffer-fighter.eliminated{opacity:.45;border-color:var(--accent-vermilion,#E6482E)}',
      '.puffer-fighter-top{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.puffer-fighter-id{display:flex;align-items:center;gap:9px;min-width:0}',
      '.puffer-fighter-avatar{width:34px;height:34px;display:grid;place-items:center;border-radius:var(--radius-sm,3px);background:var(--bg-panel,#1C1E22);border:1px solid var(--seam,#2B2E35);color:var(--accent-amber,#F5B700);font-size:1.05rem;flex-shrink:0}',
      '.puffer-fighter-name{font-family:var(--font-sans);font-weight:700;font-size:.94rem;color:var(--text-primary,#FAFAFA);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.puffer-fighter-sub{font-family:var(--font-mono);font-size:.7rem;color:var(--text-muted,#8E95A3);display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px}',
      '.puffer-fighter-stats{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;font-size:.84rem}',
      '.puffer-hearts{display:inline-flex;align-items:center;gap:4px;font-size:.95rem;color:var(--accent-vermilion,#E6482E)}',
      '.puffer-hearts .lost{opacity:.28;color:var(--text-muted,#8E95A3)}',
      '.puffer-typing-dots{display:inline-flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:.7rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--accent-amber,#F5B700);margin-top:7px}',
      '.puffer-typing-dots .puffer-dot{width:4px;height:4px;border-radius:var(--radius-xs,2px);background:var(--accent-amber,#F5B700);animation:pufferDot 1s infinite ease-in-out}',
      '.puffer-typing-dots .puffer-dot:nth-of-type(2){animation-delay:.18s}',
      '.puffer-typing-dots .puffer-dot:nth-of-type(3){animation-delay:.36s}',
      '@keyframes pufferDot{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1.2)}}',
      '@keyframes reactorOrbitCW{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@keyframes reactorOrbitCCW{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}',
      '@keyframes reactorCorePulse{0%,100%{opacity:.86;transform:scale(.97)}50%{opacity:1;transform:scale(1.04)}}',
      '.reactor-ring-cw{transform-origin:80px 80px;animation:reactorOrbitCW var(--ring-dur,11s) linear infinite}',
      '.reactor-ring-ccw{transform-origin:80px 80px;animation:reactorOrbitCCW var(--ring-dur,9s) linear infinite}',
      '.reactor-core-pulse{transform-origin:80px 80px;animation:reactorCorePulse var(--core-dur,2.2s) ease-in-out infinite}',
      '.puffer-fuse-meter{width:100%;max-width:228px;margin-top:14px;display:flex;flex-direction:column;gap:6px;align-items:center}',
      '.puffer-stage-pips{display:flex;gap:4px;width:100%}',
      '.puffer-stage-pip{flex:1;height:6px;border-radius:var(--radius-xs,2px);background:rgba(250,250,250,.1);transition:background 200ms ease}',
      '.puffer-pressure-track{width:100%;height:8px;border-radius:var(--radius-xs,2px);background:var(--bg-recessed,#0E0F11);overflow:hidden;border:1px solid var(--seam,#2B2E35)}',
      '.puffer-pressure-fill{height:100%;border-radius:var(--radius-xs,2px);transition:width 110ms linear,background 220ms ease}',
      '.puffer-fuse-status{font-family:var(--font-mono);font-size:.72rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase}',
      '.puffer-delta-flash{display:inline-flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;min-height:24px;font-family:var(--font-mono);font-size:.72rem;font-weight:600;padding:4px 10px;border-radius:var(--radius-xs,2px);transition:opacity 200ms ease;text-align:center}',
      '.puffer-delta-flash.heat{color:#F59282;background:rgba(230,72,46,.14);border:1px solid rgba(230,72,46,.42)}',
      '.puffer-delta-flash.cool{color:var(--accent-emerald,#10B981);background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.42)}',
      '.puffer-delta-flash.neutral{color:var(--accent-amber,#F5B700);background:rgba(245,183,0,.12);border:1px solid rgba(245,183,0,.36)}',
      '.puffer-prompt-box{padding:18px 22px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam-strong,#3C404A);margin:14px 0}',
      '.puffer-prompt-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}',
      '.puffer-prompt-text{font-family:var(--font-display);font-size:clamp(1.2rem,2.3vw,1.55rem);font-weight:700;line-height:1.25;letter-spacing:-.015em;color:var(--text-primary,#FAFAFA)}',
      '.puffer-pop-banner{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:12px 16px;border-radius:var(--radius-sm,3px);background:rgba(230,72,46,.16);border:1px solid var(--accent-vermilion,#E6482E);color:var(--text-primary,#FAFAFA);font-family:var(--font-mono);font-size:.84rem;font-weight:600;letter-spacing:.04em;text-align:center;margin-bottom:12px;animation:viewFadeSlide 220ms ease}',
      '.puffer-input-form{display:flex;flex-direction:column;gap:8px;margin-top:12px}',
      '.puffer-input-row{display:flex;align-items:center;gap:10px;padding:6px 6px 6px 18px;border-radius:var(--radius-sm,3px);background:#0E0F11;border:1px solid #3C404A;box-shadow:none;transition:border-color 130ms ease}',
      '.puffer-input-row::before{content:"TX \\203A";font-family:var(--font-mono);font-size:.78rem;font-weight:700;letter-spacing:.06em;color:#F5B700;flex-shrink:0}',
      '.puffer-input-row:focus-within{border-color:#F5B700;box-shadow:none}',
      '.puffer-input,#puffer-answer-input{flex:1;min-width:0;padding:10px 6px;border:none;background:transparent;box-shadow:none;outline:none;color:var(--text-primary,#FAFAFA);caret-color:#F5B700;font-family:var(--font-mono);font-size:20px;font-weight:500;letter-spacing:-.015em}',
      '.puffer-input:focus,.puffer-input:focus-visible,#puffer-answer-input:focus,#puffer-answer-input:focus-visible{outline:none;border:none;box-shadow:none}',
      '.puffer-input:disabled,#puffer-answer-input:disabled{opacity:.5;cursor:not-allowed}',
      '.puffer-input.shake{animation:inputShake 320ms ease}',
      '#puffer-submit-btn{background:#F5B700;border-color:#F5B700;color:#111214;border-radius:var(--radius-xs,2px);flex-shrink:0}',
      '#puffer-submit-btn:hover:not(:disabled){background:#FFC61A;border-color:#FFC61A}',
      '.puffer-feedback{min-height:20px;font-family:var(--font-sans);font-size:.84rem;font-weight:600;color:var(--text-secondary,#A6ABB6)}',
      '.puffer-feedback.error{color:#F59282}',
      '.puffer-feedback.success{color:var(--accent-emerald,#10B981)}',
      '.puffer-ticker-wrap{margin-top:14px;padding:12px 14px;border-radius:var(--radius-sm,3px);background:var(--bg-chassis,#161719);border:1px solid var(--seam,#2B2E35)}',
      '.puffer-ticker-label{display:flex;align-items:center;justify-content:space-between;font-family:var(--font-mono);font-size:.7rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted,#8E95A3);margin-bottom:8px}',
      '.puffer-podium-list{display:flex;flex-direction:column;gap:8px;margin:18px 0}',
      '.puffer-podium-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35)}',
      '.puffer-podium-row.winner{border-color:var(--accent-amber,#F5B700);background:rgba(245,183,0,.1);box-shadow:none}',
      '.puffer-rank-badge{width:34px;height:34px;display:grid;place-items:center;border-radius:var(--radius-sm,3px);background:var(--bg-panel,#1C1E22);border:1px solid var(--seam,#2B2E35);font-size:.82rem;font-weight:600;color:var(--text-secondary,#A6ABB6)}',
      '.puffer-rank-badge.rank-1{border-color:var(--accent-amber,#F5B700);color:var(--accent-amber,#F5B700);background:rgba(245,183,0,.14);font-size:1.05rem}',
      '.puffer-ejected-tag{display:inline-flex;align-items:center;gap:4px;color:var(--accent-vermilion,#E6482E);font-weight:600}',
      '.puffer-hearts-inline{display:inline-flex;align-items:center;gap:5px;color:var(--text-secondary,#A6ABB6)}',
      '.puffer-hearts-inline .apogee-icon{color:var(--accent-vermilion,#E6482E)}',
      '.puffer-elo-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:var(--radius-xs,2px);font-family:var(--font-mono);font-weight:600;font-size:.82rem}',
      '.puffer-elo-pill.up{color:var(--accent-emerald,#10B981);background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.36)}',
      '.puffer-elo-pill.down{color:#F59282;background:rgba(230,72,46,.14);border:1px solid rgba(230,72,46,.36)}',
      '.puffer-highlights{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:18px}',
      '.puffer-highlight-chip{padding:12px 16px;border-radius:var(--radius-sm,3px);background:var(--bg-recessed,#0E0F11);border:1px solid var(--seam,#2B2E35)}',
      '.puffer-unlock-banner{display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:var(--radius-sm,3px);background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.38);margin-bottom:16px;font-weight:600;color:var(--text-primary,#FAFAFA)}',
      '@media (max-width:768px){' +
        '.puffer-arena-card{padding:8px 10px;display:flex;flex-direction:column;gap:6px}' +
        '.puffer-hud-row{gap:4px;flex-wrap:wrap;align-items:center}' +
        '.puffer-hud-row>div{gap:4px !important;flex-wrap:wrap !important;overflow:visible}' +
        '.puffer-hud-row .pill{padding:2px 6px;font-size:.58rem;white-space:nowrap}' +
        '#puffer-exit-match{min-height:26px;padding:3px 7px;font-size:.64rem;flex-shrink:0}' +
        '.puffer-prompt-box{padding:8px 10px;margin:0}' +
        '.puffer-prompt-meta{margin-bottom:2px;gap:4px}' +
        '.puffer-prompt-text{font-size:.96rem;line-height:1.2}' +
        '.puffer-pop-banner{padding:6px 8px;margin-bottom:0;font-size:.74rem}' +
        '.puffer-combatants{display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:start}' +
        '#puffer-stage-slot{grid-column:1 / -1;order:-1}' +
        '.puffer-stage-visual{padding:2px 0;min-width:0}' +
        '#puffer-orb-el{width:64px;height:64px}' +
        '#puffer-orb-el svg{width:62px;height:62px}' +
        '.puffer-fuse-meter{margin-top:6px;gap:3px;max-width:240px}' +
        '.puffer-fuse-status{font-size:.66rem}' +
        '.puffer-delta-flash{min-height:0;padding:2px 6px;font-size:.62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
        '.puffer-delta-flash:empty{display:none}' +
        '.puffer-side-col{gap:4px;min-width:0}' +
        '.puffer-fighter{padding:5px 8px}' +
        '.puffer-fighter-id{gap:6px}' +
        '.puffer-fighter-avatar{width:22px;height:22px;font-size:.76rem}' +
        '.puffer-fighter-name{font-size:.78rem}' +
        '.puffer-fighter-sub{display:none}' +
        '.puffer-fighter-stats{margin-top:3px;font-size:.72rem}' +
        '.puffer-hearts{font-size:.74rem;gap:2px}' +
        '.puffer-typing-dots{margin-top:2px;font-size:.6rem}' +
        '.puffer-input-form{margin-top:0;gap:3px}' +
        '.puffer-root .puffer-input-row{padding:3px 3px 3px 10px;gap:6px}' +
        '.puffer-root #puffer-answer-input{padding:5px 4px;font-size:.95rem}' +
        '#puffer-submit-btn{min-height:34px;padding:6px 10px;font-size:.74rem}' +
        '.puffer-feedback{min-height:14px;font-size:.72rem}' +
        '.puffer-ticker-wrap{margin-top:0;padding:8px 10px}' +
      '}',
      '@media (max-width:640px){.puffer-seat-row{grid-template-columns:auto 1fr auto}}'
    ].join('\n');
    global.document.head.appendChild(style);
    stylesInjected = true;
  }

  /* ========================================================================
     Machined Gyroscopic Plasma Containment Instrument (viewBox="0 0 160 160")
     ======================================================================== */

  function renderReactorSvg(stage, overloaded) {
    const s = clamp(Number(stage) || 1, 1, 5);
    const palettes = {
      1: { center: '#FAFAFA', mid: '#10B981', edge: '#0A5E43', ring: '#F5B700', tickLit: '#10B981', ringDur: '14s', coreDur: '2.8s' },
      2: { center: '#FAFAFA', mid: '#38BDF8', edge: '#155B7E', ring: '#F5B700', tickLit: '#38BDF8', ringDur: '10s', coreDur: '2.2s' },
      3: { center: '#FAFAFA', mid: '#F5B700', edge: '#7A5B00', ring: '#F5B700', tickLit: '#F5B700', ringDur: '6.5s', coreDur: '1.6s' },
      4: { center: '#FAFAFA', mid: '#D97742', edge: '#783B1A', ring: '#D97742', tickLit: '#D97742', ringDur: '4.0s', coreDur: '1.05s' },
      5: { center: '#FAFAFA', mid: '#E6482E', edge: '#7A1A0E', ring: '#E6482E', tickLit: '#E6482E', ringDur: '2.2s', coreDur: '0.6s' }
    };
    const pal = overloaded
      ? { center: '#FAFAFA', mid: '#E6482E', edge: '#F5B700', ring: '#E6482E', tickLit: '#E6482E', ringDur: '1.2s', coreDur: '0.35s' }
      : palettes[s] || palettes[1];

    const coreRadius = overloaded ? 27 : 14 + s * 2.0;
    const coronaRadius = overloaded ? 70 : 42 + s * 4.0;
    const innerRingR = overloaded ? 48 : 38 + s * 1.1;

    // 36 Precision Degree Calibration Ticks (every 10 deg; major at 30 deg)
    const litTicks = overloaded ? 36 : [6, 14, 22, 30, 36][s - 1];
    let gaugeTicksMarkup = '';
    for (let i = 0; i < 36; i++) {
      const deg = i * 10 - 90;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 3 === 0;
      const isLit = i < litTicks;
      const rIn = isMajor ? 66 : 69.5;
      const rOut = isMajor ? 74 : 73;
      const x1 = 80 + Math.cos(rad) * rIn;
      const y1 = 80 + Math.sin(rad) * rIn;
      const x2 = 80 + Math.cos(rad) * rOut;
      const y2 = 80 + Math.sin(rad) * rOut;
      const stroke = isLit
        ? pal.tickLit
        : (isMajor ? 'rgba(250,250,250,0.22)' : 'rgba(250,250,250,0.1)');
      const sw = isLit ? (isMajor ? 1.8 : 1.2) : (isMajor ? 1.1 : 0.75);
      gaugeTicksMarkup +=
        '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) +
        '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
        '" stroke="' + stroke + '" stroke-width="' + sw + '" />';
    }

    // 4 Cardinal Instrument Reticle Pylons
    const cardinalAngles = [0, 90, 180, 270];
    let pylonsMarkup = '';
    for (let i = 0; i < cardinalAngles.length; i++) {
      const rad = (cardinalAngles[i] * Math.PI) / 180;
      const px = 80 + Math.cos(rad) * 59;
      const py = 80 + Math.sin(rad) * 59;
      const tx = 80 + Math.cos(rad) * 44;
      const ty = 80 + Math.sin(rad) * 44;
      pylonsMarkup +=
        '<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) +
        '" x2="' + tx.toFixed(1) + '" y2="' + ty.toFixed(1) +
        '" stroke="rgba(250,250,250,0.52)" stroke-width="1.2" />' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="2.2" fill="#0E0F11" stroke="#F5B700" stroke-width="1.1" />';
    }

    // Precision Sector Telemetry Arcs (Stages 2-5) or Sharp Radial Shockwave Lines (Supernova)
    let shockOrArcsMarkup = '';
    if (overloaded) {
      for (let i = 0; i < 16; i++) {
        const rad = (i * 22.5 * Math.PI) / 180;
        const rStart = i % 2 === 0 ? 18 : 26;
        const rEnd = i % 2 === 0 ? 77 : 68;
        const x1 = 80 + Math.cos(rad) * rStart;
        const y1 = 80 + Math.sin(rad) * rStart;
        const x2 = 80 + Math.cos(rad) * rEnd;
        const y2 = 80 + Math.sin(rad) * rEnd;
        shockOrArcsMarkup +=
          '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) +
          '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
          '" stroke="' + (i % 2 === 0 ? '#FAFAFA' : '#E6482E') +
          '" stroke-width="' + (i % 2 === 0 ? '1.6' : '1.1') + '" opacity="0.92" />';
      }
      shockOrArcsMarkup +=
        '<circle cx="80" cy="80" r="52" fill="none" stroke="#E6482E" stroke-width="1.4" stroke-dasharray="10 6 2 6" opacity="0.9" />' +
        '<circle cx="80" cy="80" r="66" fill="none" stroke="#F5B700" stroke-width="1" stroke-dasharray="14 10" opacity="0.75" />';
    } else if (s >= 2) {
      const bracketRadius = 32 + s * 0.8;
      const activeArcs = s === 2 ? 2 : 4;
      const angles = [20, 200, 110, 290];
      const span = 34;
      for (let i = 0; i < activeArcs; i++) {
        const a1 = (angles[i] * Math.PI) / 180;
        const a2 = ((angles[i] + span) * Math.PI) / 180;
        const x1 = 80 + Math.cos(a1) * bracketRadius;
        const y1 = 80 + Math.sin(a1) * bracketRadius;
        const x2 = 80 + Math.cos(a2) * bracketRadius;
        const y2 = 80 + Math.sin(a2) * bracketRadius;
        shockOrArcsMarkup +=
          '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
          ' A' + bracketRadius.toFixed(1) + ' ' + bracketRadius.toFixed(1) + ' 0 0 1 ' +
          x2.toFixed(1) + ' ' + y2.toFixed(1) +
          '" fill="none" stroke="' + pal.ring + '" stroke-width="' + (s >= 4 ? '1.6' : '1.1') +
          '" opacity="' + (0.48 + s * 0.09).toFixed(2) + '" />';
      }
    }

    const innerDash = overloaded ? 'stroke-dasharray="6 6"' : 'stroke-dasharray="16 5 2 5"';

    return (
      '<svg viewBox="0 0 160 160" width="108" height="108" aria-hidden="true" style="overflow:visible;">' +
      '<defs>' +
      '<radialGradient id="reactorCoronaGrad" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="' + pal.mid + '" stop-opacity="0.34"/>' +
      '<stop offset="60%" stop-color="' + pal.edge + '" stop-opacity="0.12"/>' +
      '<stop offset="100%" stop-color="' + pal.edge + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="reactorCoreGrad" cx="40%" cy="38%" r="62%">' +
      '<stop offset="0%" stop-color="' + pal.center + '"/>' +
      '<stop offset="48%" stop-color="' + pal.mid + '"/>' +
      '<stop offset="100%" stop-color="' + pal.edge + '"/>' +
      '</radialGradient>' +
      '</defs>' +
      // Restrained corona field
      '<circle cx="80" cy="80" r="' + coronaRadius.toFixed(1) + '" fill="url(#reactorCoronaGrad)" />' +
      // Outer bezel & calibration hairlines
      '<circle cx="80" cy="80" r="74" fill="none" stroke="rgba(250,250,250,0.14)" stroke-width="0.75" />' +
      '<circle cx="80" cy="80" r="62" fill="none" stroke="rgba(245,183,0,0.3)" stroke-width="0.85" />' +
      gaugeTicksMarkup +
      // Machined Amber Gimbal Ring 1 (clockwise)
      '<g class="reactor-ring-cw" style="--ring-dur:' + pal.ringDur + ';">' +
      '<ellipse cx="80" cy="80" rx="58" ry="24" transform="rotate(-26 80 80)" fill="none" stroke="#F5B700" stroke-width="1.25" stroke-opacity="0.78" />' +
      '<circle cx="132" cy="54.5" r="2.2" fill="#0E0F11" stroke="#F5B700" stroke-width="1.1" />' +
      '<circle cx="28" cy="105.5" r="2.2" fill="#0E0F11" stroke="#F5B700" stroke-width="1.1" />' +
      '</g>' +
      // Machined Titanium Gimbal Ring 2 (counter-clockwise)
      '<g class="reactor-ring-ccw" style="--ring-dur:' + pal.ringDur + ';">' +
      '<ellipse cx="80" cy="80" rx="56" ry="22" transform="rotate(34 80 80)" fill="none" stroke="rgba(250,250,250,0.5)" stroke-width="1.05" stroke-dasharray="22 7 3 7" />' +
      '<circle cx="126.4" cy="111.3" r="2" fill="#FAFAFA" />' +
      '</g>' +
      // Inner calibrated containment ring
      '<circle cx="80" cy="80" r="' + innerRingR.toFixed(1) + '" fill="none" stroke="' + pal.ring + '" stroke-width="1.25" ' + innerDash + ' opacity="0.85" />' +
      // Cardinal reticle pylons & stage arcs / Supernova shockwave vectors
      pylonsMarkup +
      shockOrArcsMarkup +
      // Machined Plasma Core Nucleus
      '<g class="reactor-core-pulse" style="--core-dur:' + pal.coreDur + ';">' +
      '<circle cx="80" cy="80" r="' + (coreRadius + 4.5).toFixed(1) + '" fill="none" stroke="' + pal.mid + '" stroke-width="0.9" opacity="0.48" />' +
      '<circle cx="80" cy="80" r="' + coreRadius.toFixed(1) + '" fill="url(#reactorCoreGrad)" stroke="rgba(250,250,250,0.65)" stroke-width="1.1" />' +
      '<line x1="' + (80 - coreRadius * 0.7).toFixed(1) + '" y1="80" x2="' + (80 + coreRadius * 0.7).toFixed(1) + '" y2="80" stroke="#FAFAFA" stroke-width="0.75" opacity="0.38" />' +
      '<line x1="80" y1="' + (80 - coreRadius * 0.7).toFixed(1) + '" x2="80" y2="' + (80 + coreRadius * 0.7).toFixed(1) + '" stroke="#FAFAFA" stroke-width="0.75" opacity="0.38" />' +
      '<circle cx="80" cy="80" r="' + (coreRadius * 0.25).toFixed(1) + '" fill="#FAFAFA" opacity="0.94" />' +
      '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     Lobby Screen (2-6 Players + Mode Selector)
     ======================================================================== */

  function openLobby() {
    clearAllTimers();
    detachKeyListener();
    match = null;
    ensureScopedStyles();
    if (!container) return;
    renderLobby();
  }

  function renderLobby() {
    if (!container) return;

    const elo = getStoredElo();
    const humanCount = lobbyConfig.seats.filter(function (s) { return s.type === 'human'; }).length;

    const seatRowsHtml = lobbyConfig.seats
      .map(function (seat, idx) {
        const isHuman = seat.type === 'human';
        const bot = BOT_PROFILES[seat.botId] || BOT_PROFILES.orbit_7;
        const badgeSvg = isHuman ? icon('human') : icon(bot.iconKey || 'bot');
        const canRemove = lobbyConfig.seats.length > 2;

        let mainControl = '';
        if (isHuman) {
          mainControl =
            '<input class="puffer-seat-input" type="text" maxlength="18" data-seat-name="' + idx + '" value="' +
            escapeHtml(seat.name) + '" placeholder="Pilot Name" aria-label="Player ' + (idx + 1) + ' Name" />' +
            '<span class="puffer-seat-meta">' + (idx === 0 ? 'Lead Pilot (tracks Rating & Career Stats)' : 'Pass-and-Play Human Pilot') + '</span>';
        } else {
          const options = BOT_ORDER.map(function (bid) {
            const b = BOT_PROFILES[bid];
            const selected = bid === bot.id ? ' selected' : '';
            return '<option value="' + bid + '"' + selected + '>' + escapeHtml(b.name) + ' (Elo ' + b.elo + ')</option>';
          }).join('');
          mainControl =
            '<select class="puffer-seat-select" data-seat-bot="' + idx + '" aria-label="Player ' + (idx + 1) + ' AI Pilot">' +
            options +
            '</select>' +
            '<span class="puffer-seat-meta">' + escapeHtml(bot.tagline) + '</span>';
        }

        return (
          '<div class="puffer-seat-row">' +
          '<div class="puffer-seat-badge" aria-hidden="true">' + badgeSvg + '</div>' +
          '<div class="puffer-seat-main">' + mainControl + '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-toggle-seat="' + idx + '">' +
          (isHuman ? 'Human' : 'AI Pilot') +
          '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-remove-seat="' + idx + '" aria-label="Remove pilot"' +
          (canRemove ? '' : ' disabled title="Minimum 2 pilots"') + '>' + icon('close') + '</button>' +
          '</div>'
        );
      })
      .join('');

    container.innerHTML =
      '<section class="puffer-setup-card" aria-labelledby="puffer-lobby-title">' +
      '  <div class="puffer-setup-header">' +
      '    <div>' +
      '      <h1 id="puffer-lobby-title" class="section-title">Reactor Rush</h1>' +
      '      <p class="section-subtitle">Stabilize the unstable plasma core by transmitting unique valid answers before it goes Supernova.</p>' +
      '      <div class="puffer-rule-chips">' +
      '        <span class="puffer-rule-chip">' + icon('reactor') + ' 5-Stage Core Stability Fuse</span>' +
      '        <span class="puffer-rule-chip">' + icon('telemetry') + ' Used-Answer Ticker</span>' +
      '        <span class="puffer-rule-chip">' + icon('flame') + ' Overheat / ' + icon('snow') + ' Core Venting</span>' +
      '        <span class="puffer-rule-chip">' + icon('timer') + ' Classic Survival or 3m Blitz</span>' +
      '      </div>' +
      '      <div class="puffer-heat-note">' + escapeHtml(getHeatCoolSummary()) + '</div>' +
      '    </div>' +
      '    <span class="pill pill-elo mono">YOUR RATING ' + elo + '</span>' +
      '  </div>' +
      '  <div class="puffer-mode-grid" role="group" aria-label="Reactor Rush Game Mode">' +
      '    <button type="button" class="puffer-mode-btn puffer-mode-card' + (lobbyConfig.mode === 'classic' ? ' selected' : '') + '" data-mode="classic">' +
      '      <div class="puffer-mode-title"><span class="puffer-mode-name">' + icon('flame') + ' Classic Survival</span><span class="pill pill-amber">3 ' + icon('heart') + ' EACH</span></div>' +
      '      <p class="puffer-mode-desc">Last pilot standing wins. Core instability speeds up each turn &amp; cycle. Rare picks vent the reactor; obvious picks overheat it.</p>' +
      '    </button>' +
      '    <button type="button" class="puffer-mode-btn puffer-mode-card' + (lobbyConfig.mode === 'blitz' ? ' selected' : '') + '" data-mode="blitz">' +
      '      <div class="puffer-mode-title"><span class="puffer-mode-name">' + icon('zap') + ' 3-Minute Timed Blitz</span><span class="pill pill-cyan">' + icon('timer') + ' 180s MATCH</span></div>' +
      '      <p class="puffer-mode-desc">Race the 3:00 clock. Core overloads cost 1 ' + icon('heart') + ' and -40 Flux Points. Highest Flux Points at the buzzer takes command.</p>' +
      '    </button>' +
      '  </div>' +
      '  <div class="puffer-roster-header">' +
      '    <div>' +
      '      <h2 class="section-title" style="font-size:1.18rem;">Pilot Roster (' + lobbyConfig.seats.length + ' / 6 Pilots)</h2>' +
      '      <p class="section-subtitle" style="font-size:.82rem;">' +
      (humanCount === 0
        ? 'All-AI Spectator Simulation (career rating unchanged)'
        : 'Mix pass-and-play humans with 4 distinct AI pilot personalities.') +
      '</p>' +
      '    </div>' +
      '    <button type="button" id="puffer-add-seat" class="btn btn-secondary btn-sm"' +
      (lobbyConfig.seats.length >= 6 ? ' disabled' : '') + '>+ Add Pilot</button>' +
      '  </div>' +
      '  <div class="puffer-roster-list">' + seatRowsHtml + '</div>' +
      '  <div class="puffer-lobby-actions">' +
      '    <button type="button" id="puffer-back-home" class="btn btn-ghost">' + icon('arrowLeft') + ' Back to Launchpad</button>' +
      '    <button type="button" id="puffer-start-btn" class="btn btn-amber btn-lg">Ignite Reactor Rush ' + icon('reactor') + '</button>' +
      '  </div>' +
      '</section>';

    bindLobbyEvents();
  }

  function bindLobbyEvents() {
    if (!container) return;

    const modeBtns = container.querySelectorAll('[data-mode]');
    for (let i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function () {
        playAudio('playClick');
        lobbyConfig.mode = this.getAttribute('data-mode') === 'blitz' ? 'blitz' : 'classic';
        renderLobby();
      });
    }

    const nameInputs = container.querySelectorAll('[data-seat-name]');
    for (let i = 0; i < nameInputs.length; i++) {
      nameInputs[i].addEventListener('input', function () {
        const idx = Number(this.getAttribute('data-seat-name'));
        if (lobbyConfig.seats[idx]) {
          lobbyConfig.seats[idx].name = this.value;
        }
      });
    }

    const botSelects = container.querySelectorAll('[data-seat-bot]');
    for (let i = 0; i < botSelects.length; i++) {
      botSelects[i].addEventListener('change', function () {
        playAudio('playClick');
        const idx = Number(this.getAttribute('data-seat-bot'));
        const botId = this.value;
        if (lobbyConfig.seats[idx] && BOT_PROFILES[botId]) {
          lobbyConfig.seats[idx].botId = botId;
          lobbyConfig.seats[idx].name = BOT_PROFILES[botId].name;
          renderLobby();
        }
      });
    }

    const toggleBtns = container.querySelectorAll('[data-toggle-seat]');
    for (let i = 0; i < toggleBtns.length; i++) {
      toggleBtns[i].addEventListener('click', function () {
        playAudio('playClick');
        const idx = Number(this.getAttribute('data-toggle-seat'));
        const seat = lobbyConfig.seats[idx];
        if (!seat) return;
        if (seat.type === 'human') {
          seat.type = 'bot';
          const bot = BOT_PROFILES[seat.botId] || BOT_PROFILES.orbit_7;
          seat.botId = bot.id;
          seat.name = bot.name;
        } else {
          seat.type = 'human';
          seat.name = idx === 0 ? 'You' : 'Pilot ' + (idx + 1);
        }
        renderLobby();
      });
    }

    const removeBtns = container.querySelectorAll('[data-remove-seat]');
    for (let i = 0; i < removeBtns.length; i++) {
      removeBtns[i].addEventListener('click', function () {
        if (lobbyConfig.seats.length <= 2) return;
        playAudio('playClick');
        const idx = Number(this.getAttribute('data-remove-seat'));
        lobbyConfig.seats.splice(idx, 1);
        renderLobby();
      });
    }

    const addBtn = container.querySelector('#puffer-add-seat');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        if (lobbyConfig.seats.length >= 6) return;
        playAudio('playClick');
        const usedBots = new Set(
          lobbyConfig.seats.filter(function (s) { return s.type === 'bot'; }).map(function (s) { return s.botId; })
        );
        let nextBotId = BOT_ORDER.find(function (id) { return !usedBots.has(id); });
        if (!nextBotId) {
          nextBotId = BOT_ORDER[lobbyConfig.seats.length % BOT_ORDER.length];
        }
        const bot = BOT_PROFILES[nextBotId];
        lobbyConfig.seats.push({
          type: 'bot',
          name: bot.name,
          botId: bot.id
        });
        renderLobby();
      });
    }

    const backBtn = container.querySelector('#puffer-back-home');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        playAudio('playClick');
        if (typeof callbacks.onExit === 'function') {
          callbacks.onExit();
        }
      });
    }

    const startBtn = container.querySelector('#puffer-start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        playAudio('unlock');
        playAudio('playBubble');
        startMatch();
      });
    }
  }

  /* ========================================================================
     Match Initialization & Prompt Rotation
     ======================================================================== */

  function buildPromptDeck() {
    const scoring = global.KrillionEngine && global.KrillionEngine.Scoring;
    const all = scoring && typeof scoring.getAllPrompts === 'function' ? scoring.getAllPrompts() : [];
    const usable = all.filter(function (p) {
      return p && Array.isArray(p.answers) && p.answers.length >= 6;
    });
    const source = usable.length > 0 ? usable.slice() : all.slice();
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = source[i];
      source[i] = source[j];
      source[j] = tmp;
    }
    return source;
  }

  function drawNextPrompt() {
    if (!match) return null;
    if (match.promptCursor >= match.promptDeck.length) {
      match.promptDeck = buildPromptDeck();
      match.promptCursor = 0;
    }
    const p = match.promptDeck[match.promptCursor++] || null;
    match.usedNormalized = new Set();
    match.usedLog = [];
    match.promptAnswerCount = 0;
    return p;
  }

  function computeInitialFuseForCycle(cycleNum) {
    const baseMin = Math.max(10.0, 16.0 - (cycleNum - 1) * 1.3);
    const baseMax = Math.max(15.0, 26.0 - (cycleNum - 1) * 1.6);
    return randRange(baseMin, baseMax);
  }

  function startMatch() {
    clearAllTimers();
    detachKeyListener();

    // Ensure unique display names for duplicate bots
    const nameCounts = {};
    const players = lobbyConfig.seats.map(function (seat, idx) {
      const isHuman = seat.type === 'human';
      const bot = !isHuman ? BOT_PROFILES[seat.botId] || BOT_PROFILES.orbit_7 : null;
      const rawName = (seat.name || '').trim();
      const baseName = rawName || (isHuman ? (idx === 0 ? 'You' : 'Pilot ' + (idx + 1)) : bot.name);
      nameCounts[baseName] = (nameCounts[baseName] || 0) + 1;
      const finalName = nameCounts[baseName] > 1 ? baseName + ' #' + nameCounts[baseName] : baseName;

      return {
        index: idx,
        isHuman: isHuman,
        name: finalName,
        iconKey: isHuman ? 'human' : (bot.iconKey || 'bot'),
        botProfile: bot,
        elo: isHuman ? getStoredElo() : bot.elo,
        hearts: STARTING_HEARTS,
        score: 0,
        eliminated: false,
        eliminatedOrder: 0,
        answersSubmitted: 0,
        krillionsFound: 0,
        deepCutsFound: 0,
        bestCatch: null // { text, tier, points }
      };
    });

    const initialFuse = computeInitialFuseForCycle(1);

    match = {
      active: true,
      finished: false,
      mode: lobbyConfig.mode,
      players: players,
      currentPlayerIdx: 0,
      roundNumber: 1,
      turnInRound: 0,
      eliminationCounter: 0,
      promptDeck: buildPromptDeck(),
      promptCursor: 0,
      currentPrompt: null,
      usedNormalized: new Set(),
      usedLog: [],
      promptAnswerCount: 0,
      fuseRemaining: initialFuse,
      fuseReference: initialFuse,
      currentStage: 1,
      lastStagePlayed: 1,
      lastDangerSecond: -1,
      blitzRemaining: BLITZ_DURATION_SECONDS,
      pausedForPop: false,
      popEvent: null, // { victimName, blitzPenalty, ejected }
      deltaFlash: null, // { tierIconKey, answerText, tierLabel, points, tag, kind }
      botThinking: false,
      botTimeoutId: null,
      tickIntervalId: null,
      lastTickTime: performance.now(),
      matchHighlights: {
        bestCatch: null, // { playerName, text, tier, points }
        totalAnswers: 0,
        totalPops: 0
      },
      completionReported: false,
      completionResult: null
    };

    match.currentPrompt = drawNextPrompt();
    if (!match.currentPrompt) {
      if (typeof callbacks.onToast === 'function') {
        callbacks.onToast('No telemetry prompts loaded!', 'error');
      }
      openLobby();
      return;
    }

    match.currentStage = computeStage(match.fuseRemaining, match.fuseReference);
    renderArena();
    attachArenaKeyListener();
    startTickLoop();
    beginCurrentPlayerTurn();
  }

  function attachArenaKeyListener() {
    detachKeyListener();
    keydownHandler = function (e) {
      if (!match || !match.active || match.finished) return;
      if (e.key === 'Escape') {
        const input = container && container.querySelector('#puffer-answer-input');
        if (input && global.document && global.document.activeElement === input) {
          input.value = '';
          setFeedback('', '');
        }
      }
    };
    if (global.document) {
      global.document.addEventListener('keydown', keydownHandler);
    }
  }

  /* ========================================================================
     Core Stability Stage & Tick Loop
     ======================================================================== */

  function computeStage(remaining, reference) {
    const ref = Math.max(8, reference || 20);
    const pressure = 1 - clamp(remaining / ref, 0, 1);
    if (remaining <= 3.5 || pressure >= 0.84) return 5;
    if (pressure >= 0.66) return 4;
    if (pressure >= 0.44) return 3;
    if (pressure >= 0.22) return 2;
    return 1;
  }

  function startTickLoop() {
    clearTrackedInterval(match.tickIntervalId);
    match.lastTickTime = performance.now();

    match.tickIntervalId = registerInterval(function () {
      if (!match || !match.active || match.finished) {
        clearTrackedInterval(match && match.tickIntervalId);
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.25, Math.max(0.01, (now - match.lastTickTime) / 1000));
      match.lastTickTime = now;

      if (match.pausedForPop) return;

      // Blitz countdown
      if (match.mode === 'blitz') {
        match.blitzRemaining = Math.max(0, match.blitzRemaining - dt);
        updateBlitzTimerDom();
        if (match.blitzRemaining <= 0) {
          finishMatch();
          return;
        }
      }

      // Classic escalates slightly each turn & cycle
      const drainMult =
        match.mode === 'classic'
          ? 1 + Math.min(0.55, match.turnInRound * 0.035 + (match.roundNumber - 1) * 0.05)
          : 1 + Math.min(0.25, (match.roundNumber - 1) * 0.04);

      match.fuseRemaining = Math.max(0, match.fuseRemaining - dt * drainMult);

      const newStage = computeStage(match.fuseRemaining, match.fuseReference);
      if (newStage !== match.currentStage) {
        const rose = newStage > match.currentStage;
        match.currentStage = newStage;
        updateReactorVisualDom();
        if (rose) {
          playAudio('playPufferInflate', newStage);
        }
      } else {
        updateFuseMeterOnlyDom();
      }

      if (match.currentStage === 5) {
        const secCeil = Math.ceil(match.fuseRemaining);
        if (secCeil > 0 && secCeil !== match.lastDangerSecond) {
          match.lastDangerSecond = secCeil;
          playAudio('playDangerTick');
        }
      }

      if (match.fuseRemaining <= 0) {
        handleReactorOverload();
      }
    }, 100);
  }

  /* ========================================================================
     Turn Management & Bot AI
     ======================================================================== */

  function getAlivePlayers() {
    if (!match) return [];
    return match.players.filter(function (p) { return !p.eliminated; });
  }

  function findNextAlivePlayerIdx(fromIdx) {
    if (!match) return 0;
    const n = match.players.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (!match.players[idx].eliminated) {
        return idx;
      }
    }
    return fromIdx;
  }

  function beginCurrentPlayerTurn() {
    if (!match || !match.active || match.finished || match.pausedForPop) return;

    clearTrackedTimeout(match.botTimeoutId);
    match.botTimeoutId = null;
    match.botThinking = false;

    const activePlayer = match.players[match.currentPlayerIdx];
    if (!activePlayer || activePlayer.eliminated) {
      match.currentPlayerIdx = findNextAlivePlayerIdx(match.currentPlayerIdx);
    }

    const player = match.players[match.currentPlayerIdx];
    updateTurnUiDom();

    if (player.isHuman) {
      focusHumanInput();
    } else {
      scheduleBotTurn(player);
    }
  }

  function focusHumanInput() {
    if (!container) return;
    const input = container.querySelector('#puffer-answer-input');
    if (input) {
      input.disabled = false;
      try {
        input.focus({ preventScroll: true });
      } catch (e) {
        input.focus();
      }
    }
  }

  function getUnusedAnswers(promptObj) {
    if (!promptObj || !Array.isArray(promptObj.answers)) return [];
    const used = match ? match.usedNormalized : new Set();
    return promptObj.answers.filter(function (ans) {
      if (!ans || !ans.text) return false;
      return !used.has(normalizeText(ans.text));
    });
  }

  function pickBotAnswer(botProfile, unusedAnswers) {
    if (!unusedAnswers.length) return null;
    const weights = botProfile.weights || BOT_PROFILES.orbit_7.weights;

    let totalWeight = 0;
    const weighted = unusedAnswers.map(function (ans) {
      const t = ans.tier || 'schooler';
      const w = Math.max(0.2, weights[t] != null ? weights[t] : 10);
      totalWeight += w;
      return { ans: ans, w: w };
    });

    let roll = Math.random() * totalWeight;
    for (let i = 0; i < weighted.length; i++) {
      roll -= weighted[i].w;
      if (roll <= 0) return weighted[i].ans;
    }
    return weighted[weighted.length - 1].ans;
  }

  function scheduleBotTurn(botPlayer) {
    if (!match || !match.active || match.finished || match.pausedForPop) return;

    match.botThinking = true;
    updateTurnUiDom();

    const profile = botPlayer.botProfile || BOT_PROFILES.orbit_7;
    const unused = getUnusedAnswers(match.currentPrompt);

    // If prompt somehow ran completely dry, rotate immediately
    if (unused.length === 0) {
      rotatePromptSafely('Telemetry sector cleared! Fresh prompt incoming.');
      return;
    }

    let delay = randRange(profile.delayRange[0], profile.delayRange[1]);

    // Simulate occasional hesitation when scarce or signal lag
    const scarcePenalty = unused.length <= 5 ? 650 : 0;
    if (Math.random() < profile.brainFreezeChance) {
      delay += randRange(1800, 3200);
    } else if (Math.random() < profile.mistypeChance) {
      delay += randRange(450, 950);
    }
    delay += scarcePenalty;

    const turnSnapshot = match.turnInRound;
    const cycleSnapshot = match.roundNumber;

    match.botTimeoutId = registerTimeout(function () {
      if (
        !match ||
        !match.active ||
        match.finished ||
        match.pausedForPop ||
        match.turnInRound !== turnSnapshot ||
        match.roundNumber !== cycleSnapshot ||
        match.currentPlayerIdx !== botPlayer.index
      ) {
        return;
      }

      const freshUnused = getUnusedAnswers(match.currentPrompt);
      const chosen = pickBotAnswer(profile, freshUnused);
      if (!chosen) {
        rotatePromptSafely('Telemetry sector cleared! Fresh prompt incoming.');
        return;
      }

      submitAnswerInternal(botPlayer, chosen.text);
    }, Math.round(delay));
  }

  /* ========================================================================
     Answer Evaluation, Reactor Heat/Vent & Prompt Rotation
     ======================================================================== */

  function handleHumanSubmit(e) {
    if (e) e.preventDefault();
    if (!match || !match.active || match.finished || match.pausedForPop) return;

    const player = match.players[match.currentPlayerIdx];
    if (!player || !player.isHuman) return;

    const input = container && container.querySelector('#puffer-answer-input');
    if (!input) return;

    const raw = input.value;
    const res = submitAnswerInternal(player, raw);
    if (res && res.status === 'valid') {
      input.value = '';
    } else {
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      focusHumanInput();
    }
  }

  function submitAnswerInternal(player, rawText) {
    if (!match || !match.active || match.finished || match.pausedForPop) return null;

    const matcher = global.KrillionEngine && global.KrillionEngine.Matcher;
    if (!matcher || typeof matcher.evaluateAnswer !== 'function') return null;

    const result = matcher.evaluateAnswer(match.currentPrompt, rawText, match.usedNormalized);

    if (result.status !== 'valid') {
      if (player.isHuman) {
        playAudio('playMiss');
        setFeedback(result.message || 'Signal rejected — try another valid answer.', 'error');
      }
      return result;
    }

    // Accepted answer
    const ans = result.answer;
    const tierId = ans.tier || 'schooler';
    const tierRule = REACTOR_TIER_RULES[tierId] || REACTOR_TIER_RULES.schooler;
    const tierInfo = getTierInfo(tierId);

    match.usedNormalized.add(result.normalized);
    match.promptAnswerCount += 1;
    match.turnInRound += 1;
    match.matchHighlights.totalAnswers += 1;

    player.score += tierRule.points;
    player.answersSubmitted += 1;
    if (tierId === 'krillion') player.krillionsFound += 1;
    if (tierId === 'deep_cut') player.deepCutsFound += 1;

    if (!player.bestCatch || tierRule.points > player.bestCatch.points) {
      player.bestCatch = { text: ans.text, tier: tierId, points: tierRule.points };
    }
    if (
      !match.matchHighlights.bestCatch ||
      tierRule.points > match.matchHighlights.bestCatch.points
    ) {
      match.matchHighlights.bestCatch = {
        playerName: player.name,
        text: ans.text,
        tier: tierId,
        points: tierRule.points
      };
    }

    match.usedLog.unshift({
      text: ans.text,
      playerName: player.name,
      isHuman: player.isHuman,
      iconKey: player.iconKey,
      tier: tierId,
      points: tierRule.points
    });

    // Apply Rarity Heat / Core Venting mechanic
    if (tierRule.fuseDelta < 0) {
      match.fuseRemaining = Math.max(3.0, match.fuseRemaining + tierRule.fuseDelta);
    } else if (tierRule.fuseDelta > 0) {
      match.fuseRemaining += tierRule.fuseDelta;
      if (match.fuseRemaining > match.fuseReference) {
        match.fuseReference = match.fuseRemaining;
      }
    }

    // Fair 6.0-second minimum turn safety floor whenever passed to the next pilot
    if (match.fuseRemaining < MIN_TURN_SAFETY_FLOOR) {
      match.fuseRemaining = MIN_TURN_SAFETY_FLOOR;
      if (match.fuseReference < MIN_TURN_SAFETY_FLOOR) {
        match.fuseReference = MIN_TURN_SAFETY_FLOOR;
      }
    }

    match.currentStage = computeStage(match.fuseRemaining, match.fuseReference);
    match.lastDangerSecond = -1;

    match.deltaFlash = {
      tierIconKey: tierInfo.iconKey || 'tier_schooler',
      answerText: ans.text,
      tierLabel: tierInfo.label,
      points: tierRule.points,
      tag: tierRule.tag,
      kind: tierRule.kind
    };

    // Audio & Canvas visual reward
    playAudio('playTier', tierId);
    if ((tierId === 'deep_cut' || tierId === 'krillion') && global.KrillionCanvas && typeof global.KrillionCanvas.triggerBurst === 'function') {
      global.KrillionCanvas.triggerBurst(tierId);
    }

    if (player.isHuman) {
      const msg = 'Transmitted "' + ans.text + '" [' + tierInfo.label + '] (+' + tierRule.points + ' Flux Points)';
      setFeedback(msg, 'success');
    }

    // Advance turn to next alive pilot
    match.currentPlayerIdx = findNextAlivePlayerIdx(player.index);

    // Rotate prompt after 12 answers OR if no unused answers remain
    const remainingUnused = getUnusedAnswers(match.currentPrompt).length;
    if (match.promptAnswerCount >= MAX_ANSWERS_PER_PROMPT || remainingUnused === 0) {
      match.currentPrompt = drawNextPrompt();
      if (typeof callbacks.onToast === 'function') {
        callbacks.onToast('Telemetry sector cleared! Fresh prompt loaded.', 'info');
      }
      renderArena();
    } else {
      updateArenaAfterAnswerDom();
    }

    beginCurrentPlayerTurn();
    return result;
  }

  function rotatePromptSafely(toastMsg) {
    if (!match || !match.active || match.finished) return;
    match.currentPrompt = drawNextPrompt();
    if (toastMsg && typeof callbacks.onToast === 'function') {
      callbacks.onToast(toastMsg, 'info');
    }
    renderArena();
    beginCurrentPlayerTurn();
  }

  /* ========================================================================
     Reactor Overload / Supernova Event & Match End
     ======================================================================== */

  function handleReactorOverload() {
    if (!match || !match.active || match.finished || match.pausedForPop) return;

    clearTrackedTimeout(match.botTimeoutId);
    match.botTimeoutId = null;
    match.botThinking = false;
    match.pausedForPop = true;
    match.matchHighlights.totalPops += 1;

    const victim = match.players[match.currentPlayerIdx];
    victim.hearts = Math.max(0, victim.hearts - 1);

    let blitzPenalty = 0;
    if (match.mode === 'blitz') {
      victim.score = Math.max(0, victim.score - BLITZ_OVERLOAD_PENALTY);
      blitzPenalty = BLITZ_OVERLOAD_PENALTY;
    }

    let ejected = false;
    if (victim.hearts <= 0) {
      victim.eliminated = true;
      match.eliminationCounter += 1;
      victim.eliminatedOrder = match.eliminationCounter;
      ejected = true;
    }

    match.popEvent = {
      victimName: victim.name,
      blitzPenalty: blitzPenalty,
      ejected: ejected
    };
    playAudio('playPufferPop');
    renderArena();

    registerTimeout(function () {
      if (!match || !match.active || match.finished) return;

      const alive = getAlivePlayers();
      if (alive.length <= 1) {
        finishMatch();
        return;
      }

      if (match.mode === 'blitz' && match.blitzRemaining <= 0) {
        finishMatch();
        return;
      }

      // Start fresh cycle with fresh prompt & reset containment fuse
      match.pausedForPop = false;
      match.popEvent = null;
      match.deltaFlash = null;
      match.roundNumber += 1;
      match.turnInRound = 0;
      match.lastDangerSecond = -1;
      match.currentPrompt = drawNextPrompt();

      const nextFuse = computeInitialFuseForCycle(match.roundNumber);
      match.fuseRemaining = nextFuse;
      match.fuseReference = nextFuse;
      match.currentStage = computeStage(nextFuse, nextFuse);
      match.currentPlayerIdx = findNextAlivePlayerIdx(victim.index);
      match.lastTickTime = performance.now();

      renderArena();
      beginCurrentPlayerTurn();
    }, OVERLOAD_PAUSE_MS);
  }

  function rankPlayers(players, mode) {
    return players.slice().sort(function (a, b) {
      if (mode === 'blitz') {
        if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
        if (b.score !== a.score) return b.score - a.score;
        if (b.hearts !== a.hearts) return b.hearts - a.hearts;
        return a.index - b.index;
      }
      // Classic Survival
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      if (a.eliminated && b.eliminated && b.eliminatedOrder !== a.eliminatedOrder) {
        return b.eliminatedOrder - a.eliminatedOrder;
      }
      if (b.hearts !== a.hearts) return b.hearts - a.hearts;
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });
  }

  function finishMatch() {
    if (!match || match.finished) return;
    match.finished = true;
    match.active = false;
    clearAllTimers();
    detachKeyListener();

    const ranked = rankPlayers(match.players, match.mode);
    const primaryHuman = match.players.find(function (p) { return p.isHuman; }) || null;

    if (primaryHuman && !match.completionReported && typeof callbacks.onMatchComplete === 'function') {
      match.completionReported = true;
      const humanRankIdx = ranked.findIndex(function (p) { return p.index === primaryHuman.index; });
      const totalPlayers = Math.max(2, ranked.length);
      const placementRatio = (totalPlayers - 1 - humanRankIdx) / (totalPlayers - 1);
      const won = humanRankIdx === 0;

      const opponents = match.players.filter(function (p) { return p.index !== primaryHuman.index; });
      const avgOppElo =
        opponents.length > 0
          ? Math.round(
              opponents.reduce(function (acc, o) { return acc + (o.elo || 1200); }, 0) / opponents.length
            )
          : 1200;

      try {
        match.completionResult = callbacks.onMatchComplete({
          won: won,
          placementRatio: placementRatio,
          avgOppElo: avgOppElo,
          krillionsFound: primaryHuman.krillionsFound,
          deepCutsFound: primaryHuman.deepCutsFound
        }) || null;
      } catch (e) {
        match.completionResult = null;
      }
    }

    if (ranked[0] && ranked[0].isHuman) {
      playAudio('playUnlock');
    } else {
      playAudio('playTier', 'schooler');
    }

    renderPodium(ranked, primaryHuman);
  }

  /* ========================================================================
     Arena DOM Rendering & Surgical Updates
     ======================================================================== */

  function renderFighterCard(p) {
    const isActive = !match.pausedForPop && match.currentPlayerIdx === p.index && !p.eliminated;
    const classes = ['puffer-fighter'];
    if (isActive) classes.push('active-turn');
    if (p.eliminated) classes.push('eliminated');

    let heartsHtml = '';
    for (let i = 0; i < STARTING_HEARTS; i++) {
      heartsHtml += i < p.hearts
        ? '<span>' + icon('heart') + '</span>'
        : '<span class="lost">' + icon('heartLost') + '</span>';
    }

    const roleBadge = p.isHuman
      ? '<span class="pill pill-cyan" style="padding:2px 7px;font-size:.62rem;">HUMAN</span>'
      : '<span class="pill pill-amber" style="padding:2px 7px;font-size:.62rem;">AI // ' + p.elo + '</span>';

    const ejectedBadge = p.eliminated
      ? '<span class="pill pill-constraint" style="padding:2px 7px;font-size:.62rem;">' + icon('close') + ' EJECTED</span>'
      : '';

    const typingHtml =
      isActive && !p.isHuman && match.botThinking
        ? '<div class="puffer-typing-dots" aria-live="polite">' + icon('scan') + ' Calibrating<span class="puffer-dot"></span><span class="puffer-dot"></span><span class="puffer-dot"></span></div>'
        : isActive && p.isHuman
        ? '<div class="puffer-typing-dots" style="color:var(--accent-amber,#F5B700);">' + icon('zap') + ' Your Turn</div>'
        : '';

    return (
      '<div class="' + classes.join(' ') + '" data-fighter-idx="' + p.index + '">' +
      '  <div class="puffer-fighter-top">' +
      '    <div class="puffer-fighter-id">' +
      '      <span class="puffer-fighter-avatar" aria-hidden="true">' + icon(p.iconKey || (p.isHuman ? 'human' : 'bot')) + '</span>' +
      '      <div style="min-width:0;">' +
      '        <div class="puffer-fighter-name">' + escapeHtml(p.name) + '</div>' +
      '        <div class="puffer-fighter-sub">' + roleBadge + ejectedBadge + '</div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="puffer-fighter-stats">' +
      '    <span class="puffer-hearts" aria-label="' + p.hearts + ' shields remaining">' + heartsHtml + '</span>' +
      '    <strong class="mono" style="color:var(--accent-amber,#F5B700);">' + p.score + ' Flux</strong>' +
      '  </div>' +
      typingHtml +
      '</div>'
    );
  }

  function renderFuseStageHtml() {
    const stage = match.currentStage;
    const meta = STAGE_META[stage - 1] || STAGE_META[0];
    const pressurePct = match.pausedForPop
      ? 100
      : Math.round((1 - clamp(match.fuseRemaining / Math.max(8, match.fuseReference), 0, 1)) * 100);

    const orbClass = match.pausedForPop ? 'puffer-orb puffer-popped' : 'puffer-orb puffer-stage-' + stage;

    let pipsHtml = '';
    for (let i = 1; i <= 5; i++) {
      const pipMeta = STAGE_META[i - 1];
      const lit = match.pausedForPop || i <= stage;
      const bg = lit ? pipMeta.color : 'rgba(250,250,250,0.1)';
      pipsHtml += '<span class="puffer-stage-pip" style="background:' + bg + ';"></span>';
    }

    let deltaHtml = '<div class="puffer-delta-flash" style="opacity:0;">&nbsp;</div>';
    if (match.deltaFlash) {
      const df = match.deltaFlash;
      const kindIcon = df.kind === 'heat'
        ? icon('flame')
        : df.kind === 'cool'
        ? icon('snow')
        : icon('reactor');
      deltaHtml =
        '<div class="puffer-delta-flash ' + df.kind + '">' +
        icon(df.tierIconKey) + ' ' +
        escapeHtml(df.answerText) + ' (' +
        escapeHtml(df.tierLabel) + ' // +' + df.points + ' Flux // ' +
        kindIcon + ' ' + escapeHtml(df.tag) + ')' +
        '</div>';
    }

    return (
      '<div class="puffer-stage-visual">' +
      '  <div id="puffer-orb-el" class="' + orbClass + '">' +
      renderReactorSvg(stage, match.pausedForPop) +
      '  </div>' +
      '  <div class="puffer-fuse-meter">' +
      '    <div class="puffer-stage-pips" aria-label="Core instability stage ' + stage + ' of 5">' + pipsHtml + '</div>' +
      '    <div class="puffer-pressure-track"><div id="puffer-pressure-fill" class="puffer-pressure-fill" style="width:' + pressurePct + '%;background:' + meta.color + ';"></div></div>' +
      '    <div id="puffer-fuse-status" class="puffer-fuse-status" style="color:' + meta.color + ';">' +
      (match.pausedForPop ? 'SUPERNOVA!' : 'CORE ' + stage + '/5 // ' + meta.label) +
      '    </div>' +
      deltaHtml +
      '  </div>' +
      '</div>'
    );
  }

  function renderTickerHtml() {
    if (!match.usedLog.length) {
      return '<span style="font-size:.82rem;color:var(--text-muted);">No transmissions logged yet for this prompt — transmit first.</span>';
    }
    return match.usedLog
      .map(function (entry) {
        const pillClass = entry.isHuman ? 'ticker-pill' : 'ticker-pill bot-pill';
        const tierInfo = getTierInfo(entry.tier);
        const senderIcon = icon(entry.isHuman ? 'human' : (entry.iconKey || 'bot'));
        return (
          '<span class="' + pillClass + '">' +
          senderIcon +
          '  <span>' + escapeHtml(entry.text) + '</span>' +
          '  <span style="opacity:.72;font-size:.72rem;">// ' + escapeHtml(entry.playerName) + '</span>' +
          '  <span class="tier-badge ' + tierToClass(entry.tier) + '" style="padding:1px 7px;font-size:.62rem;">' +
          icon(tierInfo.iconKey || 'tier_schooler') + ' ' + escapeHtml(tierInfo.label) +
          '  </span>' +
          '</span>'
        );
      })
      .join('');
  }

  function renderArena() {
    if (!container || !match) return;

    const elo = getStoredElo();
    const promptObj = match.currentPrompt;
    const catInfo = getCategoryInfo(promptObj.category);
    const startsWith =
      promptObj.constraint && typeof promptObj.constraint.startsWith === 'string'
        ? promptObj.constraint.startsWith.toUpperCase()
        : '';

    const leftPlayers = [];
    const rightPlayers = [];
    match.players.forEach(function (p, idx) {
      if (idx % 2 === 0) leftPlayers.push(p);
      else rightPlayers.push(p);
    });

    const activePlayer = match.players[match.currentPlayerIdx];
    const isHumanTurn = Boolean(activePlayer && activePlayer.isHuman && !match.pausedForPop);

    const modeBadgeHtml =
      match.mode === 'blitz'
        ? '<span id="puffer-blitz-badge" class="pill pill-cyan mono">' + icon('zap') + ' <span id="puffer-blitz-time">BLITZ ' + formatMMSS(match.blitzRemaining) + '</span></span>'
        : '<span class="pill pill-amber">' + icon('flame') + ' CLASSIC SURVIVAL</span>';

    const popBannerHtml = match.popEvent
      ? '<div class="puffer-pop-banner" role="alert">' +
        icon('zap') + ' SUPERNOVA // ' + escapeHtml(match.popEvent.victimName) +
        ' took the reactor overload (' + icon('heartLost') + ' -1' +
        (match.popEvent.blitzPenalty ? ' &amp; -' + match.popEvent.blitzPenalty + ' Flux' : '') +
        (match.popEvent.ejected ? ' — EJECTED' : '') + ')' +
        '</div>'
      : '';

    const placeholder = isHumanTurn
      ? (activePlayer.name === 'You' ? 'Transmit a unique valid answer...' : activePlayer.name + ': transmit an answer...')
      : match.pausedForPop
      ? 'Core Supernova! Next cycle initializing...'
      : activePlayer.name + ' is calibrating...';

    container.innerHTML =
      '<section class="puffer-arena-card" aria-label="Reactor Rush Live Arena">' +
      '  <div class="puffer-hud-row">' +
      '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '      <span id="puffer-round-badge" class="pill pill-violet mono">CYCLE ' + match.roundNumber + '</span>' +
      modeBadgeHtml +
      '      <span class="pill pill-elo mono">RATING ' + elo + '</span>' +
      '    </div>' +
      '    <button type="button" id="puffer-exit-match" class="btn btn-ghost btn-sm">' + icon('close') + ' Abort Match</button>' +
      '  </div>' +
      '  <div class="puffer-prompt-box">' +
      '    <div class="puffer-prompt-meta">' +
      '      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '        <span class="pill pill-violet">' + icon(catInfo.iconKey || 'scan') + ' ' + escapeHtml(catInfo.label) + '</span>' +
      (startsWith
        ? '<span class="pill pill-constraint">Starts with "' + escapeHtml(startsWith) + '"</span>'
        : '') +
      '      </div>' +
      '      <span id="puffer-prompt-counter" class="mono" style="font-size:.76rem;color:var(--text-muted);">' +
      match.promptAnswerCount + ' / ' + MAX_ANSWERS_PER_PROMPT + ' before rotation</span>' +
      '    </div>' +
      '    <h2 class="puffer-prompt-text">' + escapeHtml(promptObj.prompt) + '</h2>' +
      '  </div>' +
      popBannerHtml +
      '  <div id="puffer-combatants-grid" class="puffer-combatants">' +
      '    <div id="puffer-left-col" class="puffer-side-col">' +
      leftPlayers.map(renderFighterCard).join('') +
      '    </div>' +
      '    <div id="puffer-stage-slot">' +
      renderFuseStageHtml() +
      '    </div>' +
      '    <div id="puffer-right-col" class="puffer-side-col">' +
      rightPlayers.map(renderFighterCard).join('') +
      '    </div>' +
      '  </div>' +
      '  <form id="puffer-input-form" class="puffer-input-form" autocomplete="off">' +
      '    <label for="puffer-answer-input" class="sr-only">Enter Reactor Rush answer</label>' +
      '    <div class="puffer-input-row">' +
      '      <input id="puffer-answer-input" class="puffer-input" type="text" maxlength="90"' +
      '        placeholder="' + escapeHtml(placeholder) + '"' +
      (isHumanTurn ? '' : ' disabled') +
      '        autocomplete="off" autocapitalize="off" spellcheck="false" />' +
      '      <button id="puffer-submit-btn" class="btn btn-amber" type="submit"' +
      (isHumanTurn ? '' : ' disabled') + '>Stabilize Core ' + icon('arrowRight') + '</button>' +
      '    </div>' +
      '    <div id="puffer-feedback" class="puffer-feedback" role="status" aria-live="polite"></div>' +
      '  </form>' +
      '  <div class="puffer-ticker-wrap">' +
      '    <div class="puffer-ticker-label">' +
      '      <span>Used-Answer Ticker (Current Prompt)</span>' +
      '      <span id="puffer-used-count" class="mono">' + match.usedLog.length + ' logged</span>' +
      '    </div>' +
      '    <div id="puffer-used-ticker" class="used-ticker">' + renderTickerHtml() + '</div>' +
      '  </div>' +
      '</section>';

    bindArenaEvents();
  }

  function bindArenaEvents() {
    if (!container) return;

    const form = container.querySelector('#puffer-input-form');
    if (form) {
      form.addEventListener('submit', handleHumanSubmit);
    }

    const input = container.querySelector('#puffer-answer-input');
    if (input) {
      input.addEventListener('input', function () {
        const fb = container && container.querySelector('#puffer-feedback');
        if (fb && fb.classList.contains('error')) {
          setFeedback('', '');
        }
      });
    }

    const exitBtn = container.querySelector('#puffer-exit-match');
    if (exitBtn) {
      exitBtn.addEventListener('click', function () {
        playAudio('playClick');
        destroy();
        if (typeof callbacks.onExit === 'function') {
          callbacks.onExit();
        }
      });
    }
  }

  function updateBlitzTimerDom() {
    if (!container || !match) return;
    const badge = container.querySelector('#puffer-blitz-badge');
    const timeEl = container.querySelector('#puffer-blitz-time');
    if (timeEl) {
      timeEl.textContent = 'BLITZ ' + formatMMSS(match.blitzRemaining);
    }
    if (badge && match.blitzRemaining <= 15) {
      badge.classList.remove('pill-cyan');
      badge.classList.add('pill-constraint');
    }
  }

  function updateFuseMeterOnlyDom() {
    if (!container || !match) return;
    const fill = container.querySelector('#puffer-pressure-fill');
    if (fill) {
      const pct = Math.round((1 - clamp(match.fuseRemaining / Math.max(8, match.fuseReference), 0, 1)) * 100);
      fill.style.width = pct + '%';
    }
  }

  function updateReactorVisualDom() {
    if (!container || !match) return;
    const slot = container.querySelector('#puffer-stage-slot');
    if (slot) {
      slot.innerHTML = renderFuseStageHtml();
    }
  }

  function updateTurnUiDom() {
    if (!container || !match) return;
    const leftCol = container.querySelector('#puffer-left-col');
    const rightCol = container.querySelector('#puffer-right-col');
    if (leftCol && rightCol) {
      const leftPlayers = [];
      const rightPlayers = [];
      match.players.forEach(function (p, idx) {
        if (idx % 2 === 0) leftPlayers.push(p);
        else rightPlayers.push(p);
      });
      leftCol.innerHTML = leftPlayers.map(renderFighterCard).join('');
      rightCol.innerHTML = rightPlayers.map(renderFighterCard).join('');
    }

    const activePlayer = match.players[match.currentPlayerIdx];
    const isHumanTurn = Boolean(activePlayer && activePlayer.isHuman && !match.pausedForPop);
    const input = container.querySelector('#puffer-answer-input');
    const submitBtn = container.querySelector('#puffer-submit-btn');

    if (input) {
      input.disabled = !isHumanTurn;
      input.placeholder = isHumanTurn
        ? (activePlayer.name === 'You' ? 'Transmit a unique valid answer...' : activePlayer.name + ': transmit an answer...')
        : match.pausedForPop
        ? 'Core Supernova! Next cycle initializing...'
        : activePlayer.name + ' is calibrating...';
    }
    if (submitBtn) {
      submitBtn.disabled = !isHumanTurn;
    }
  }

  function updateArenaAfterAnswerDom() {
    if (!container || !match) return;
    updateReactorVisualDom();
    updateTurnUiDom();

    const counter = container.querySelector('#puffer-prompt-counter');
    if (counter) {
      counter.textContent = match.promptAnswerCount + ' / ' + MAX_ANSWERS_PER_PROMPT + ' before rotation';
    }

    const countEl = container.querySelector('#puffer-used-count');
    if (countEl) {
      countEl.textContent = match.usedLog.length + ' logged';
    }

    const ticker = container.querySelector('#puffer-used-ticker');
    if (ticker) {
      ticker.innerHTML = renderTickerHtml();
    }
  }

  function setFeedback(text, type) {
    if (!container) return;
    const el = container.querySelector('#puffer-feedback');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'puffer-feedback' + (type ? ' ' + type : '');
  }

  /* ========================================================================
     Match Result / Podium Screen
     ======================================================================== */

  function renderPodium(ranked, primaryHuman) {
    if (!container || !match) return;

    const winner = ranked[0];
    const res = match.completionResult;

    let eloBadgeHtml = '';
    if (primaryHuman) {
      if (res && typeof res.eloDelta === 'number') {
        const up = res.eloDelta >= 0;
        const sign = up ? '+' : '';
        const newElo =
          res.state && res.state.stats && typeof res.state.stats.pufferElo === 'number'
            ? res.state.stats.pufferElo
            : getStoredElo();
        eloBadgeHtml =
          '<span class="puffer-elo-pill mono ' + (up ? 'up' : 'down') + '">' +
          sign + res.eloDelta + ' RATING // Now ' + newElo +
          '</span>';
      } else {
        eloBadgeHtml = '<span class="pill pill-elo mono">RATING ' + getStoredElo() + '</span>';
      }
    } else {
      eloBadgeHtml = '<span class="pill pill-cyan">SPECTATOR SIMULATION</span>';
    }

    let buddyUnlockHtml = '';
    if (res && Array.isArray(res.newlyUnlockedBuddies) && res.newlyUnlockedBuddies.length > 0) {
      const names = res.newlyUnlockedBuddies.map(function (b) {
        return b.name || b.id;
      }).join(', ');
      buddyUnlockHtml =
        '<div class="puffer-unlock-banner">' +
        icon('copilots') + ' New Cosmic Co-Pilot Unlocked: ' + escapeHtml(names) +
        '</div>';
    }

    const podiumRowsHtml = ranked
      .map(function (p, idx) {
        const rankBadge = idx === 0
          ? '<span class="puffer-rank-badge rank-1" aria-label="1st place">' + icon('crown') + '</span>'
          : '<span class="puffer-rank-badge mono">' + String(idx + 1).padStart(2, '0') + '</span>';

        const bestTierInfo = p.bestCatch ? getTierInfo(p.bestCatch.tier) : null;
        const catchText = p.bestCatch
          ? escapeHtml(p.bestCatch.text) + ' <span class="tier-badge ' + tierToClass(p.bestCatch.tier) + '" style="padding:1px 7px;font-size:.62rem;">' + icon(bestTierInfo.iconKey || 'tier_schooler') + ' ' + escapeHtml(bestTierInfo.label) + '</span>'
          : '<span style="color:var(--text-muted);">No signals</span>';

        const statusHtml = p.eliminated
          ? '<span class="puffer-ejected-tag">' + icon('close') + ' Ejected</span>'
          : '<span class="puffer-hearts-inline">' + icon('heart') + ' ' + p.hearts + '/' + STARTING_HEARTS + '</span>';

        return (
          '<div class="puffer-podium-row' + (idx === 0 ? ' winner' : '') + '">' +
          '  <div style="display:flex;align-items:center;gap:12px;">' +
          rankBadge +
          '    <span class="puffer-fighter-avatar" aria-hidden="true">' + icon(p.iconKey || (p.isHuman ? 'human' : 'bot')) + '</span>' +
          '    <div>' +
          '      <div style="font-weight:700;">' + escapeHtml(p.name) + (p.isHuman ? ' <span class="pill pill-cyan" style="padding:1px 6px;font-size:.6rem;">HUMAN</span>' : '') + '</div>' +
          '      <div style="font-size:.78rem;color:var(--text-secondary);">Rarest Signal: ' + catchText + '</div>' +
          '    </div>' +
          '  </div>' +
          '  <div style="display:flex;align-items:center;gap:14px;">' +
          '    <span class="mono" style="font-size:.84rem;">' + statusHtml + '</span>' +
          '    <strong class="mono" style="color:var(--accent-amber,#F5B700);font-size:1.05rem;">' + p.score + ' Flux</strong>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    const bestMatchCatch = match.matchHighlights.bestCatch;

    container.innerHTML =
      '<section class="puffer-result-card" aria-labelledby="puffer-result-title">' +
      '  <div class="puffer-hud-row" style="margin-bottom:14px;">' +
      '    <div>' +
      '      <h1 id="puffer-result-title" class="section-title" style="font-size:1.65rem;">' + icon('crown') + ' ' + escapeHtml(winner.name) + ' Commands the Reactor</h1>' +
      '      <p class="section-subtitle">' + (match.mode === 'blitz' ? '3-Minute Blitz Complete' : 'Classic Survival Complete') + '</p>' +
      '    </div>' +
      eloBadgeHtml +
      '  </div>' +
      buddyUnlockHtml +
      '  <div class="puffer-podium-list">' + podiumRowsHtml + '</div>' +
      '  <div class="puffer-highlights">' +
      '    <div class="puffer-highlight-chip">' +
      '      <span class="metric-label">CYCLES SURVIVED</span>' +
      '      <strong class="mono" style="font-size:1.15rem;color:var(--accent-amber,#F5B700);">' + match.roundNumber + '</strong>' +
      '    </div>' +
      '    <div class="puffer-highlight-chip">' +
      '      <span class="metric-label">TOTAL SIGNALS</span>' +
      '      <strong class="mono" style="font-size:1.15rem;color:var(--accent-emerald,#10B981);">' + match.matchHighlights.totalAnswers + '</strong>' +
      '    </div>' +
      '    <div class="puffer-highlight-chip">' +
      '      <span class="metric-label">CORE OVERLOADS</span>' +
      '      <strong class="mono" style="font-size:1.15rem;color:var(--accent-vermilion,#E6482E);">' + match.matchHighlights.totalPops + '</strong>' +
      '    </div>' +
      '    <div class="puffer-highlight-chip">' +
      '      <span class="metric-label">RAREST SIGNAL</span>' +
      '      <strong style="font-size:.95rem;color:var(--accent-amber,#F5B700);">' +
      (bestMatchCatch ? escapeHtml(bestMatchCatch.text) + ' (' + escapeHtml(bestMatchCatch.playerName) + ')' : 'None') +
      '</strong>' +
      '    </div>' +
      '  </div>' +
      '  <div class="puffer-lobby-actions">' +
      '    <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '      <button type="button" id="puffer-result-home" class="btn btn-ghost">' + icon('arrowLeft') + ' Back to Launchpad</button>' +
      '      <button type="button" id="puffer-result-lobby" class="btn btn-secondary">Change Roster / Mode</button>' +
      '    </div>' +
      '    <button type="button" id="puffer-play-again" class="btn btn-amber btn-lg">Re-Ignite Reactor ' + icon('reactor') + '</button>' +
      '  </div>' +
      '</section>';

    const homeBtn = container.querySelector('#puffer-result-home');
    if (homeBtn) {
      homeBtn.addEventListener('click', function () {
        playAudio('playClick');
        destroy();
        if (typeof callbacks.onExit === 'function') callbacks.onExit();
      });
    }

    const lobbyBtn = container.querySelector('#puffer-result-lobby');
    if (lobbyBtn) {
      lobbyBtn.addEventListener('click', function () {
        playAudio('playClick');
        openLobby();
      });
    }

    const againBtn = container.querySelector('#puffer-play-again');
    if (againBtn) {
      againBtn.addEventListener('click', function () {
        playAudio('unlock');
        playAudio('playBubble');
        startMatch();
      });
    }
  }

  /* ========================================================================
     Public Lifecycle API
     ======================================================================== */

  function init(containerEl, cbs) {
    destroy();
    container = containerEl || null;
    callbacks = {
      onExit: cbs && typeof cbs.onExit === 'function' ? cbs.onExit : function () {},
      onMatchComplete: cbs && typeof cbs.onMatchComplete === 'function' ? cbs.onMatchComplete : function () {},
      onToast: cbs && typeof cbs.onToast === 'function' ? cbs.onToast : function () {}
    };
    ensureScopedStyles();
  }

  function destroy() {
    if (match) {
      match.active = false;
    }
    clearAllTimers();
    detachKeyListener();
    match = null;
  }

  global.KrillionPuffer = {
    init: init,
    openLobby: openLobby,
    destroy: destroy
  };
})(window);
