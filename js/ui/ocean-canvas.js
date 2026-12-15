/**
 * APOGEE — 60fps HTML5 2D Cosmic Ascent Canvas Engine
 * Smoothly interpolates altitude across 5 orbital zones with twilight launchpad
 * ignition embers & radar sweeps, low-orbit planetary limb & satellites,
 * nebula drift & constellations, deep-void comets & pulsars, and The Apogee
 * accretion disk & light-speed star streaks.
 */
(function (global) {
  'use strict';

  const ZONES = [
    {
      id: 'launchpad',
      name: 'Launch Pad',
      minDepth: 0,
      maxDepth: 1000,
      top: [14, 9, 26],
      bottom: [48, 18, 36],
      color: '#ff7a45'
    },
    {
      id: 'low-orbit',
      name: 'Low Orbit',
      minDepth: 1000,
      maxDepth: 2500,
      top: [10, 8, 22],
      bottom: [20, 14, 40],
      color: '#38bdf8'
    },
    {
      id: 'nebula',
      name: 'Nebula Drift',
      minDepth: 2500,
      maxDepth: 4000,
      top: [14, 8, 27],
      bottom: [30, 12, 38],
      color: '#c084fc'
    },
    {
      id: 'deep-void',
      name: 'Deep Void',
      minDepth: 4000,
      maxDepth: 6000,
      top: [8, 6, 15],
      bottom: [11, 8, 20],
      color: '#ff4d6d'
    },
    {
      id: 'apogee',
      name: 'The Apogee',
      minDepth: 6000,
      maxDepth: 11000,
      top: [6, 4, 12],
      bottom: [24, 12, 16],
      color: '#ffb703'
    }
  ];

  const TIER_COLORS = {
    miss: '#64748b',
    plankton: '#94a3b8',
    'too-clever': '#ff7a45',
    too_clever: '#ff7a45',
    schooler: '#ff4d6d',
    rare: '#38bdf8',
    'deep-cut': '#c084fc',
    deep_cut: '#c084fc',
    krillion: '#ffb703'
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

  // Cosmic object & particle pools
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

    // Multi-depth starfield
    const starTints = ['250, 245, 237', '255, 224, 168', '186, 230, 253', '233, 213, 255'];
    for (let i = 0; i < 165; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.7,
        twinkleSpeed: 1.2 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        drift: 0.002 + Math.random() * 0.008,
        tint: starTints[i % starTints.length],
        bright: i % 11 === 0
      });
    }

    // Launch Pad ignition embers (0 - 1000 LY)
    for (let i = 0; i < 52; i++) {
      ignitionEmbers.push({
        x: 0.08 + Math.random() * 0.84,
        y: 0.25 + Math.random() * 0.8,
        r: 1.0 + Math.random() * 2.3,
        vy: 0.035 + Math.random() * 0.065,
        wobble: 1.2 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
        isGold: i % 3 === 0
      });
    }

    // Low Orbit silhouette satellites
    for (let i = 0; i < 4; i++) {
      satellites.push({
        x: Math.random(),
        y: 0.16 + i * 0.17 + Math.random() * 0.06,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 0.012 + Math.random() * 0.011,
        scale: 0.8 + Math.random() * 0.45,
        tilt: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Low Orbit space debris / micro-asteroids
    for (let i = 0; i < 16; i++) {
      debris.push({
        x: Math.random(),
        y: 0.1 + Math.random() * 0.78,
        r: 1.6 + Math.random() * 3.0,
        vx: (i % 2 === 0 ? 1 : -1) * (0.006 + Math.random() * 0.01),
        vy: (Math.random() - 0.5) * 0.004,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.4
      });
    }

    // Nebula Drift clouds (2500 - 4000 LY)
    const cloudDefs = [
      { x: 0.24, y: 0.34, rx: 0.34, color: '255, 77, 109' },
      { x: 0.74, y: 0.28, rx: 0.38, color: '192, 132, 252' },
      { x: 0.52, y: 0.66, rx: 0.42, color: '255, 183, 3' },
      { x: 0.18, y: 0.74, rx: 0.3, color: '192, 132, 252' },
      { x: 0.82, y: 0.68, rx: 0.32, color: '255, 77, 109' }
    ];
    for (let i = 0; i < cloudDefs.length; i++) {
      nebulaClouds.push({
        x: cloudDefs[i].x,
        y: cloudDefs[i].y,
        rx: cloudDefs[i].rx,
        color: cloudDefs[i].color,
        phase: i * 1.3
      });
    }

    // Geometric constellations for Nebula Drift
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

    // Glowing cosmic dust motes
    for (let i = 0; i < 65; i++) {
      const palette = i % 3 === 0 ? '255, 183, 3' : i % 2 === 0 ? '192, 132, 252' : '255, 77, 109';
      cosmicDust.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.008,
        vy: 0.006 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        color: palette
      });
    }

    // Deep Void comets & pulsars (4000 - 6000 LY)
    for (let i = 0; i < 5; i++) {
      comets.push({
        x: Math.random(),
        y: Math.random() * 0.75,
        speed: 0.18 + Math.random() * 0.2,
        len: 70 + Math.random() * 90,
        delay: Math.random() * 5,
        cooldown: 2.5 + Math.random() * 4.5,
        timer: Math.random() * 4,
        active: false,
        progress: 0
      });
    }

    pulsars.push(
      { x: 0.22, y: 0.28, color: '56, 189, 248', phase: 0.4, rate: 1.9 },
      { x: 0.79, y: 0.42, color: '192, 132, 252', phase: 2.2, rate: 1.45 },
      { x: 0.46, y: 0.78, color: '255, 77, 109', phase: 4.1, rate: 2.3 }
    );

    // The Apogee light-speed warp streaks & gold stardust (6000+ LY)
    for (let i = 0; i < 64; i++) {
      warpStreaks.push({
        x: Math.random(),
        y: Math.random(),
        len: 18 + Math.random() * 58,
        speed: 0.35 + Math.random() * 0.65,
        width: 0.8 + Math.random() * 1.4,
        isGold: i % 3 === 0
      });
    }

    for (let i = 0; i < 48; i++) {
      apogeeStardust.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.0 + Math.random() * 2.2,
        vy: 0.02 + Math.random() * 0.04,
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

    // Subtle deep-space edge vignette
    const vig = ctx.createRadialGradient(
      width * 0.54,
      height * 0.44,
      Math.min(width, height) * 0.22,
      width * 0.54,
      height * 0.5,
      Math.max(width, height) * 0.9
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 2, 10, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  function drawLaunchPadZone(depth, dt) {
    const strength = clamp(1 - depth / 1250, 0, 1);
    if (strength <= 0.01) return;

    ctx.save();
    // Warm twilight dusk-coral horizon glow
    const horizonGrad = ctx.createRadialGradient(
      width * 0.52,
      height * 1.04,
      20,
      width * 0.52,
      height * 1.0,
      Math.max(width, height) * 0.72
    );
    horizonGrad.addColorStop(0, 'rgba(255, 183, 3, ' + (0.24 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(0.35, 'rgba(255, 77, 109, ' + (0.2 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(0.7, 'rgba(192, 132, 252, ' + (0.08 * strength).toFixed(3) + ')');
    horizonGrad.addColorStop(1, 'rgba(8, 6, 15, 0)');
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle telemetry radar sweep rings from launch pad center
    const cx = width * 0.54;
    const cy = height * 0.96;
    const maxR = Math.max(width, height) * 0.65;
    for (let i = 0; i < 3; i++) {
      const cycle = reducedMotion ? (i * 0.33 + 0.25) : ((elapsed * 0.16 + i * 0.33) % 1);
      const r = 60 + cycle * maxR;
      const alpha = (1 - cycle) * 0.14 * strength;
      ctx.strokeStyle = 'rgba(255, 183, 3, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI, 0);
      ctx.stroke();
    }

    // Upward-drifting ignition embers
    for (let i = 0; i < ignitionEmbers.length; i++) {
      const e = ignitionEmbers[i];
      if (!reducedMotion) {
        e.y -= e.vy * dt;
        if (e.y < -0.05) {
          e.y = 1.04;
          e.x = 0.08 + Math.random() * 0.84;
        }
      }
      const ex = e.x * width + (reducedMotion ? 0 : Math.sin(elapsed * e.wobble + e.phase) * 14);
      const ey = e.y * height;
      const fade = clamp(e.y, 0.05, 1) * strength;
      ctx.fillStyle = e.isGold
        ? 'rgba(255, 183, 3, ' + (0.72 * fade).toFixed(3) + ')'
        : 'rgba(255, 77, 109, ' + (0.68 * fade).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStarfield(depth, dt) {
    // Faint stars even at Launch Pad upper sky, full crisp starfield from Low Orbit upward
    const starVis = clamp(0.28 + (depth / 1100) * 0.72, 0.28, 1);

    ctx.save();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reducedMotion) {
        s.y += s.drift * dt;
        if (s.y > 1.02) {
          s.y = -0.02;
          s.x = Math.random();
        }
      }
      const sx = s.x * width;
      const sy = s.y * height;
      const twinkle = reducedMotion ? 0.8 : 0.45 + 0.55 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
      const alpha = (0.28 + 0.68 * twinkle) * starVis;

      ctx.fillStyle = 'rgba(' + s.tint + ', ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle 4-point flare on brightest stars
      if (s.bright && starVis > 0.55) {
        const len = s.r * 3.4 * twinkle;
        ctx.strokeStyle = 'rgba(255, 240, 214, ' + (alpha * 0.42).toFixed(3) + ')';
        ctx.lineWidth = 0.8;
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
    // Curved planetary limb along bottom-right edge
    const planetR = Math.max(width, height) * 0.92;
    const px = width * 0.62;
    const py = height + planetR * 0.78;

    const limbGlow = ctx.createRadialGradient(px, py, planetR * 0.94, px, py, planetR * 1.07);
    limbGlow.addColorStop(0, 'rgba(14, 10, 24, 0)');
    limbGlow.addColorStop(0.55, 'rgba(56, 189, 248, ' + (0.24 * strength).toFixed(3) + ')');
    limbGlow.addColorStop(0.75, 'rgba(192, 132, 252, ' + (0.14 * strength).toFixed(3) + ')');
    limbGlow.addColorStop(1, 'rgba(8, 6, 15, 0)');
    ctx.fillStyle = limbGlow;
    ctx.beginPath();
    ctx.arc(px, py, planetR * 1.07, 0, Math.PI * 2);
    ctx.fill();

    // Subtle orbital trajectory arcs
    ctx.strokeStyle = 'rgba(255, 240, 214, ' + (0.09 * strength).toFixed(3) + ')';
    ctx.setLineDash([6, 10]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(px, py, planetR * 1.13, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.setLineDash([]);

    // Silhouette satellites
    for (let i = 0; i < satellites.length; i++) {
      const sat = satellites[i];
      if (!reducedMotion) {
        sat.x += sat.dir * sat.speed * dt;
        if (sat.x > 1.12) sat.x = -0.12;
        if (sat.x < -0.12) sat.x = 1.12;
      }
      const sx = sat.x * width;
      const sy = sat.y * height + (reducedMotion ? 0 : Math.sin(elapsed * 0.9 + sat.phase) * 6);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sat.tilt);
      ctx.scale(sat.dir * sat.scale, sat.scale);

      // Solar wings
      ctx.fillStyle = 'rgba(56, 189, 248, ' + (0.26 * strength).toFixed(3) + ')';
      ctx.strokeStyle = 'rgba(255, 240, 214, ' + (0.35 * strength).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.fillRect(-20, -4, 13, 8);
      ctx.strokeRect(-20, -4, 13, 8);
      ctx.fillRect(7, -4, 13, 8);
      ctx.strokeRect(7, -4, 13, 8);

      // Core chassis
      ctx.fillStyle = 'rgba(26, 20, 43, ' + (0.9 * strength).toFixed(3) + ')';
      ctx.fillRect(-5, -6, 10, 12);
      ctx.strokeRect(-5, -6, 10, 12);

      // Blinking telemetry beacon
      const blink = reducedMotion ? 0.7 : (Math.sin(elapsed * 4.5 + sat.phase) > 0.35 ? 1 : 0.2);
      ctx.fillStyle = 'rgba(255, 77, 109, ' + (blink * strength).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(0, -9, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Space debris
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
      ctx.fillStyle = 'rgba(168, 158, 192, ' + (0.36 * strength).toFixed(3) + ')';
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
    // Multi-layered coral, violet, and solar-amber nebula clouds
    for (let i = 0; i < nebulaClouds.length; i++) {
      const c = nebulaClouds[i];
      const ox = reducedMotion ? 0 : Math.sin(elapsed * 0.18 + c.phase) * 28;
      const oy = reducedMotion ? 0 : Math.cos(elapsed * 0.14 + c.phase) * 18;
      const cx = c.x * width + ox;
      const cy = c.y * height + oy;
      const rad = Math.max(width, height) * c.rx;

      const grad = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      grad.addColorStop(0, 'rgba(' + c.color + ', ' + (0.17 * strength).toFixed(3) + ')');
      grad.addColorStop(0.5, 'rgba(' + c.color + ', ' + (0.065 * strength).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + c.color + ', 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Geometric constellation lines
    ctx.strokeStyle = 'rgba(255, 240, 214, ' + (0.18 * strength).toFixed(3) + ')';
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
      ctx.fillStyle = 'rgba(255, 183, 3, ' + (0.65 * strength).toFixed(3) + ')';
      for (let j = 0; j < pts.length; j++) {
        ctx.beginPath();
        ctx.arc(pts[j][0] * width, pts[j][1] * height, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glowing cosmic dust motes
    for (let i = 0; i < cosmicDust.length; i++) {
      const d = cosmicDust[i];
      if (!reducedMotion) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > 1.03) d.y = -0.03;
        if (d.x > 1.03) d.x = -0.03;
        if (d.x < -0.03) d.x = 1.03;
      }
      const twinkle = reducedMotion ? 0.7 : 0.45 + 0.55 * Math.sin(elapsed * 2 + d.phase);
      ctx.fillStyle = 'rgba(' + d.color + ', ' + ((0.22 + 0.45 * twinkle) * strength).toFixed(3) + ')';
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
    // Pulsing neutron pulsars
    for (let i = 0; i < pulsars.length; i++) {
      const p = pulsars[i];
      const px = p.x * width;
      const py = p.y * height;
      const pulse = reducedMotion ? 0.65 : 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * p.rate + p.phase), 2);
      const rad = 24 + pulse * 36;

      const glow = ctx.createRadialGradient(px, py, 1, px, py, rad);
      glow.addColorStop(0, 'rgba(250, 245, 237, ' + (0.85 * strength).toFixed(3) + ')');
      glow.addColorStop(0.25, 'rgba(' + p.color + ', ' + (0.42 * pulse * strength).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(' + p.color + ', 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle cross-axis pulsar beam
      const beamLen = 28 + pulse * 42;
      ctx.strokeStyle = 'rgba(' + p.color + ', ' + (0.28 * pulse * strength).toFixed(3) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px - beamLen, py);
      ctx.lineTo(px + beamLen, py);
      ctx.moveTo(px, py - beamLen * 0.55);
      ctx.lineTo(px, py + beamLen * 0.55);
      ctx.stroke();
    }

    // Streaking comets / shooting stars
    if (!reducedMotion) {
      for (let i = 0; i < comets.length; i++) {
        const c = comets[i];
        if (!c.active) {
          c.timer -= dt;
          if (c.timer <= 0) {
            c.active = true;
            c.progress = 0;
            c.x = 0.1 + Math.random() * 0.85;
            c.y = 0.05 + Math.random() * 0.45;
          }
          continue;
        }
        c.progress += c.speed * dt * 2.2;
        if (c.progress >= 1) {
          c.active = false;
          c.timer = c.cooldown;
          continue;
        }
        const headX = (c.x - c.progress * 0.38) * width;
        const headY = (c.y + c.progress * 0.26) * height;
        const tailX = headX + c.len;
        const tailY = headY - c.len * 0.68;
        const alpha = Math.sin(c.progress * Math.PI) * strength;

        const tailGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
        tailGrad.addColorStop(0, 'rgba(250, 245, 237, ' + (0.9 * alpha).toFixed(3) + ')');
        tailGrad.addColorStop(0.4, 'rgba(56, 189, 248, ' + (0.45 * alpha).toFixed(3) + ')');
        tailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2;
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
    // Radiant golden accretion disk / singularity halo
    const cx = width * 0.56;
    const cy = height * 0.44;
    const baseR = Math.min(width, height) * 0.34;
    const pulse = reducedMotion ? 1 : 0.96 + 0.04 * Math.sin(elapsed * 1.8);

    const halo = ctx.createRadialGradient(cx, cy, baseR * 0.15, cx, cy, baseR * 1.75 * pulse);
    halo.addColorStop(0, 'rgba(8, 6, 15, ' + (0.92 * strength).toFixed(3) + ')');
    halo.addColorStop(0.26, 'rgba(255, 183, 3, ' + (0.38 * strength).toFixed(3) + ')');
    halo.addColorStop(0.46, 'rgba(255, 77, 109, ' + (0.22 * strength).toFixed(3) + ')');
    halo.addColorStop(0.72, 'rgba(192, 132, 252, ' + (0.1 * strength).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(8, 6, 15, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.75 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Tilted accretion ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.34);
    ctx.strokeStyle = 'rgba(255, 183, 3, ' + (0.45 * strength).toFixed(3) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.15, baseR * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 77, 109, ' + (0.3 * strength).toFixed(3) + ')';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, baseR * 1.38, baseR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Vertical light-speed star streaks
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
      const col = ws.isGold ? '255, 183, 3' : '250, 245, 237';
      streakGrad.addColorStop(0, 'rgba(' + col + ', 0)');
      streakGrad.addColorStop(1, 'rgba(' + col + ', ' + (0.48 * strength).toFixed(3) + ')');

      ctx.strokeStyle = streakGrad;
      ctx.lineWidth = ws.width;
      ctx.beginPath();
      ctx.moveTo(wx, wy - ws.len);
      ctx.lineTo(wx, wy);
      ctx.stroke();
    }

    // Shimmering gold stardust
    for (let i = 0; i < apogeeStardust.length; i++) {
      const sd = apogeeStardust[i];
      if (!reducedMotion) {
        sd.y += sd.vy * dt;
        if (sd.y > 1.03) sd.y = -0.03;
      }
      const twinkle = reducedMotion ? 0.75 : 0.4 + 0.6 * Math.sin(elapsed * 3.1 + sd.phase);
      ctx.fillStyle = 'rgba(255, 183, 3, ' + (0.65 * twinkle * strength).toFixed(3) + ')';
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
      const radius = 22 + progress * sw.maxRadius;
      ctx.save();
      ctx.globalAlpha = (1 - progress) * 0.6;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2.6 * (1 - progress) + 0.5;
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
        const s = p.size * (0.9 + alpha * 0.8);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s * 2);
        ctx.lineTo(p.x + s * 0.55, p.y - s * 0.55);
        ctx.lineTo(p.x + s * 2, p.y);
        ctx.lineTo(p.x + s * 0.55, p.y + s * 0.55);
        ctx.lineTo(p.x, p.y + s * 2);
        ctx.lineTo(p.x - s * 0.55, p.y + s * 0.55);
        ctx.lineTo(p.x - s * 2, p.y);
        ctx.lineTo(p.x - s * 0.55, p.y - s * 0.55);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function frame(timestamp) {
    if (!ctx) return;
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    if (!reducedMotion) {
      elapsed += dt;
    }

    // Frame-rate independent smooth exponential interpolation toward targetDepth
    const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-3.4 * dt);
    currentDepth += (targetDepth - currentDepth) * smoothFactor;
    if (Math.abs(targetDepth - currentDepth) < 0.25) {
      currentDepth = targetDepth;
    }

    drawBackground(currentDepth);
    drawStarfield(currentDepth, dt);
    drawLaunchPadZone(currentDepth, dt);
    drawLowOrbitZone(currentDepth, dt);
    drawNebulaZone(currentDepth, dt);
    drawDeepVoidZone(currentDepth, dt);
    drawApogeeZone(currentDepth, dt);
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
    const cx = width * 0.54;
    const cy = height * 0.44;

    shockwaves.push({
      x: cx,
      y: cy,
      color: color,
      life: 0.72,
      maxLife: 0.72,
      maxRadius: key === 'krillion' ? 280 : 210
    });

    if (key === 'krillion' || key === 'deep-cut' || key === 'deep_cut') {
      shockwaves.push({
        x: cx,
        y: cy,
        color: '#faf5ed',
        life: 0.5,
        maxLife: 0.5,
        maxRadius: 150
      });
    }

    const count = key === 'krillion' ? 58 : 38;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 100 + Math.random() * 250;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.8 + Math.random() * 3.0,
        color: i % 5 === 0 ? '#faf5ed' : color,
        life: 0.62 + Math.random() * 0.48,
        maxLife: 1.1,
        isStar: i % 4 === 0
      });
    }
  }

  function setBuddy(buddy) {
    equippedBuddy = buddy || null;
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
    if (document.body) {
      document.body.classList.toggle('reduced-motion', reducedMotion);
    }
  }

  global.KrillionCanvas = {
    init: init,
    setTargetDepth: setTargetDepth,
    getZoneForDepth: getZoneForDepth,
    triggerBurst: triggerBurst,
    setBuddy: setBuddy,
    setReducedMotion: setReducedMotion
  };
})(window);
