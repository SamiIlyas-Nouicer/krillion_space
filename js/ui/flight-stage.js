/**
 * APOGEE — Panoramic Spacecraft Trajectory Canvas Engine (Flight Board Noir)
 * Renders a 60fps recessed Solari orbital vector chart from 0 LY to 7,000 LY
 * with a calibrated hairline grid, machined degree calibration strips, crisp 1px
 * white/titanium orbital curve, signal-white & aviation-amber interceptor craft,
 * persistent tier-coded milestone nodes, and 7 per-rarity flight animations.
 */
(function (global) {
  'use strict';

  const MAX_TRACK_DEPTH = 7000;

  const TIER_COLORS = {
    miss: '#6E7482',
    plankton: '#A6ABB6',
    too_clever: '#D97742',
    schooler: '#E6482E',
    rare: '#38BDF8',
    deep_cut: '#A882D6',
    krillion: '#F5B700'
  };

  const ZONES = [
    { min: 0, max: 1000, color: '#D97742', rgb: '217, 119, 66' },
    { min: 1000, max: 2500, color: '#38BDF8', rgb: '56, 189, 248' },
    { min: 2500, max: 4000, color: '#A882D6', rgb: '168, 130, 214' },
    { min: 4000, max: 6000, color: '#E6482E', rgb: '230, 72, 46' },
    { min: 6000, max: 12000, color: '#F5B700', rgb: '245, 183, 0' }
  ];

  const SCALE_TICKS = [
    { depth: 0, label: '0' },
    { depth: 1000, label: '1K' },
    { depth: 2500, label: '2.5K' },
    { depth: 4000, label: '4K' },
    { depth: 6000, label: '6K' },
    { depth: 7000, label: '7K LY' }
  ];

  const TIER_DURATIONS = {
    miss: 1.0,
    plankton: 1.1,
    too_clever: 1.35,
    schooler: 1.1,
    rare: 1.25,
    deep_cut: 1.45,
    krillion: 1.65
  };

  let canvas = null;
  let ctx = null;
  let width = 600;
  let height = 176;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let isPaused = false;
  let resizeBound = false;
  let reducedMotion = false;

  // Mission & ship state
  let shipDepth = 0;
  let milestones = [];
  let staticHighlight = null; // { tier, depth } for reduced-motion feedback

  const anim = {
    phase: 'idle', // 'idle' | 'flying'
    tier: 'miss',
    fromDepth: 0,
    toDepth: 0,
    deltaDepth: 0,
    elapsed: 0,
    duration: 1.0,
    decoyShattered: false,
    machRing1Fired: false,
    machRing2Fired: false,
    eclipseFired: false,
    implosionSeeded: false,
    portalExitBurst: false,
    nodeRecorded: false
  };

  // Particle & effect pools
  const stars = [];
  const sparks = [];
  const smokePuffs = [];
  const pebbles = [];
  const shards = [];
  const contrails = [];
  const starStreaks = [];
  const rings = [];
  const starbursts = [];
  const implosionEmbers = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    const p = 1 - clamp(t, 0, 1);
    return 1 - p * p * p;
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeInQuad(t) {
    const x = clamp(t, 0, 1);
    return x * x;
  }

  function normalizeTier(tier) {
    const key = String(tier || 'miss')
      .trim()
      .toLowerCase()
      .replace(/-/g, '_');
    return TIER_COLORS[key] ? key : 'miss';
  }

  function getZoneForDepth(depth) {
    const d = Math.max(0, Number(depth) || 0);
    for (let i = 0; i < ZONES.length; i++) {
      if (d < ZONES[i].max || i === ZONES.length - 1) {
        return ZONES[i];
      }
    }
    return ZONES[0];
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(alpha, 0, 1).toFixed(3) + ')';
  }

  /**
   * Computes a point along the panoramic orbital trajectory arc.
   * Spans from left (9%, 0 LY) along a smooth orbital vector curve to right (91%, 7,000 LY).
   */
  function getTrackPoint(depth) {
    const u = clamp((Number(depth) || 0) / MAX_TRACK_DEPTH, 0, 1.03);
    const x0 = width * 0.09;
    const x1 = width * 0.91;
    const x = lerp(x0, x1, u);

    const yStart = height * 0.55;
    const yEnd = height * 0.73;
    const baseY = lerp(yStart, yEnd, u);
    const arcLift = Math.sin(Math.PI * Math.pow(clamp(u, 0, 1.03), 0.85)) * (height * 0.22);
    const y = baseY - arcLift;

    return { x: x, y: y, u: u };
  }

  function getTrackAngle(depth) {
    const eps = 35;
    const d0 = Math.max(0, depth - eps);
    const d1 = depth + eps;
    const p0 = getTrackPoint(d0);
    const p1 = getTrackPoint(d1);
    return Math.atan2(p1.y - p0.y, p1.x - p0.x);
  }

  function seedStars() {
    stars.length = 0;
    const tints = ['250, 250, 250', '245, 183, 0', '56, 189, 248', '166, 171, 182'];
    for (let i = 0; i < 84; i++) {
      const layer = i % 3; // 0 = far, 1 = mid, 2 = near
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: layer === 2 ? 1.3 : layer === 1 ? 0.95 : 0.6,
        speed: layer === 2 ? 0.022 : layer === 1 ? 0.012 : 0.006,
        phase: Math.random() * Math.PI * 2,
        twinkle: 1.0 + Math.random() * 1.8,
        tint: tints[i % tints.length]
      });
    }
  }

  function clearTransientEffects() {
    sparks.length = 0;
    smokePuffs.length = 0;
    pebbles.length = 0;
    shards.length = 0;
    contrails.length = 0;
    starStreaks.length = 0;
    rings.length = 0;
    starbursts.length = 0;
    implosionEmbers.length = 0;
  }

  function resize() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
    width = rect && rect.width > 0 ? rect.width : 600;
    height = rect && rect.height > 0 ? rect.height : 176;
    dpr = clamp(global.devicePixelRatio || 1, 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = height + 'px';

    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (isPaused || reducedMotion) {
      renderFrame(0);
    }
  }

  function recordMilestone(depth, tier) {
    const cleanDepth = Math.max(0, Number(depth) || 0);
    const normTier = normalizeTier(tier);
    milestones.push({
      depth: cleanDepth,
      tier: normTier
    });
    if (milestones.length > 48) {
      milestones.shift();
    }
  }

  function spawnTypingSparks() {
    const pt = getTrackPoint(shipDepth);
    const angle = getTrackAngle(shipDepth);
    const hoverY = anim.phase === 'idle' && !reducedMotion ? Math.sin(elapsed * 2.2) * 2.0 : 0;
    const noseX = pt.x + Math.cos(angle) * 20;
    const noseY = pt.y + hoverY + Math.sin(angle) * 20;

    const count = 2 + (Math.random() > 0.45 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.75 - 0.32;
      const spd = 48 + Math.random() * 52;
      sparks.push({
        x: noseX,
        y: noseY,
        vx: Math.cos(angle + spread) * spd,
        vy: Math.sin(angle + spread) * spd - 14,
        r: 1.1 + Math.random() * 1.1,
        life: 0.36 + Math.random() * 0.2,
        maxLife: 0.56,
        color: '#F5B700'
      });
    }
  }

  function spawnDecoyShatter(depth) {
    const pt = getTrackPoint(depth);
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3;
      const spd = 45 + Math.random() * 110;
      shards.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 10,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        color: i % 4 === 0 ? '#FAFAFA' : '#D97742'
      });
    }
  }

  function spawnPortalShards(depth) {
    const pt = getTrackPoint(depth);
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
      const spd = 35 + Math.random() * 85;
      shards.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 8,
        life: 0.6 + Math.random() * 0.25,
        maxLife: 0.85,
        color: i % 3 === 0 ? '#FAFAFA' : '#A882D6'
      });
    }
  }

  function spawnKrillionImplosion(depth) {
    const pt = getTrackPoint(depth);
    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22 + Math.random() * 0.25;
      const dist = 34 + Math.random() * 38;
      implosionEmbers.push({
        cx: pt.x,
        cy: pt.y,
        angle: angle,
        dist: dist,
        startDist: dist,
        r: 1.2 + Math.random() * 1.4,
        color: i % 3 === 0 ? '#FAFAFA' : '#F5B700'
      });
    }
  }

  function spawnKrillionStarbursts(depth) {
    const pt = getTrackPoint(depth);
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.2;
      const spd = 60 + Math.random() * 130;
      starbursts.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 3.5,
        life: 0.7 + Math.random() * 0.45,
        maxLife: 1.15,
        color: i % 3 === 0 ? '#FAFAFA' : '#F5B700'
      });
    }
  }

  function drawBackdrop() {
    // Deep recessed matte #0E0F11 Solari orbital vector bay
    ctx.fillStyle = '#0E0F11';
    ctx.fillRect(0, 0, width, height);

    // Subtle recessed top slot inner shadow
    const topShadow = ctx.createLinearGradient(0, 0, 0, 18);
    topShadow.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
    topShadow.addColorStop(1, 'rgba(14, 15, 17, 0)');
    ctx.fillStyle = topShadow;
    ctx.fillRect(0, 0, width, 18);

    // Subtle zone horizon accent based on current ship depth
    const zone = getZoneForDepth(shipDepth);
    const pt = getTrackPoint(shipDepth);
    const horizon = ctx.createRadialGradient(
      pt.x,
      height * 1.08,
      10,
      pt.x,
      height * 0.95,
      Math.max(width * 0.4, 200)
    );
    horizon.addColorStop(0, 'rgba(' + zone.rgb + ', 0.06)');
    horizon.addColorStop(0.55, 'rgba(' + zone.rgb + ', 0.02)');
    horizon.addColorStop(1, 'rgba(14, 15, 17, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, width, height);

    // Calibrated hairline coordinate grid (rgba(250, 250, 250, 0.045))
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 250, 250, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    const trackLeft = width * 0.09;
    const trackRight = width * 0.91;
    const gridStepX = (trackRight - trackLeft) / 16;
    for (let gx = trackLeft - gridStepX * 2; gx <= width; gx += gridStepX) {
      if (gx < 4 || gx > width - 4) continue;
      const sx = Math.round(gx) + 0.5;
      ctx.moveTo(sx, 10);
      ctx.lineTo(sx, height - 22);
    }

    const gridTop = 18;
    const gridBottom = height - 24;
    const hRows = 5;
    for (let r = 0; r <= hRows; r++) {
      const sy = Math.round(lerp(gridTop, gridBottom, r / hRows)) + 0.5;
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
    }
    ctx.stroke();

    // Top & bottom machined degree calibration tick strips along the edges
    const stripLeft = width * 0.02;
    const stripRight = width * 0.98;
    const tickCount = 96;

    // Top machined rule + descending ticks
    ctx.strokeStyle = 'rgba(250, 250, 250, 0.06)';
    ctx.beginPath();
    ctx.moveTo(stripLeft, 0.5);
    ctx.lineTo(stripRight, 0.5);
    ctx.stroke();

    for (let i = 0; i <= tickCount; i++) {
      const tx = Math.round(lerp(stripLeft, stripRight, i / tickCount)) + 0.5;
      const isMajor = i % 6 === 0;
      ctx.strokeStyle = isMajor ? 'rgba(250, 250, 250, 0.28)' : 'rgba(250, 250, 250, 0.12)';
      ctx.beginPath();
      ctx.moveTo(tx, 1);
      ctx.lineTo(tx, isMajor ? 9 : 5);
      ctx.stroke();
    }

    // Bottom datum baseline + ascending ticks
    const baseY = Math.round(height - 22) + 0.5;
    ctx.strokeStyle = 'rgba(250, 250, 250, 0.12)';
    ctx.beginPath();
    ctx.moveTo(stripLeft, baseY);
    ctx.lineTo(stripRight, baseY);
    ctx.stroke();

    for (let i = 0; i <= tickCount; i++) {
      const tx = Math.round(lerp(stripLeft, stripRight, i / tickCount)) + 0.5;
      const isMajor = i % 6 === 0;
      ctx.strokeStyle = isMajor ? 'rgba(250, 250, 250, 0.26)' : 'rgba(250, 250, 250, 0.11)';
      ctx.beginPath();
      ctx.moveTo(tx, baseY);
      ctx.lineTo(tx, baseY - (isMajor ? 5 : 3));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParallaxStars(dt, speedMult, streakFactor, streakColor) {
    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reducedMotion) {
        s.x -= s.speed * speedMult * dt;
        if (s.x < -0.04) {
          s.x = 1.04;
          s.y = Math.random();
        }
      }
      const sx = s.x * width;
      const sy = s.y * height;
      const tw = reducedMotion ? 0.78 : 0.55 + 0.45 * Math.sin(elapsed * s.twinkle + s.phase);
      const alpha = 0.16 + 0.46 * tw;

      if (streakFactor > 0.05 && !reducedMotion) {
        const len = (8 + s.r * 18) * streakFactor;
        const grad = ctx.createLinearGradient(sx, sy, sx + len, sy);
        const col = streakColor || 'rgba(' + s.tint + ', ' + alpha.toFixed(3) + ')';
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(' + s.tint + ', 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.r * 0.95;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + len, sy);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(' + s.tint + ', ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawScaleTicks() {
    ctx.save();
    ctx.font = '500 10px "Fira Code", "IBM Plex Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    const baseY = Math.round(height - 22) + 0.5;
    for (let i = 0; i < SCALE_TICKS.length; i++) {
      const tick = SCALE_TICKS[i];
      const pt = getTrackPoint(tick.depth);
      const tx = Math.round(pt.x) + 0.5;
      const passed = shipDepth >= tick.depth - 10;

      // Subtle vertical coordinate hairline up to the track
      ctx.strokeStyle = passed ? 'rgba(245, 183, 0, 0.16)' : 'rgba(250, 250, 250, 0.06)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(tx, pt.y + 4);
      ctx.lineTo(tx, baseY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bottom scale notch
      ctx.strokeStyle = passed ? 'rgba(245, 183, 0, 0.72)' : 'rgba(250, 250, 250, 0.34)';
      ctx.beginPath();
      ctx.moveTo(tx, baseY - 6);
      ctx.lineTo(tx, baseY + 5);
      ctx.stroke();

      ctx.fillStyle = passed ? '#FAFAFA' : '#6E7482';
      ctx.fillText(tick.label, pt.x, height - 4);
    }
    ctx.restore();
  }

  function drawTrajectoryTrack() {
    ctx.save();
    const steps = 72;

    // Base crisp 1px white/titanium orbital trajectory curve from 0 LY to 7,000 LY
    ctx.strokeStyle = 'rgba(250, 250, 250, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const d = (MAX_TRACK_DEPTH * i) / steps;
      const p = getTrackPoint(d);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Connecting orbital vector ribbon from 0 LY up to current shipDepth
    const activeSteps = Math.max(2, Math.ceil((clamp(shipDepth, 0, MAX_TRACK_DEPTH * 1.03) / MAX_TRACK_DEPTH) * steps));
    const endDepth = Math.max(0, shipDepth);
    if (endDepth > 1) {
      const originPt = getTrackPoint(0);
      const tipPt = getTrackPoint(endDepth);
      const zone = getZoneForDepth(endDepth);

      const ribbonGrad = ctx.createLinearGradient(originPt.x, originPt.y, tipPt.x, tipPt.y);
      ribbonGrad.addColorStop(0, 'rgba(250, 250, 250, 0.55)');
      ribbonGrad.addColorStop(0.6, 'rgba(245, 183, 0, 0.85)');
      ribbonGrad.addColorStop(1, hexToRgba(zone.color, 0.95));

      // Restrained halo behind flown track
      ctx.strokeStyle = hexToRgba(zone.color, 0.16);
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= activeSteps; i++) {
        const d = (endDepth * i) / activeSteps;
        const p = getTrackPoint(d);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      // Crisp 1.25px inner vector line
      ctx.strokeStyle = ribbonGrad;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    // Origin 0 LY anchor pip
    const startPt = getTrackPoint(0);
    ctx.fillStyle = '#F5B700';
    ctx.beginPath();
    ctx.arc(startPt.x, startPt.y, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Persistent color-coded milestone nodes
    for (let i = 0; i < milestones.length; i++) {
      const m = milestones[i];
      const mp = getTrackPoint(m.depth);
      const color = TIER_COLORS[m.tier] || TIER_COLORS.rare;

      const glow = ctx.createRadialGradient(mp.x, mp.y, 0.5, mp.x, mp.y, 9);
      glow.addColorStop(0, hexToRgba(color, 0.55));
      glow.addColorStop(1, hexToRgba(color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FAFAFA';
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Draws the crisp signal-white (#FAFAFA) & aviation-amber (#F5B700) vector
   * aerospace interceptor at (x, y) oriented along angle, with dynamic thruster exhaust.
   */
  function drawSpacecraft(x, y, angle, opts) {
    const o = opts || {};
    const alpha = o.alpha !== undefined ? o.alpha : 1;
    const scaleX = o.scaleX !== undefined ? o.scaleX : 1;
    const scaleY = o.scaleY !== undefined ? o.scaleY : 1;
    const flameLen = o.flameLen !== undefined ? o.flameLen : 11;
    const flameColor = o.flameColor || '#F5B700';
    const flameCore = o.flameCore || '#FAFAFA';
    const isGhost = Boolean(o.isGhost);

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scaleX, scaleY);

    // Exhaust plume behind twin rear thruster bells
    if (flameLen > 0.5) {
      const flicker = reducedMotion ? 1 : 0.82 + 0.34 * Math.sin(elapsed * 42 + x * 0.1);
      const len = flameLen * flicker;
      const offsets = [-3.6, 3.6];
      for (let i = 0; i < offsets.length; i++) {
        const ty = offsets[i];
        const outerGrad = ctx.createLinearGradient(-13, ty, -13 - len, ty);
        outerGrad.addColorStop(0, hexToRgba(flameColor, 0.92));
        outerGrad.addColorStop(0.55, hexToRgba(flameColor, 0.38));
        outerGrad.addColorStop(1, hexToRgba(flameColor, 0));

        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(-12.5, ty - 2.3);
        ctx.lineTo(-13 - len, ty);
        ctx.lineTo(-12.5, ty + 2.3);
        ctx.closePath();
        ctx.fill();

        // Inner hot core
        ctx.fillStyle = hexToRgba(flameCore, 0.92);
        ctx.beginPath();
        ctx.moveTo(-12.5, ty - 1.1);
        ctx.lineTo(-13 - len * 0.48, ty);
        ctx.lineTo(-12.5, ty + 1.1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Swept delta wings (titanium / signal-white with aviation-amber accents)
    ctx.fillStyle = isGhost ? 'rgba(217, 119, 66, 0.25)' : '#D8DCE3';
    ctx.strokeStyle = isGhost ? '#D97742' : '#FAFAFA';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-9, -12.5);
    ctx.lineTo(-12, -11.5);
    ctx.lineTo(-9.5, -3);
    ctx.lineTo(-9.5, 3);
    ctx.lineTo(-12, 11.5);
    ctx.lineTo(-9, 12.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Aviation-amber wing trim accents
    ctx.strokeStyle = isGhost ? 'rgba(217, 119, 66, 0.85)' : '#F5B700';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(1, -3.5);
    ctx.lineTo(-8.5, -10.5);
    ctx.moveTo(1, 3.5);
    ctx.lineTo(-8.5, 10.5);
    ctx.stroke();

    // Twin rear thruster bells
    ctx.fillStyle = isGhost ? 'rgba(217, 119, 66, 0.45)' : '#1E2126';
    ctx.strokeStyle = isGhost ? '#D97742' : '#A6ABB6';
    ctx.lineWidth = 0.85;
    ctx.fillRect(-13.2, -5.2, 3.2, 3.2);
    ctx.strokeRect(-13.2, -5.2, 3.2, 3.2);
    ctx.fillRect(-13.2, 2.0, 3.2, 3.2);
    ctx.strokeRect(-13.2, 2.0, 3.2, 3.2);

    // Sleek signal-white needle-nose fuselage
    ctx.fillStyle = isGhost ? 'rgba(217, 119, 66, 0.32)' : '#FAFAFA';
    ctx.strokeStyle = isGhost ? '#D97742' : '#A6ABB6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(6, -3.4);
    ctx.lineTo(-10.5, -3.6);
    ctx.lineTo(-11.5, 0);
    ctx.lineTo(-10.5, 3.6);
    ctx.lineTo(6, 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit canopy (#38BDF8 glint)
    ctx.fillStyle = isGhost ? 'rgba(217, 119, 66, 0.65)' : '#111214';
    ctx.strokeStyle = isGhost ? '#D97742' : '#38BDF8';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(6.5, 0, 4.8, 1.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isGhost) {
      ctx.fillStyle = 'rgba(250, 250, 250, 0.85)';
      ctx.beginPath();
      ctx.ellipse(7.5, -0.55, 2.0, 0.55, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Aviation-amber dorsal spine line
      ctx.strokeStyle = '#F5B700';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(1.2, 0);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFourPointStar(x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 2.2);
    ctx.lineTo(x + size * 0.45, y - size * 0.45);
    ctx.lineTo(x + size * 2.2, y);
    ctx.lineTo(x + size * 0.45, y + size * 0.45);
    ctx.lineTo(x, y + size * 2.2);
    ctx.lineTo(x - size * 0.45, y + size * 0.45);
    ctx.lineTo(x - size * 2.2, y);
    ctx.lineTo(x - size * 0.45, y - size * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHexPortal(x, y, radius, rot, alpha, color) {
    if (radius <= 1 || alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = clamp(alpha, 0, 1);

    const glow = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.45);
    glow.addColorStop(0, hexToRgba(color, 0.35));
    glow.addColorStop(0.6, hexToRgba(color, 0.12));
    glow.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Outer astrolabe ring
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating hexagonal iris
    ctx.strokeStyle = '#FAFAFA';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * radius * 0.84;
      const py = Math.sin(a) * radius * 0.84;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Inner counter-rotated triangle iris
    ctx.rotate(-rot * 2);
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const px = Math.cos(a) * radius * 0.56;
      const py = Math.sin(a) * radius * 0.56;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function updateAndDrawParticles(dt) {
    // 1. Expanding rings (stall reticles, gravity tethers, mach rings, ion rings, eclipse shockwaves)
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.life -= dt;
      if (rg.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      const prog = 1 - rg.life / rg.maxLife;
      const radius = lerp(rg.rStart, rg.rEnd, easeOutCubic(prog));
      const alpha = (1 - prog) * rg.alpha;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.lineWidth * (1 - prog * 0.45);
      if (rg.dashed) {
        ctx.setLineDash([4, 4]);
      }
      ctx.beginPath();
      if (rg.ellipseY) {
        ctx.translate(rg.x, rg.y);
        ctx.rotate(rg.angle || 0);
        ctx.ellipse(0, 0, radius * 0.45, radius * rg.ellipseY, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(rg.x, rg.y, radius, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 2. Twin contrails / wakes
    for (let i = contrails.length - 1; i >= 0; i--) {
      const c = contrails[i];
      c.life -= dt;
      if (c.life <= 0) {
        contrails.splice(i, 1);
        continue;
      }
      const alpha = clamp(c.life / c.maxLife, 0, 1) * c.alpha;
      ctx.fillStyle = hexToRgba(c.color, alpha);
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * (0.4 + 0.6 * (c.life / c.maxLife)), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Exhaust smoke puffs (miss)
    for (let i = smokePuffs.length - 1; i >= 0; i--) {
      const p = smokePuffs[i];
      p.life -= dt;
      if (p.life <= 0) {
        smokePuffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 11 * dt;
      const alpha = (p.life / p.maxLife) * 0.5;
      ctx.fillStyle = hexToRgba('#6E7482', alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Mineral pebbles (plankton)
    for (let i = pebbles.length - 1; i >= 0; i--) {
      const pb = pebbles[i];
      pb.life -= dt;
      if (pb.life <= 0) {
        pebbles.splice(i, 1);
        continue;
      }
      pb.x += pb.vx * dt;
      pb.y += pb.vy * dt;
      pb.rot += pb.spin * dt;
      ctx.save();
      ctx.translate(pb.x, pb.y);
      ctx.rotate(pb.rot);
      ctx.globalAlpha = clamp(pb.life / pb.maxLife, 0, 1) * 0.78;
      ctx.fillStyle = pb.color;
      ctx.fillRect(-pb.size * 0.5, -pb.size * 0.35, pb.size, pb.size * 0.7);
      ctx.restore();
    }

    // 5. Geometric shards (too_clever decoy shatter & deep_cut crystal shards)
    for (let i = shards.length - 1; i >= 0; i--) {
      const sh = shards[i];
      sh.life -= dt;
      if (sh.life <= 0) {
        shards.splice(i, 1);
        continue;
      }
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vx *= 0.94;
      sh.vy *= 0.94;
      sh.rot += sh.spin * dt;

      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalAlpha = clamp(sh.life / sh.maxLife, 0, 1);
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.moveTo(0, -sh.size);
      ctx.lineTo(sh.size * 0.75, sh.size * 0.7);
      ctx.lineTo(-sh.size * 0.65, sh.size * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 6. Hyper-velocity streaks (rare / krillion)
    for (let i = starStreaks.length - 1; i >= 0; i--) {
      const st = starStreaks[i];
      st.life -= dt;
      if (st.life <= 0) {
        starStreaks.splice(i, 1);
        continue;
      }
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      const alpha = clamp(st.life / st.maxLife, 0, 1) * st.alpha;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x + st.len, st.y);
      grad.addColorStop(0, hexToRgba(st.color, alpha));
      grad.addColorStop(1, hexToRgba(st.color, 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = st.w;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x + st.len, st.y);
      ctx.stroke();
    }

    // 7. 4-point celestial starbursts (krillion)
    for (let i = starbursts.length - 1; i >= 0; i--) {
      const sb = starbursts[i];
      sb.life -= dt;
      if (sb.life <= 0) {
        starbursts.splice(i, 1);
        continue;
      }
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.vx *= 0.95;
      sb.vy *= 0.95;
      const a = clamp(sb.life / sb.maxLife, 0, 1);
      drawFourPointStar(sb.x, sb.y, sb.size * (0.6 + 0.4 * a), sb.color, a);
    }

    // 8. Typing telemetry sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 22 * dt;
      const a = clamp(sp.life / sp.maxLife, 0, 1);
      ctx.fillStyle = hexToRgba(sp.color, a);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderFrame(dt) {
    if (!ctx) return;

    let starSpeedMult = 1;
    let streakFactor = 0;
    let streakColor = null;

    let renderDepth = shipDepth;
    let pitchOffset = 0;
    let jitterX = 0;
    let jitterY = 0;
    let shipScaleX = 1;
    let shipScaleY = 1;
    let shipAlpha = 1;
    let flameLen = 11;
    let flameColor = '#F5B700';
    let flameCore = '#FAFAFA';
    let hoverOffset = 0;

    // Flight state machine choreography
    if (anim.phase === 'flying') {
      anim.elapsed += dt;
      const p = clamp(anim.elapsed / anim.duration, 0, 1);
      const t = anim.elapsed;

      if (anim.tier === 'miss') {
        // ENGINE STALL: sputter, nose dip +0.18 rad, gray smoke & stall reticle rings
        const moveP = easeInOutCubic(p);
        renderDepth = lerp(anim.fromDepth, anim.toDepth, moveP);
        shipDepth = renderDepth;
        const stallBell = Math.sin(p * Math.PI);
        pitchOffset = 0.18 * stallBell;
        jitterX = Math.sin(t * 48) * 1.4 * stallBell;
        jitterY = Math.cos(t * 39) * 1.2 * stallBell;
        flameLen = lerp(10, 2, stallBell);
        flameColor = '#6E7482';
        flameCore = '#A6ABB6';
        starSpeedMult = 0.45;

        const pt = getTrackPoint(renderDepth);
        if (Math.random() < 0.55) {
          const ang = getTrackAngle(renderDepth) + pitchOffset;
          smokePuffs.push({
            x: pt.x - Math.cos(ang) * 14,
            y: pt.y - Math.sin(ang) * 14,
            vx: -26 - Math.random() * 24,
            vy: 8 + (Math.random() - 0.5) * 16,
            r: 2.2 + Math.random() * 2,
            life: 0.48,
            maxLife: 0.48
          });
        }
        if (Math.random() < 0.12) {
          rings.push({
            x: pt.x,
            y: pt.y,
            rStart: 12,
            rEnd: 28,
            alpha: 0.55,
            lineWidth: 1.2,
            color: '#6E7482',
            dashed: true,
            life: 0.35,
            maxLife: 0.35
          });
        }
      } else if (anim.tier === 'plankton') {
        // GRAVITY DRAG: heavy start, slate-ash tether rings pulling behind, mineral pebbles
        const dragP = 0.35 * easeInQuad(p) + 0.65 * easeInOutCubic(p);
        renderDepth = lerp(anim.fromDepth, anim.toDepth, dragP);
        shipDepth = renderDepth;
        pitchOffset = -0.04 * Math.sin(p * Math.PI);
        flameLen = 14 + 4 * Math.sin(p * Math.PI);
        flameColor = '#A6ABB6';
        flameCore = '#FAFAFA';
        starSpeedMult = 1.4;

        const pt = getTrackPoint(renderDepth);
        const ang = getTrackAngle(renderDepth);
        if (Math.random() < 0.14) {
          rings.push({
            x: pt.x - Math.cos(ang) * 12,
            y: pt.y - Math.sin(ang) * 12,
            rStart: 7,
            rEnd: 24,
            alpha: 0.52,
            lineWidth: 1.3,
            color: '#A6ABB6',
            ellipseY: 0.9,
            angle: ang,
            life: 0.45,
            maxLife: 0.45
          });
        }
        if (Math.random() < 0.35) {
          pebbles.push({
            x: pt.x - Math.cos(ang) * 16,
            y: pt.y - Math.sin(ang) * 16 + (Math.random() - 0.5) * 8,
            vx: -35 - Math.random() * 35,
            vy: 10 + (Math.random() - 0.5) * 18,
            size: 2.2 + Math.random() * 2.5,
            rot: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 6,
            color: Math.random() > 0.5 ? '#A6ABB6' : '#6E7482',
            life: 0.55,
            maxLife: 0.55
          });
        }
      } else if (anim.tier === 'too_clever') {
        // DECOY INTERCEPTED: 0..0.55s decoy ghost rockets +900 LY ahead; at 0.55s radar crosshairs & glitch shatter it
        const realP = easeInOutCubic(p);
        renderDepth = lerp(anim.fromDepth, anim.toDepth, realP);
        shipDepth = renderDepth;
        flameLen = 15;
        flameColor = '#D97742';
        flameCore = '#FAFAFA';
        starSpeedMult = 2.0;

        const decoyTargetDepth = Math.min(MAX_TRACK_DEPTH, anim.fromDepth + 900);
        if (t >= 0.55 && !anim.decoyShattered) {
          anim.decoyShattered = true;
          spawnDecoyShatter(decoyTargetDepth);
        }
      } else if (anim.tier === 'schooler') {
        // STAGE BURN: Apollo-vermilion afterburner cone + Mach vapor rings + twin contrails
        const burnP = easeOutCubic(p);
        renderDepth = lerp(anim.fromDepth, anim.toDepth, burnP);
        shipDepth = renderDepth;
        pitchOffset = -0.07 * Math.sin(p * Math.PI);
        flameLen = 28 + 10 * Math.sin(p * Math.PI);
        flameColor = '#E6482E';
        flameCore = '#FFE5B4';
        starSpeedMult = 3.2;

        const pt = getTrackPoint(renderDepth);
        const ang = getTrackAngle(renderDepth) + pitchOffset;

        if (p >= 0.14 && !anim.machRing1Fired) {
          anim.machRing1Fired = true;
          rings.push({
            x: pt.x,
            y: pt.y,
            rStart: 6,
            rEnd: 34,
            alpha: 0.78,
            lineWidth: 1.8,
            color: '#E6482E',
            ellipseY: 0.95,
            angle: ang,
            life: 0.48,
            maxLife: 0.48
          });
        }
        if (p >= 0.36 && !anim.machRing2Fired) {
          anim.machRing2Fired = true;
          rings.push({
            x: pt.x,
            y: pt.y,
            rStart: 6,
            rEnd: 28,
            alpha: 0.65,
            lineWidth: 1.4,
            color: '#FAFAFA',
            ellipseY: 0.95,
            angle: ang,
            life: 0.42,
            maxLife: 0.42
          });
        }

        // Twin wingtip contrails
        const wingNx = -Math.sin(ang) * 11;
        const wingNy = Math.cos(ang) * 11;
        const rearX = pt.x - Math.cos(ang) * 11;
        const rearY = pt.y - Math.sin(ang) * 11;
        contrails.push(
          { x: rearX + wingNx, y: rearY + wingNy, r: 1.6, alpha: 0.55, color: '#FAFAFA', life: 0.48, maxLife: 0.48 },
          { x: rearX - wingNx, y: rearY - wingNy, r: 1.6, alpha: 0.55, color: '#E6482E', life: 0.48, maxLife: 0.48 }
        );
      } else if (anim.tier === 'rare') {
        // ION SLIPSTREAM: twin cerulean ion rings, blue-white star needles, twin corkscrew sinusoidal wakes
        const glideP = easeInOutCubic(p);
        renderDepth = lerp(anim.fromDepth, anim.toDepth, glideP);
        shipDepth = renderDepth;
        flameLen = 24 + 8 * Math.sin(p * Math.PI);
        flameColor = '#38BDF8';
        flameCore = '#E0F4FF';
        starSpeedMult = 5.4;
        streakFactor = 1.6 * Math.sin(p * Math.PI);
        streakColor = 'rgba(56, 189, 248, 0.72)';

        const pt = getTrackPoint(renderDepth);
        const ang = getTrackAngle(renderDepth);
        if (Math.random() < 0.18) {
          rings.push({
            x: pt.x,
            y: pt.y,
            rStart: 8,
            rEnd: 30,
            alpha: 0.6,
            lineWidth: 1.4,
            color: '#38BDF8',
            ellipseY: 0.9,
            angle: ang,
            life: 0.45,
            maxLife: 0.45
          });
        }

        // Corkscrew sinusoidal ion wakes
        const perpX = -Math.sin(ang);
        const perpY = Math.cos(ang);
        const rearX = pt.x - Math.cos(ang) * 13;
        const rearY = pt.y - Math.sin(ang) * 13;
        const wave = Math.sin(t * 26) * 7.5;
        contrails.push(
          { x: rearX + perpX * wave, y: rearY + perpY * wave, r: 1.8, alpha: 0.78, color: '#38BDF8', life: 0.52, maxLife: 0.52 },
          { x: rearX - perpX * wave, y: rearY - perpY * wave, r: 1.5, alpha: 0.65, color: '#E0F4FF', life: 0.52, maxLife: 0.52 }
        );
      } else if (anim.tier === 'deep_cut') {
        // PHASE-FOLD WARP: amethyst hexagonal portal ahead, ship stretches into violet ribbon, emerges at toDepth
        starSpeedMult = 6.2;
        streakFactor = 1.2 * Math.sin(p * Math.PI);
        streakColor = 'rgba(168, 130, 214, 0.65)';
        flameColor = '#A882D6';
        flameCore = '#F4ECFF';

        if (p < 0.34) {
          const preP = easeInQuad(p / 0.34);
          renderDepth = lerp(anim.fromDepth, anim.fromDepth + Math.min(80, anim.deltaDepth * 0.12), preP);
          shipDepth = renderDepth;
          shipScaleX = 1 + preP * 0.7;
          shipScaleY = 1 - preP * 0.25;
          flameLen = 20 + preP * 18;
        } else if (p < 0.62) {
          // Phase-blink inside the fold
          const foldP = (p - 0.34) / 0.28;
          renderDepth = lerp(anim.fromDepth + Math.min(80, anim.deltaDepth * 0.12), anim.toDepth, easeInOutCubic(foldP));
          shipDepth = renderDepth;
          shipAlpha = foldP < 0.5 ? 1 - foldP * 1.85 : (foldP - 0.5) * 1.85;
          shipScaleX = 2.4;
          shipScaleY = 0.45;
          flameLen = 30;
        } else {
          const exitP = (p - 0.62) / 0.38;
          renderDepth = anim.toDepth;
          shipDepth = anim.toDepth;
          shipAlpha = clamp(0.35 + exitP * 0.65, 0, 1);
          shipScaleX = lerp(1.5, 1, easeOutCubic(exitP));
          shipScaleY = lerp(0.75, 1, easeOutCubic(exitP));
          flameLen = lerp(24, 12, exitP);

          if (!anim.portalExitBurst) {
            anim.portalExitBurst = true;
            spawnPortalShards(anim.toDepth);
            rings.push({
              x: getTrackPoint(anim.toDepth).x,
              y: getTrackPoint(anim.toDepth).y,
              rStart: 8,
              rEnd: 46,
              alpha: 0.8,
              lineWidth: 1.6,
              color: '#A882D6',
              life: 0.6,
              maxLife: 0.6
            });
          }
        }
      } else if (anim.tier === 'krillion') {
        // SINGULARITY JUMP: 0..0.22s golden gravity implosion -> 0.22..1.65s eclipse shockwave, hyper-velocity streaks, accretion wake
        if (t <= 0.22) {
          if (!anim.implosionSeeded) {
            anim.implosionSeeded = true;
            spawnKrillionImplosion(anim.fromDepth);
          }
          const impP = clamp(t / 0.22, 0, 1);
          renderDepth = anim.fromDepth;
          shipDepth = anim.fromDepth;
          shipScaleX = lerp(1, 0.84, impP);
          shipScaleY = lerp(1, 0.84, impP);
          flameLen = lerp(10, 4, impP);
          starSpeedMult = 0.4;
        } else {
          const jumpP = clamp((t - 0.22) / (anim.duration - 0.22), 0, 1);
          const launchPt = getTrackPoint(anim.fromDepth);
          const destPt = getTrackPoint(anim.toDepth);

          if (!anim.eclipseFired) {
            anim.eclipseFired = true;
            implosionEmbers.length = 0;
            rings.push(
              {
                x: launchPt.x,
                y: launchPt.y,
                rStart: 6,
                rEnd: 92,
                alpha: 0.95,
                lineWidth: 2.6,
                color: '#F5B700',
                life: 0.85,
                maxLife: 0.85
              },
              {
                x: launchPt.x,
                y: launchPt.y,
                rStart: 4,
                rEnd: 58,
                alpha: 0.9,
                lineWidth: 1.6,
                color: '#FAFAFA',
                life: 0.6,
                maxLife: 0.6
              }
            );
            for (let k = 0; k < 22; k++) {
              starStreaks.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: -380 - Math.random() * 420,
                vy: (Math.random() - 0.5) * 20,
                len: 36 + Math.random() * 68,
                w: 0.9 + Math.random() * 1.4,
                alpha: 0.85,
                color: k % 3 === 0 ? '#FAFAFA' : '#F5B700',
                life: 0.65 + Math.random() * 0.45,
                maxLife: 1.1
              });
            }
          }

          renderDepth = lerp(anim.fromDepth, anim.toDepth, easeOutCubic(jumpP));
          shipDepth = renderDepth;
          shipScaleX = lerp(1.18, 1, jumpP);
          shipScaleY = lerp(0.92, 1, jumpP);
          flameLen = lerp(42, 14, jumpP);
          flameColor = '#F5B700';
          flameCore = '#FFF7D6';
          starSpeedMult = lerp(11.0, 1.4, jumpP);
          streakFactor = lerp(2.6, 0.2, jumpP);
          streakColor = 'rgba(245, 183, 0, 0.82)';

          // Blazing aviation-amber accretion-disk wake
          const pt = getTrackPoint(renderDepth);
          const ang = getTrackAngle(renderDepth);
          contrails.push({
            x: pt.x - Math.cos(ang) * 14,
            y: pt.y - Math.sin(ang) * 14,
            r: 2.8 * (1 - jumpP * 0.45),
            alpha: 0.85 * (1 - jumpP * 0.4),
            color: Math.random() > 0.35 ? '#F5B700' : '#FAFAFA',
            life: 0.58,
            maxLife: 0.58
          });

          if (jumpP > 0.72 && starbursts.length === 0) {
            spawnKrillionStarbursts(anim.toDepth);
            rings.push({
              x: destPt.x,
              y: destPt.y,
              rStart: 10,
              rEnd: 46,
              alpha: 0.75,
              lineWidth: 1.4,
              color: '#F5B700',
              life: 0.65,
              maxLife: 0.65
            });
          }
        }
      }

      if (p >= 1) {
        shipDepth = anim.toDepth;
        anim.phase = 'idle';
        if (!anim.nodeRecorded) {
          recordMilestone(anim.toDepth, anim.tier);
          anim.nodeRecorded = true;
        }
      }
    } else {
      // Idle gentle vertical hover
      hoverOffset = reducedMotion ? 0 : Math.sin(elapsed * 2.2) * 2.0;
    }

    // 1. Matte backdrop & horizon
    drawBackdrop();

    // 2. Parallax stars
    drawParallaxStars(dt, starSpeedMult, streakFactor, streakColor);

    // 3. Bottom scale ticks & orbital trajectory arc + persistent nodes
    drawScaleTicks();
    drawTrajectoryTrack();

    // 4. Special mid-flight choreography overlays (behind/around ship)
    if (anim.phase === 'flying') {
      const t = anim.elapsed;
      const p = clamp(t / anim.duration, 0, 1);

      if (anim.tier === 'too_clever') {
        const decoyTargetDepth = Math.min(MAX_TRACK_DEPTH, anim.fromDepth + 900);
        if (t < 0.55) {
          const gp = easeOutCubic(t / 0.55);
          const ghostDepth = lerp(anim.fromDepth, decoyTargetDepth, gp);
          const gpt = getTrackPoint(ghostDepth);
          const gang = getTrackAngle(ghostDepth);

          // Dotted decoy track ahead
          ctx.save();
          ctx.strokeStyle = 'rgba(217, 119, 66, 0.35)';
          ctx.setLineDash([3, 5]);
          ctx.lineWidth = 1;
          const spt = getTrackPoint(anim.fromDepth);
          ctx.beginPath();
          ctx.moveTo(spt.x, spt.y);
          ctx.lineTo(gpt.x, gpt.y);
          ctx.stroke();
          ctx.restore();

          drawSpacecraft(gpt.x, gpt.y, gang, {
            alpha: 0.65,
            flameLen: 22,
            flameColor: '#D97742',
            flameCore: '#FAFAFA',
            isGhost: true
          });
        } else if (t < 0.95) {
          // Crisp terracotta radar crosshairs & horizontal glitch scanlines at decoy intercept point
          const gpt = getTrackPoint(decoyTargetDepth);
          const lockAlpha = 1 - (t - 0.55) / 0.4;
          ctx.save();
          ctx.globalAlpha = clamp(lockAlpha, 0, 1);
          ctx.strokeStyle = '#D97742';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(gpt.x, gpt.y, 15, 0, Math.PI * 2);
          ctx.moveTo(gpt.x - 22, gpt.y);
          ctx.lineTo(gpt.x + 22, gpt.y);
          ctx.moveTo(gpt.x, gpt.y - 22);
          ctx.lineTo(gpt.x, gpt.y + 22);
          ctx.stroke();

          // Horizontal glitch scanlines
          for (let g = -2; g <= 2; g++) {
            const gy = gpt.y + g * 5;
            const gw = 18 + Math.abs(Math.sin(t * 60 + g)) * 22;
            ctx.fillStyle = 'rgba(217, 119, 66, 0.55)';
            ctx.fillRect(gpt.x - gw * 0.5, gy, gw, 1.5);
          }
          ctx.restore();
        }
      } else if (anim.tier === 'deep_cut') {
        const entryDepth = anim.fromDepth + Math.min(80, anim.deltaDepth * 0.12);
        const entryPt = getTrackPoint(entryDepth);
        const exitPt = getTrackPoint(anim.toDepth);

        if (p < 0.72) {
          const eAlpha = p < 0.18 ? p / 0.18 : p > 0.5 ? (0.72 - p) / 0.22 : 1;
          drawHexPortal(entryPt.x, entryPt.y, 20 * clamp(eAlpha, 0.2, 1), t * 2.4, eAlpha, '#A882D6');
        }
        if (p > 0.34 && p < 0.7) {
          // Violet phase-fold light ribbon connecting entry and exit
          const ribbonAlpha = Math.sin(((p - 0.34) / 0.36) * Math.PI);
          ctx.save();
          ctx.strokeStyle = hexToRgba('#A882D6', 0.75 * ribbonAlpha);
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(entryPt.x, entryPt.y);
          ctx.lineTo(exitPt.x, exitPt.y);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#FAFAFA', 0.85 * ribbonAlpha);
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
        }
        if (p > 0.36) {
          const xAlpha = p < 0.58 ? (p - 0.36) / 0.22 : (1 - p) / 0.42;
          drawHexPortal(exitPt.x, exitPt.y, 24 * clamp(xAlpha, 0.25, 1), -t * 2.8, xAlpha, '#A882D6');
        }
      } else if (anim.tier === 'krillion') {
        // Phase 1 inward golden implosion embers
        if (t <= 0.22 && implosionEmbers.length > 0) {
          const impP = clamp(t / 0.22, 0, 1);
          const launchPt = getTrackPoint(anim.fromDepth);
          ctx.save();
          for (let i = 0; i < implosionEmbers.length; i++) {
            const em = implosionEmbers[i];
            const rDist = lerp(em.startDist, 2, easeInQuad(impP));
            const ang = em.angle + impP * 2.6;
            const ex = launchPt.x + Math.cos(ang) * rDist;
            const ey = launchPt.y + Math.sin(ang) * rDist;
            ctx.fillStyle = em.color;
            ctx.beginPath();
            ctx.arc(ex, ey, em.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = 'rgba(245, 183, 0, 0.7)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(launchPt.x, launchPt.y, lerp(34, 6, impP), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (t > 0.22) {
          // Concentric rotating astrolabe rings at destination
          const jumpP = clamp((t - 0.22) / (anim.duration - 0.22), 0, 1);
          const destPt = getTrackPoint(anim.toDepth);
          const ringAlpha = Math.sin(jumpP * Math.PI) * 0.72;
          ctx.save();
          ctx.translate(destPt.x, destPt.y);
          ctx.rotate(t * 1.4);
          ctx.strokeStyle = hexToRgba('#F5B700', ringAlpha);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.rotate(-t * 2.6);
          ctx.strokeStyle = hexToRgba('#FAFAFA', ringAlpha * 0.7);
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 5. Particles & wakes
    updateAndDrawParticles(dt);

    // 6. Reduced-motion static tier highlight halo
    if (reducedMotion && staticHighlight) {
      const hp = getTrackPoint(staticHighlight.depth);
      const hColor = TIER_COLORS[staticHighlight.tier] || TIER_COLORS.rare;
      ctx.save();
      const hGrad = ctx.createRadialGradient(hp.x, hp.y, 4, hp.x, hp.y, 26);
      hGrad.addColorStop(0, hexToRgba(hColor, 0.42));
      hGrad.addColorStop(1, hexToRgba(hColor, 0));
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(hColor, 0.75);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Handcrafted Vector Spacecraft
    const shipPt = getTrackPoint(renderDepth);
    const shipAng = getTrackAngle(renderDepth) + pitchOffset;
    drawSpacecraft(
      shipPt.x + jitterX,
      shipPt.y + hoverOffset + jitterY,
      shipAng,
      {
        alpha: shipAlpha,
        scaleX: shipScaleX,
        scaleY: shipScaleY,
        flameLen: flameLen,
        flameColor: flameColor,
        flameCore: flameCore
      }
    );
  }

  function frame(timestamp) {
    if (isPaused || !ctx) {
      rafId = null;
      return;
    }
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    if (!reducedMotion) {
      elapsed += dt;
    }

    renderFrame(dt);
    rafId = global.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (isPaused || rafId || !ctx) return;
    lastTime = 0;
    rafId = global.requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init(canvasEl) {
    canvas = canvasEl || global.document.getElementById('flight-stage-canvas');
    if (!canvas || !canvas.getContext) return;
    ctx = canvas.getContext('2d', { alpha: false });

    const motionQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (motionQuery && motionQuery.matches) {
      reducedMotion = true;
    }

    if (stars.length === 0) {
      seedStars();
    }
    resize();

    if (!resizeBound) {
      resizeBound = true;
      global.addEventListener('resize', resize, { passive: true });
    }

    if (!isPaused) {
      startLoop();
    } else {
      renderFrame(0);
    }
  }

  function resetMission() {
    milestones = [];
    shipDepth = 0;
    staticHighlight = null;
    anim.phase = 'idle';
    anim.tier = 'miss';
    anim.fromDepth = 0;
    anim.toDepth = 0;
    anim.deltaDepth = 0;
    anim.elapsed = 0;
    anim.nodeRecorded = false;
    clearTransientEffects();
    resize();
    if (ctx) {
      renderFrame(0);
    }
  }

  function flyTo(opts) {
    const o = opts || {};
    const fromD = o.fromDepth !== undefined ? Math.max(0, Number(o.fromDepth) || 0) : shipDepth;
    const toD = o.toDepth !== undefined
      ? Math.max(0, Number(o.toDepth) || 0)
      : Math.max(0, fromD + (Number(o.deltaDepth) || 0));
    const deltaD = o.deltaDepth !== undefined ? Number(o.deltaDepth) || 0 : toD - fromD;
    const normTier = normalizeTier(o.tier);

    // If a previous flight was still finishing, record its node first so no milestone is lost
    if (anim.phase === 'flying' && !anim.nodeRecorded) {
      recordMilestone(anim.toDepth, anim.tier);
      anim.nodeRecorded = true;
    }

    if (reducedMotion) {
      shipDepth = toD;
      anim.phase = 'idle';
      staticHighlight = { tier: normTier, depth: toD };
      recordMilestone(toD, normTier);
      if (ctx) {
        renderFrame(0);
      }
      return;
    }

    staticHighlight = null;
    anim.phase = 'flying';
    anim.tier = normTier;
    anim.fromDepth = fromD;
    anim.toDepth = toD;
    anim.deltaDepth = deltaD;
    anim.elapsed = 0;
    anim.duration = TIER_DURATIONS[normTier] || 1.1;
    anim.decoyShattered = false;
    anim.machRing1Fired = false;
    anim.machRing2Fired = false;
    anim.eclipseFired = false;
    anim.implosionSeeded = false;
    anim.portalExitBurst = false;
    anim.nodeRecorded = false;
  }

  function pulseTyping() {
    if (!ctx || reducedMotion) return;
    spawnTypingSparks();
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
    if (reducedMotion && anim.phase === 'flying') {
      shipDepth = anim.toDepth;
      anim.phase = 'idle';
      if (!anim.nodeRecorded) {
        recordMilestone(anim.toDepth, anim.tier);
        anim.nodeRecorded = true;
      }
      staticHighlight = { tier: anim.tier, depth: anim.toDepth };
      clearTransientEffects();
    }
    if (ctx) {
      renderFrame(0);
    }
  }

  function pause() {
    isPaused = true;
    stopLoop();
  }

  function resume() {
    isPaused = false;
    resize();
    startLoop();
  }

  global.ApogeeFlight = {
    init: init,
    resetMission: resetMission,
    flyTo: flyTo,
    pulseTyping: pulseTyping,
    setReducedMotion: setReducedMotion,
    pause: pause,
    resume: resume
  };
})(window);
