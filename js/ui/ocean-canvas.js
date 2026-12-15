/**
 * APOGEE — 60fps HTML5 2D Flight Board Noir Star-Chart & Astrolabe Backdrop Engine
 * Smoothly interpolates altitude across 5 celestial zones over a matte anodized
 * graphite backdrop (#111214 to #161719) with hairline astrolabe coordinate arcs,
 * degree tick marks, pinpoint magnitude stars, understated constellations, drifting
 * comets, and an aviation-amber astrolabe eclipse halo at The Apogee (6000+ LY).
 */
(function (global) {
  'use strict';

  const ZONES = [
    {
      id: 'launchpad',
      name: 'Launch Pad',
      minDepth: 0,
      maxDepth: 1000,
      top: [17, 18, 20],
      bottom: [22, 23, 25],
      color: '#D97742'
    },
    {
      id: 'low-orbit',
      name: 'Low Orbit',
      minDepth: 1000,
      maxDepth: 2500,
      top: [17, 18, 20],
      bottom: [21, 23, 26],
      color: '#38BDF8'
    },
    {
      id: 'nebula',
      name: 'Nebula Drift',
      minDepth: 2500,
      maxDepth: 4000,
      top: [17, 18, 20],
      bottom: [21, 22, 25],
      color: '#A882D6'
    },
    {
      id: 'deep-void',
      name: 'Deep Void',
      minDepth: 4000,
      maxDepth: 6000,
      top: [16, 17, 19],
      bottom: [20, 21, 24],
      color: '#E6482E'
    },
    {
      id: 'apogee',
      name: 'The Apogee',
      minDepth: 6000,
      maxDepth: 11000,
      top: [16, 17, 19],
      bottom: [22, 22, 24],
      color: '#F5B700'
    }
  ];

  const TIER_COLORS = {
    miss: '#6E7482',
    plankton: '#A6ABB6',
    'too-clever': '#D97742',
    too_clever: '#D97742',
    schooler: '#E6482E',
    rare: '#38BDF8',
    'deep-cut': '#A882D6',
    deep_cut: '#A882D6',
    krillion: '#F5B700'
  };

  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;

  let currentDepth = 0;
  let targetDepth = 0;
  let reducedMotion = false;
  let equippedBuddy = null;

  // Star-chart & observatory particle pools
  const stars = [];
  const ignitionEmbers = [];
  const satellites = [];
  const debris = [];
  const nebulaClouds = [];
  const constellations = [];
  const cosmicDust = [];
  const comets = [];
  const pulsars = [];
  const warpStreaks = [];
  const apogeeStardust = [];
  const burstParticles = [];
  const shockwaves = [];

  const warpState = {
    active: false,
    tier: 'rare',
    t: 0,
    duration: 1.0,
    starSpeedMult: 1,
    implode: 0,
    scanline: 0,
    portal: 0,
    eclipse: 0
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function rgbCss(rgb, alpha) {
    if (alpha === undefined) {
      return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';
    }
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha + ')';
  }

  function getZoneForDepth(depth) {
    const d = Math.max(0, Number(depth) || 0);
    for (let i = 0; i < ZONES.length; i++) {
      if (d < ZONES[i].maxDepth || i === ZONES.length - 1) {
        return {
          id: ZONES[i].id,
          name: ZONES[i].name,
          minDepth: ZONES[i].minDepth,
          maxDepth: ZONES[i].maxDepth,
          color: ZONES[i].color
        };
      }
    }
    return ZONES[0];
  }

  function getPaletteForDepth(depth) {
    const d = clamp(depth, 0, 7500);
    const anchors = [0, 1200, 2750, 4500, 6500];

    for (let i = 0; i < anchors.length - 1; i++) {
      if (d <= anchors[i + 1]) {
        const span = anchors[i + 1] - anchors[i];
        const t = clamp((d - anchors[i]) / span, 0, 1);
        return {
          top: lerpRgb(ZONES[i].top, ZONES[i + 1].top, t),
          bottom: lerpRgb(ZONES[i].bottom, ZONES[i + 1].bottom, t)
        };
      }
    }
    const last = ZONES[ZONES.length - 1];
    return { top: last.top, bottom: last.bottom };
  }

  function seedPools() {
    stars.length = 0;
    ignitionEmbers.length = 0;
    satellites.length = 0;
    debris.length = 0;
    nebulaClouds.length = 0;
    constellations.length = 0;
    cosmicDust.length = 0;
    comets.length = 0;
    pulsars.length = 0;
    warpStreaks.length = 0;
    apogeeStardust.length = 0;

    // Crisp pinpoint stars with subtle titanium & amber magnitude variation
    const starTints = ['250, 250, 250', '245, 183, 0', '56, 189, 248', '166, 171, 182'];
    for (let i = 0; i < 180; i++) {
      const magRoll = Math.random();
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: magRoll > 0.92 ? 1.55 : magRoll > 0.65 ? 1.0 : 0.6,
        twinkleSpeed: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        drift: 0.0012 + Math.random() * 0.0045,
        tint: starTints[i % starTints.length],
        bright: i % 16 === 0
      });
    }

    // Launch Pad restrained warm ochre embers (0 - 1000 LY)
    for (let i = 0; i < 36; i++) {
      ignitionEmbers.push({
        x: 0.1 + Math.random() * 0.8,
        y: 0.35 + Math.random() * 0.7,
        r: 0.8 + Math.random() * 1.5,
        vy: 0.024 + Math.random() * 0.045,
        wobble: 1.0 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        isGold: i % 2 === 0
      });
    }

    // Low Orbit precision spacecraft silhouettes
    for (let i = 0; i < 3; i++) {
      satellites.push({
        x: Math.random(),
        y: 0.18 + i * 0.22 + Math.random() * 0.05,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 0.009 + Math.random() * 0.008,
        scale: 0.78 + Math.random() * 0.3,
        tilt: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Low Orbit micro-particles
    for (let i = 0; i < 12; i++) {
      debris.push({
        x: Math.random(),
        y: 0.12 + Math.random() * 0.74,
        r: 1.1 + Math.random() * 1.8,
        vx: (i % 2 === 0 ? 1 : -1) * (0.004 + Math.random() * 0.007),
        vy: (Math.random() - 0.5) * 0.003,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.9
      });
    }

    // Restrained mineral dust washes for Nebula Drift (2500 - 4000 LY)
    const cloudDefs = [
      { x: 0.26, y: 0.32, rx: 0.34, color: '168, 130, 214' },
      { x: 0.74, y: 0.28, rx: 0.38, color: '56, 189, 248' },
      { x: 0.54, y: 0.68, rx: 0.4, color: '245, 183, 0' }
    ];
    for (let i = 0; i < cloudDefs.length; i++) {
      nebulaClouds.push({
        x: cloudDefs[i].x,
        y: cloudDefs[i].y,
        rx: cloudDefs[i].rx,
        color: cloudDefs[i].color,
        phase: i * 1.5
      });
    }

    // Understated astronomical constellation segments
    constellations.push(
      [
        [0.14, 0.22], [0.22, 0.17], [0.31, 0.24], [0.26, 0.35], [0.16, 0.33]
      ],
      [
        [0.68, 0.18], [0.76, 0.14], [0.84, 0.22], [0.79, 0.33], [0.9, 0.37]
      ],
      [
        [0.38, 0.64], [0.48, 0.58], [0.57, 0.67], [0.51, 0.77]
      ]
    );

    // Fine titanium & mineral dust motes
    for (let i = 0; i < 48; i++) {
      const palette = i % 3 === 0 ? '245, 183, 0' : i % 2 === 0 ? '168, 130, 214' : '250, 250, 250';
      cosmicDust.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.005,
        vy: 0.004 + Math.random() * 0.009,
        phase: Math.random() * Math.PI * 2,
        color: palette
      });
    }

    // Deep Void delicate drifting comets & pulsars (4000 - 6000 LY)
    for (let i = 0; i < 4; i++) {
      comets.push({
        x: Math.random(),
        y: Math.random() * 0.7,
        speed: 0.14 + Math.random() * 0.16,
        len: 64 + Math.random() * 82,
        delay: Math.random() * 5,
        cooldown: 3.0 + Math.random() * 4.5,
        timer: Math.random() * 4,
        active: false,
        progress: 0
      });
    }

    pulsars.push(
      { x: 0.22, y: 0.28, color: '56, 189, 248', phase: 0.4, rate: 1.5 },
      { x: 0.79, y: 0.42, color: '245, 183, 0', phase: 2.2, rate: 1.2 },
      { x: 0.46, y: 0.78, color: '230, 72, 46', phase: 4.1, rate: 1.8 }
    );

    // The Apogee restrained light-speed star streaks & gold dust (6000+ LY)
    for (let i = 0; i < 48; i++) {
      warpStreaks.push({
        x: Math.random(),
        y: Math.random(),
        len: 16 + Math.random() * 46,
        speed: 0.28 + Math.random() * 0.52,
        width: 0.65 + Math.random() * 1.0,
        isGold: i % 3 === 0
      });
    }

    for (let i = 0; i < 40; i++) {
      apogeeStardust.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.5,
        vy: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function drawBackground(depth) {
    const palette = getPaletteForDepth(depth);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, rgbCss(palette.top));
    grad.addColorStop(1, rgbCss(palette.bottom));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle observatory edge vignette
    const vig = ctx.createRadialGradient(
      width * 0.54,
      height * 0.44,
      Math.min(width, height) * 0.25,
      width * 0.54,
      height * 0.5,
      Math.max(width, height) * 0.92
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(11, 12, 14, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  /**
   * Fine hairline 1px celestial coordinate arcs, orbital ellipses, and delicate
   * degree tick marks rotating imperceptibly slowly across the observatory sky.
   */
  function drawAstrolabeChart(depth) {
    ctx.save();
    const cx = width * 0.56;
    const cy = height * 0.46;
    const baseR = Math.min(width, height) * 0.42;
    const slowRot = reducedMotion ? 0 : elapsed * 0.012;
    const counterRot = reducedMotion ? 0 : -elapsed * 0.008;

    // Outer calibrated meridian ring + subtle degree tick marks
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(slowRot);

    ctx.strokeStyle = 'rgba(250, 250, 250, 0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 183, 0, 0.045)';
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // 72 fine degree ticks (every 5 degrees)
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI * 2) / 72;
      const isMajor = i % 6 === 0;
      const rIn = baseR - (isMajor ? 9 : 4);
      const rOut = baseR;
      ctx.strokeStyle = isMajor ? 'rgba(245, 183, 0, 0.09)' : 'rgba(250, 250, 250, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.restore();

    // Counter-rotating ecliptic orbital ellipses
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32 + counterRot);
    ctx.strokeStyle = 'rgba(250, 250, 250, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.24, baseR * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(0.64);
    ctx.strokeStyle = 'rgba(245, 183, 0, 0.032)';
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.05, baseR * 0.29, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Subtle zenith/nadir hairline axis
    const axisAlpha = clamp(0.025 + (depth / 6000) * 0.02, 0.025, 0.045);
    ctx.strokeStyle = 'rgba(250, 250, 250, ' + axisAlpha.toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - baseR * 1.1, cy);
    ctx.lineTo(cx + baseR * 1.1, cy);
    ctx.moveTo(cx, cy - baseR * 1.1);
    ctx.lineTo(cx, cy + baseR * 1.1);
    ctx.stroke();

    ctx.restore();
  }

  function drawLaunchPadZone(depth, dt) {
    const strength = clamp(1 - depth / 1250, 0, 1);
    if (strength <= 0.01) return;

    ctx.save();
    // Restrained aviation-amber horizon trace over matte graphite
    const horizonGrad = ctx.createRadialGradient(
      width * 0.54,
      height * 1.05,
      20,
      width * 0.54,
      height * 1.0,
      Math.max(width, height) * 0.65
    );
    horizonGrad.addColorStop(0, 'rgba(245, 183, 0, ' + (0.06 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(0.4, 'rgba(217, 119, 66, ' + (0.035 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(0.75, 'rgba(22, 23, 25, ' + (0.03 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(1, 'rgba(17, 18, 20, 0)');
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, 0, width, height);

    // Delicate radar range-finder arcs from pad center
    const cx = width * 0.54;
    const cy = height * 0.97;
    const maxR = Math.max(width, height) * 0.62;
    for (let i = 0; i < 3; i++) {
      const cycle = reducedMotion ? (i * 0.33 + 0.25) : ((elapsed * 0.12 + i * 0.33) % 1);
      const r = 64 + cycle * maxR;
      const alpha = (1 - cycle) * 0.075 * strength;
      ctx.strokeStyle = 'rgba(245, 183, 0, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 0);
      ctx.stroke();
    }

    // Restrained drifting ignition embers
    for (let i = 0; i < ignitionEmbers.length; i++) {
      const e = ignitionEmbers[i];
      if (!reducedMotion) {
        e.y -= e.vy * dt;
        if (e.y < -0.05) {
          e.y = 1.04;
          e.x = 0.1 + Math.random() * 0.8;
        }
      }
      const ex = e.x * width + (reducedMotion ? 0 : Math.sin(elapsed * e.wobble + e.phase) * 10);
      const ey = e.y * height;
      const fade = clamp(e.y, 0.05, 1) * strength;
      ctx.fillStyle = e.isGold
        ? 'rgba(245, 183, 0, ' + (0.42 * fade).toFixed(3) + ')'
        : 'rgba(217, 119, 66, ' + (0.36 * fade).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStarfield(depth, dt) {
    const starVis = clamp(0.38 + (depth / 1100) * 0.62, 0.38, 1);
    const speedMult = warpState.active && !reducedMotion ? warpState.starSpeedMult : 1;
    const cx = width * 0.56;
    const cy = height * 0.46;

    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reducedMotion) {
        if (warpState.active && warpState.implode > 0) {
          const dx = 0.56 - s.x;
          const dy = 0.46 - s.y;
          s.x += dx * warpState.implode * 0.65 * dt;
          s.y += dy * warpState.implode * 0.65 * dt;
        } else {
          s.y += s.drift * speedMult * dt;
        }
        if (s.y > 1.02) {
          s.y = -0.02;
          s.x = Math.random();
        }
      }
      const sx = s.x * width;
      const sy = s.y * height;
      const twinkle = reducedMotion ? 0.8 : 0.55 + 0.45 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
      const alpha = (0.28 + 0.66 * twinkle) * starVis;

      if (warpState.active && !reducedMotion && speedMult > 1.5) {
        const vx = sx - cx;
        const vy = sy - cy;
        const dist = Math.hypot(vx, vy) || 1;
        const stretchFactor = clamp((speedMult - 1.5) / 7.5, 0.1, 1);
        const len = (8 + s.r * 24) * stretchFactor * (0.45 + dist / Math.max(width, height));

        let dirX = 1;
        let dirY = 0;
        if (warpState.tier === 'rare') {
          // Smooth horizontal-radial slipstream needles
          dirX = lerp(1, vx / dist, 0.45);
          dirY = lerp(0, vy / dist, 0.45);
        } else {
          // Radial warp streaks
          dirX = vx / dist;
          dirY = vy / dist;
        }

        const x2 = sx - dirX * len;
        const y2 = sy - dirY * len;
        let streakRgb = s.tint;
        if (warpState.tier === 'rare') streakRgb = i % 2 === 0 ? '56, 189, 248' : '250, 250, 250';
        else if (warpState.tier === 'deep_cut') streakRgb = i % 2 === 0 ? '168, 130, 214' : '250, 250, 250';
        else if (warpState.tier === 'krillion') streakRgb = i % 3 === 0 ? '250, 250, 250' : '245, 183, 0';

        const grad = ctx.createLinearGradient(sx, sy, x2, y2);
        grad.addColorStop(0, 'rgba(' + streakRgb + ', ' + clamp(alpha * 1.15, 0, 1).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + streakRgb + ', 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.r * (warpState.tier === 'krillion' ? 1.45 : 1.15);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        continue;
      }

      ctx.fillStyle = 'rgba(' + s.tint + ', ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp 1px astronomical crosshair flare on first-magnitude stars
      if (s.bright && starVis > 0.5) {
        const len = s.r * 3.2 * twinkle;
        ctx.strokeStyle = 'rgba(250, 250, 250, ' + (alpha * 0.34).toFixed(3) + ')';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(sx - len, sy);
        ctx.lineTo(sx + len, sy);
        ctx.moveTo(sx, sy - len);
        ctx.lineTo(sx, sy + len);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawLowOrbitZone(depth, dt) {
    const inFade = clamp((depth - 550) / 550, 0, 1);
    const outFade = clamp((3100 - depth) / 700, 0, 1);
    const strength = Math.min(inFade, outFade);
    if (strength <= 0.01) return;

    ctx.save();
    // Subtle planetary atmosphere limb along bottom-right edge
    const planetR = Math.max(width, height) * 0.92;
    const px = width * 0.62;
    const py = height + planetR * 0.78;

    const limbGlow = ctx.createRadialGradient(px, py, planetR * 0.95, px, py, planetR * 1.06);
    limbGlow.addColorStop(0, 'rgba(17, 18, 20, 0)');
    limbGlow.addColorStop(0.55, 'rgba(56, 189, 248, ' + (0.09 * strength).toFixed(3) + ')');
    limbGlow.addColorStop(0.78, 'rgba(245, 183, 0, ' + (0.045 * strength).toFixed(3) + ')');
    limbGlow.addColorStop(1, 'rgba(17, 18, 20, 0)');
    ctx.fillStyle = limbGlow;
    ctx.beginPath();
    ctx.arc(px, py, planetR * 1.06, 0, Math.PI * 2);
    ctx.fill();

    // Dashed orbital telemetry trajectory arc
    ctx.strokeStyle = 'rgba(250, 250, 250, ' + (0.075 * strength).toFixed(3) + ')';
    ctx.setLineDash([5, 9]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, planetR * 1.12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.setLineDash([]);

    // Precision satellite silhouettes
    for (let i = 0; i < satellites.length; i++) {
      const sat = satellites[i];
      if (!reducedMotion) {
        sat.x += sat.dir * sat.speed * dt;
        if (sat.x > 1.12) sat.x = -0.12;
        if (sat.x < -0.12) sat.x = 1.12;
      }
      const sx = sat.x * width;
      const sy = sat.y * height + (reducedMotion ? 0 : Math.sin(elapsed * 0.8 + sat.phase) * 5);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sat.tilt);
      ctx.scale(sat.dir * sat.scale, sat.scale);

      ctx.fillStyle = 'rgba(56, 189, 248, ' + (0.16 * strength).toFixed(3) + ')';
      ctx.strokeStyle = 'rgba(250, 250, 250, ' + (0.28 * strength).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.fillRect(-19, -3.5, 12, 7);
      ctx.strokeRect(-19, -3.5, 12, 7);
      ctx.fillRect(7, -3.5, 12, 7);
      ctx.strokeRect(7, -3.5, 12, 7);

      ctx.fillStyle = 'rgba(17, 18, 20, ' + (0.9 * strength).toFixed(3) + ')';
      ctx.fillRect(-4.5, -5.5, 9, 11);
      ctx.strokeRect(-4.5, -5.5, 9, 11);

      const blink = reducedMotion ? 0.65 : (Math.sin(elapsed * 4.0 + sat.phase) > 0.45 ? 1 : 0.18);
      ctx.fillStyle = 'rgba(230, 72, 46, ' + (blink * strength).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(0, -8.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Micro-debris
    for (let i = 0; i < debris.length; i++) {
      const d = debris[i];
      if (!reducedMotion) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.rot += d.spin * dt;
        if (d.x > 1.06) d.x = -0.06;
        if (d.x < -0.06) d.x = 1.06;
        if (d.y > 0.95) d.y = 0.08;
        if (d.y < 0.05) d.y = 0.92;
      }
      ctx.save();
      ctx.translate(d.x * width, d.y * height);
      ctx.rotate(d.rot);
      ctx.fillStyle = 'rgba(166, 171, 182, ' + (0.28 * strength).toFixed(3) + ')';
      ctx.fillRect(-d.r, -d.r * 0.65, d.r * 2, d.r * 1.3);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawNebulaZone(depth, dt) {
    const inFade = clamp((depth - 2050) / 650, 0, 1);
    const outFade = clamp((4600 - depth) / 700, 0, 1);
    const strength = Math.min(inFade, outFade);
    if (strength <= 0.01) return;

    ctx.save();
    // Subtle mineral dust washes (never garish purple-neon)
    for (let i = 0; i < nebulaClouds.length; i++) {
      const c = nebulaClouds[i];
      const ox = reducedMotion ? 0 : Math.sin(elapsed * 0.14 + c.phase) * 22;
      const oy = reducedMotion ? 0 : Math.cos(elapsed * 0.12 + c.phase) * 14;
      const cx = c.x * width + ox;
      const cy = c.y * height + oy;
      const rad = Math.max(width, height) * c.rx;

      const grad = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      grad.addColorStop(0, 'rgba(' + c.color + ', ' + (0.045 * strength).toFixed(3) + ')');
      grad.addColorStop(0.55, 'rgba(' + c.color + ', ' + (0.016 * strength).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + c.color + ', 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Understated astronomical constellation segments
    ctx.strokeStyle = 'rgba(250, 250, 250, ' + (0.14 * strength).toFixed(3) + ')';
    ctx.lineWidth = 1;
    for (let i = 0; i < constellations.length; i++) {
      const pts = constellations[i];
      ctx.beginPath();
      for (let j = 0; j < pts.length; j++) {
        const px = pts[j][0] * width;
        const py = pts[j][1] * height;
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Anchor nodes
      ctx.fillStyle = 'rgba(245, 183, 0, ' + (0.58 * strength).toFixed(3) + ')';
      for (let j = 0; j < pts.length; j++) {
        ctx.beginPath();
        ctx.arc(pts[j][0] * width, pts[j][1] * height, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Quiet mineral dust motes
    for (let i = 0; i < cosmicDust.length; i++) {
      const d = cosmicDust[i];
      if (!reducedMotion) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > 1.03) d.y = -0.03;
        if (d.x > 1.03) d.x = -0.03;
        if (d.x < -0.03) d.x = 1.03;
      }
      const twinkle = reducedMotion ? 0.7 : 0.45 + 0.55 * Math.sin(elapsed * 1.8 + d.phase);
      ctx.fillStyle = 'rgba(' + d.color + ', ' + ((0.18 + 0.36 * twinkle) * strength).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDeepVoidZone(depth, dt) {
    const inFade = clamp((depth - 3600) / 650, 0, 1);
    const outFade = clamp((6600 - depth) / 800, 0, 1);
    const strength = Math.min(inFade, outFade);
    if (strength <= 0.01) return;

    ctx.save();
    // Delicate pulsars
    for (let i = 0; i < pulsars.length; i++) {
      const p = pulsars[i];
      const px = p.x * width;
      const py = p.y * height;
      const pulse = reducedMotion ? 0.65 : 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * p.rate + p.phase), 2);
      const rad = 18 + pulse * 28;

      const glow = ctx.createRadialGradient(px, py, 1, px, py, rad);
      glow.addColorStop(0, 'rgba(250, 250, 250, ' + (0.72 * strength).toFixed(3) + ')');
      glow.addColorStop(0.28, 'rgba(' + p.color + ', ' + (0.28 * pulse * strength).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(' + p.color + ', 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      const beamLen = 22 + pulse * 34;
      ctx.strokeStyle = 'rgba(' + p.color + ', ' + (0.24 * pulse * strength).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - beamLen, py);
      ctx.lineTo(px + beamLen, py);
      ctx.moveTo(px, py - beamLen * 0.55);
      ctx.lineTo(px, py + beamLen * 0.55);
      ctx.stroke();
    }

    // Delicate drifting comets
    if (!reducedMotion) {
      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        if (!c.active) {
          c.timer -= dt;
          if (c.timer <= 0) {
            c.active = true;
            c.progress = 0;
            c.x = 0.12 + Math.random() * 0.82;
            c.y = 0.05 + Math.random() * 0.45;
          }
          continue;
        }
        c.progress += c.speed * dt * 2.0;
        if (c.progress >= 1) {
          c.active = false;
          c.timer = c.cooldown;
          continue;
        }
        const headX = (c.x - c.progress * 0.36) * width;
        const headY = (c.y + c.progress * 0.24) * height;
        const tailX = headX + c.len;
        const tailY = headY - c.len * 0.66;
        const alpha = Math.sin(c.progress * Math.PI) * strength;

        const tailGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
        tailGrad.addColorStop(0, 'rgba(250, 250, 250, ' + (0.85 * alpha).toFixed(3) + ')');
        tailGrad.addColorStop(0.42, 'rgba(245, 183, 0, ' + (0.36 * alpha).toFixed(3) + ')');
        tailGrad.addColorStop(1, 'rgba(245, 183, 0, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(headX, headY);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawApogeeZone(depth, dt) {
    const strength = clamp((depth - 5300) / 1100, 0, 1);
    if (strength <= 0.01) return;

    ctx.save();
    // Aviation-amber astrolabe eclipse halo over matte graphite
    const cx = width * 0.56;
    const cy = height * 0.46;
    const baseR = Math.min(width, height) * 0.32;
    const pulse = reducedMotion ? 1 : 0.97 + 0.03 * Math.sin(elapsed * 1.4);

    const halo = ctx.createRadialGradient(cx, cy, baseR * 0.16, cx, cy, baseR * 1.65 * pulse);
    halo.addColorStop(0, 'rgba(17, 18, 20, ' + (0.94 * strength).toFixed(3) + ')');
    halo.addColorStop(0.28, 'rgba(245, 183, 0, ' + (0.2 * strength).toFixed(3) + ')');
    halo.addColorStop(0.52, 'rgba(217, 119, 66, ' + (0.09 * strength).toFixed(3) + ')');
    halo.addColorStop(0.78, 'rgba(56, 189, 248, ' + (0.04 * strength).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(17, 18, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.65 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Precision astrolabe eclipse rings & degree bezel ticks
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32 + (reducedMotion ? 0 : elapsed * 0.025));

    ctx.strokeStyle = 'rgba(245, 183, 0, ' + (0.44 * strength).toFixed(3) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.15, baseR * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 250, 250, ' + (0.22 * strength).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.34, baseR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Calibrated bezel ticks around inner eclipse ring
    ctx.rotate(-elapsed * 0.035);
    ctx.strokeStyle = 'rgba(245, 183, 0, ' + (0.34 * strength).toFixed(3) + ')';
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36;
      const r0 = baseR * 0.56;
      const r1 = r0 + (i % 3 === 0 ? 8 : 4);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();

    // Restrained star streaks
    for (let i = 0; i < warpStreaks.length; i++) {
      const ws = warpStreaks[i];
      if (!reducedMotion) {
        ws.y += ws.speed * dt;
        if (ws.y > 1.15) {
          ws.y = -0.15;
          ws.x = Math.random();
        }
      }
      const wx = ws.x * width;
      const wy = ws.y * height;
      const streakGrad = ctx.createLinearGradient(wx, wy - ws.len, wx, wy);
      const col = ws.isGold ? '245, 183, 0' : '250, 250, 250';
      streakGrad.addColorStop(0, 'rgba(' + col + ', 0)');
      streakGrad.addColorStop(1, 'rgba(' + col + ', ' + (0.34 * strength).toFixed(3) + ')');

      ctx.strokeStyle = streakGrad;
      ctx.lineWidth = ws.width;
      ctx.beginPath();
      ctx.moveTo(wx, wy - ws.len);
      ctx.lineTo(wx, wy);
      ctx.stroke();
    }

    // Shimmering aviation-amber stardust
    for (let i = 0; i < apogeeStardust.length; i++) {
      const sd = apogeeStardust[i];
      if (!reducedMotion) {
        sd.y += sd.vy * dt;
        if (sd.y > 1.03) sd.y = -0.03;
      }
      const twinkle = reducedMotion ? 0.75 : 0.4 + 0.6 * Math.sin(elapsed * 2.6 + sd.phase);
      ctx.fillStyle = 'rgba(245, 183, 0, ' + (0.5 * twinkle * strength).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sd.x * width, sd.y * height, sd.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBursts(dt) {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - sw.life / sw.maxLife;
      const radius = 20 + progress * sw.maxRadius;
      ctx.save();
      ctx.globalAlpha = (1 - progress) * 0.48;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 1.8 * (1 - progress) + 0.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.955;
      p.vy *= 0.955;
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.isStar) {
        const s = p.size * (0.85 + alpha * 0.7);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s * 2);
        ctx.lineTo(p.x + s * 0.45, p.y - s * 0.45);
        ctx.lineTo(p.x + s * 2, p.y);
        ctx.lineTo(p.x + s * 0.45, p.y + s * 0.45);
        ctx.lineTo(p.x, p.y + s * 2);
        ctx.lineTo(p.x - s * 0.45, p.y + s * 0.45);
        ctx.lineTo(p.x - s * 2, p.y);
        ctx.lineTo(p.x - s * 0.45, p.y - s * 0.45);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function updateWarpState(dt) {
    if (!warpState.active) return;
    warpState.t += dt;
    const t = warpState.t;
    const dur = warpState.duration;
    if (t >= dur) {
      warpState.active = false;
      warpState.starSpeedMult = 1;
      warpState.implode = 0;
      warpState.scanline = 0;
      warpState.portal = 0;
      warpState.eclipse = 0;
      return;
    }

    const p = clamp(t / dur, 0, 1);
    const decay = 1 - p;
    warpState.implode = 0;
    warpState.scanline = 0;
    warpState.portal = 0;
    warpState.eclipse = 0;
    warpState.starSpeedMult = 1;

    if (warpState.tier === 'miss') {
      warpState.starSpeedMult = lerp(0.35, 1, p);
    } else if (warpState.tier === 'plankton') {
      warpState.starSpeedMult = lerp(1.35, 1, p);
    } else if (warpState.tier === 'too_clever') {
      warpState.scanline = p;
      warpState.starSpeedMult = lerp(1.6, 1, p);
    } else if (warpState.tier === 'schooler') {
      warpState.starSpeedMult = 1 + 1.2 * Math.sin(p * Math.PI);
    } else if (warpState.tier === 'rare') {
      warpState.starSpeedMult = 1 + 3.0 * Math.pow(decay, 0.75);
    } else if (warpState.tier === 'deep_cut') {
      warpState.portal = p;
      warpState.starSpeedMult = 1 + 4.5 * Math.pow(decay, 0.7);
    } else if (warpState.tier === 'krillion') {
      if (t <= 0.2) {
        warpState.implode = clamp(t / 0.2, 0, 1);
        warpState.starSpeedMult = 0.25;
      } else {
        const jp = clamp((t - 0.2) / (dur - 0.2), 0, 1);
        warpState.eclipse = jp;
        warpState.starSpeedMult = 1 + 8.0 * Math.pow(1 - jp, 1.15);
      }
    }
  }

  function drawWarpEffects() {
    if (!warpState.active || reducedMotion) return;
    const t = warpState.t;
    const p = clamp(t / warpState.duration, 0, 1);
    const cx = width * 0.56;
    const cy = height * 0.46;
    const maxDim = Math.max(width, height);

    ctx.save();
    if (warpState.tier === 'miss') {
      const alpha = Math.sin(p * Math.PI) * 0.42;
      const vig = ctx.createRadialGradient(cx, cy, maxDim * 0.14, cx, cy, maxDim * 0.75);
      vig.addColorStop(0, 'rgba(17, 18, 20, 0)');
      vig.addColorStop(1, 'rgba(11, 12, 14, ' + alpha.toFixed(3) + ')');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    } else if (warpState.tier === 'plankton') {
      for (let i = 0; i < 3; i++) {
        const gp = clamp(p * 1.15 - i * 0.14, 0, 1);
        if (gp <= 0 || gp >= 1) continue;
        const ry = height * (0.22 + gp * 0.68);
        const alpha = Math.sin(gp * Math.PI) * 0.24;
        ctx.strokeStyle = 'rgba(166, 171, 182, ' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, ry, width * (0.28 + i * 0.1), 24, 0, 0, Math.PI);
        ctx.stroke();
      }
    } else if (warpState.tier === 'too_clever') {
      const sweepY = p * height;
      const alpha = Math.sin(p * Math.PI) * 0.55;
      const bandGrad = ctx.createLinearGradient(0, sweepY - 26, 0, sweepY + 26);
      bandGrad.addColorStop(0, 'rgba(217, 119, 66, 0)');
      bandGrad.addColorStop(0.5, 'rgba(217, 119, 66, ' + (alpha * 0.35).toFixed(3) + ')');
      bandGrad.addColorStop(1, 'rgba(217, 119, 66, 0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, sweepY - 26, width, 52);

      ctx.strokeStyle = 'rgba(217, 119, 66, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.lineTo(width, sweepY);
      ctx.stroke();

      // Subtle crisp interference scanlines
      ctx.fillStyle = 'rgba(217, 119, 66, ' + (alpha * 0.28).toFixed(3) + ')';
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        ctx.fillRect(0, sweepY + i * 9, width, 1);
      }
    } else if (warpState.tier === 'schooler') {
      const r = 40 + (1 - Math.pow(1 - p, 2)) * maxDim * 0.52;
      const alpha = (1 - p) * 0.42;
      ctx.strokeStyle = 'rgba(230, 72, 46, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 2.0 * (1 - p) + 0.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (warpState.tier === 'rare') {
      const alpha = Math.sin(p * Math.PI) * 0.16;
      const bloom = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxDim * 0.55);
      bloom.addColorStop(0, 'rgba(56, 189, 248, ' + alpha.toFixed(3) + ')');
      bloom.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);
    } else if (warpState.tier === 'deep_cut') {
      const alpha = Math.sin(p * Math.PI) * 0.46;
      const baseR = 44 + p * maxDim * 0.46;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.85);
      ctx.strokeStyle = 'rgba(168, 130, 214, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * baseR;
        const py = Math.sin(a) * baseR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.rotate(-t * 1.45);
      ctx.strokeStyle = 'rgba(250, 250, 250, ' + (alpha * 0.55).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (warpState.tier === 'krillion') {
      if (t <= 0.2) {
        // 0.2s inward gravitational pull
        const impP = clamp(t / 0.2, 0, 1);
        const pullR = lerp(maxDim * 0.36, 18, impP);
        ctx.strokeStyle = 'rgba(245, 183, 0, ' + (0.62 * impP).toFixed(3) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, pullR, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Full-screen aviation-amber eclipse shockwave decaying smoothly over remaining 1.6s
        const jp = warpState.eclipse;
        const waveR = 24 + (1 - Math.pow(1 - jp, 2.2)) * maxDim * 0.85;
        const alpha = Math.pow(1 - jp, 1.3);

        const corona = ctx.createRadialGradient(cx, cy, waveR * 0.15, cx, cy, waveR * 1.15);
        corona.addColorStop(0, 'rgba(245, 183, 0, ' + (0.22 * alpha).toFixed(3) + ')');
        corona.addColorStop(0.6, 'rgba(245, 183, 0, ' + (0.09 * alpha).toFixed(3) + ')');
        corona.addColorStop(1, 'rgba(245, 183, 0, 0)');
        ctx.fillStyle = corona;
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = 'rgba(245, 183, 0, ' + (0.75 * alpha).toFixed(3) + ')';
        ctx.lineWidth = 2.8 * alpha + 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(250, 250, 250, ' + (0.55 * alpha).toFixed(3) + ')';
        ctx.lineWidth = 1.2 * alpha + 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, waveR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function frame(timestamp) {
    if (!ctx) return;
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    if (!reducedMotion) {
      elapsed += dt;
      updateWarpState(dt);
    }

    const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-3.4 * dt);
    currentDepth += (targetDepth - currentDepth) * smoothFactor;
    if (Math.abs(targetDepth - currentDepth) < 0.25) {
      currentDepth = targetDepth;
    }

    drawBackground(currentDepth);
    drawAstrolabeChart(currentDepth);
    drawStarfield(currentDepth, dt);
    drawLaunchPadZone(currentDepth, dt);
    drawLowOrbitZone(currentDepth, dt);
    drawNebulaZone(currentDepth, dt);
    drawDeepVoidZone(currentDepth, dt);
    drawApogeeZone(currentDepth, dt);
    drawWarpEffects();
    drawBursts(dt);

    rafId = global.requestAnimationFrame(frame);
  }

  function init(canvasEl) {
    canvas = canvasEl || document.getElementById('ocean-canvas');
    if (!canvas || !canvas.getContext) return;
    ctx = canvas.getContext('2d', { alpha: false });

    const motionQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (motionQuery && motionQuery.matches) {
      reducedMotion = true;
    }

    seedPools();
    resize();
    global.addEventListener('resize', resize, { passive: true });

    if (!rafId) {
      lastTime = 0;
      rafId = global.requestAnimationFrame(frame);
    }
  }

  function setTargetDepth(depth) {
    targetDepth = Math.max(0, Number(depth) || 0);
  }

  function triggerBurst(tierId) {
    if (reducedMotion || !width || !height) return;
    const key = String(tierId || 'rare').toLowerCase();
    const color = TIER_COLORS[key] || TIER_COLORS.rare;
    const cx = width * 0.56;
    const cy = height * 0.44;

    shockwaves.push({
      x: cx,
      y: cy,
      color: color,
      life: 0.72,
      maxLife: 0.72,
      maxRadius: key === 'krillion' ? 260 : 190
    });

    if (key === 'krillion' || key === 'deep-cut' || key === 'deep_cut') {
      shockwaves.push({
        x: cx,
        y: cy,
        color: '#FAFAFA',
        life: 0.5,
        maxLife: 0.5,
        maxRadius: 140
      });
    }

    const count = key === 'krillion' ? 52 : 34;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 95 + Math.random() * 230;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 2.5,
        color: i % 5 === 0 ? '#FAFAFA' : color,
        life: 0.6 + Math.random() * 0.45,
        maxLife: 1.05,
        isStar: i % 4 === 0
      });
    }
  }

  function triggerWarp(tierId) {
    if (reducedMotion || !width || !height) return;
    const norm = String(tierId || 'rare').trim().toLowerCase().replace(/-/g, '_');
    const durations = {
      miss: 0.6,
      plankton: 0.8,
      too_clever: 0.9,
      schooler: 1.0,
      rare: 1.2,
      deep_cut: 1.4,
      krillion: 1.8
    };
    const tier = durations[norm] ? norm : 'rare';

    warpState.active = true;
    warpState.tier = tier;
    warpState.t = 0;
    warpState.duration = durations[tier];
    warpState.starSpeedMult = 1;
    warpState.implode = 0;
    warpState.scanline = 0;
    warpState.portal = 0;
    warpState.eclipse = 0;
  }

  function setBuddy(buddy) {
    equippedBuddy = buddy || null;
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
    if (reducedMotion) {
      warpState.active = false;
      warpState.starSpeedMult = 1;
    }
    if (document.body) {
      document.body.classList.toggle('reduced-motion', reducedMotion);
    }
  }

  global.KrillionCanvas = {
    init: init,
    setTargetDepth: setTargetDepth,
    getZoneForDepth: getZoneForDepth,
    triggerBurst: triggerBurst,
    triggerWarp: triggerWarp,
    setBuddy: setBuddy,
    setReducedMotion: setReducedMotion
  };
})(window);
