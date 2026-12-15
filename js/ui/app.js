/**
 * APOGEE — Main Application Controller (window.KrillionApp)
 * Coordinates views, Daily/Pack/Archive missions, Flight Recorder & Scan the Sector,
 * Cosmic Co-Pilots, Telemetry Archive, Settings/Flight Log/Unlock modals, and Reactor Rush.
 */
(function (global) {
  'use strict';

  const PACE_SECONDS = {
    blitz: 15,
    standard: 25,
    zen: 45
  };

  const TIMER_CIRCUMFERENCE = 263.89;
  const TIER_DISPLAY_ORDER = ['krillion', 'deep_cut', 'rare', 'schooler', 'too_clever', 'plankton'];
  const STATS_TIER_ORDER = ['krillion', 'deep_cut', 'rare', 'schooler', 'too_clever', 'plankton', 'miss'];

  const TIER_MANEUVERS = {
    miss: 'ENGINE STALL',
    plankton: 'GRAVITY DRAG',
    too_clever: 'DECOY INTERCEPTED',
    schooler: 'STAGE BURN',
    rare: 'ION SLIPSTREAM',
    deep_cut: 'PHASE-FOLD WARP',
    krillion: 'SINGULARITY JUMP'
  };

  const PACK_SCHEDULE_META = {
    all: { code: 'GCX-01', status: 'ON TIME', statusClass: 'status-emerald' },
    geography: { code: 'ATL-09', status: 'BOARDING', statusClass: 'status-amber' },
    nature: { code: 'BIO-14', status: 'ON TIME', statusClass: 'status-emerald' },
    science: { code: 'QNT-44', status: 'STANDBY', statusClass: 'status-muted' },
    popculture: { code: 'CUL-88', status: 'ON TIME', statusClass: 'status-emerald' },
    food: { code: 'ARC-07', status: 'BOARDING', statusClass: 'status-amber' }
  };

  const REVEAL_ANIM_CLASSES = [
    'reveal-anim-miss',
    'reveal-anim-plankton',
    'reveal-anim-too-clever',
    'reveal-anim-schooler',
    'reveal-anim-rare',
    'reveal-anim-deep-cut',
    'reveal-anim-krillion'
  ];

  const appState = {
    currentView: 'home',
    selectedPace: 'standard',
    activeModalId: null,
    audioUnlocked: false,
    railDepth: 150,
    dive: null,
    lastLogData: null,
    activeTrenchTab: 0
  };

  // Timer / animation handles (always cleaned up on transitions)
  let previewIntervalId = null;
  let guessIntervalId = null;
  let resetClockIntervalId = null;
  let autoAdvanceTimeoutId = null;
  let revealRollRafId = null;
  let patTimeoutId = null;
  let shakeTimeoutId = null;
  let resetConfirmTimeoutId = null;
  let resetConfirmArmed = false;
  let lastRevealTimestamp = 0;

  // -------------------------------------------------------------------------
  // Safe Engine & Data Accessors
  // -------------------------------------------------------------------------

  function getEngine() {
    return global.KrillionEngine || {};
  }

  function getStorage() {
    return getEngine().Storage;
  }

  function getScoring() {
    return getEngine().Scoring;
  }

  function getMatcher() {
    return getEngine().Matcher;
  }

  function getAudio() {
    return getEngine().Audio;
  }

  function getCanvas() {
    return global.KrillionCanvas;
  }

  function getPuffer() {
    return global.KrillionPuffer;
  }

  function getBuddiesList() {
    return global.KrillionData && Array.isArray(global.KrillionData.buddies)
      ? global.KrillionData.buddies
      : [];
  }

  function getAllPromptsSafe() {
    const scoring = getScoring();
    if (scoring && typeof scoring.getAllPrompts === 'function') {
      return scoring.getAllPrompts();
    }
    const data = global.KrillionData || {};
    const p1 = Array.isArray(data.promptsPart1) ? data.promptsPart1 : [];
    const p2 = Array.isArray(data.promptsPart2) ? data.promptsPart2 : [];
    return p1.concat(p2);
  }

  function normalizeBuddyUnlockBridge() {
    // buddies.js exposes `checkUnlock`; storage.js checks `isUnlocked`
    const buddies = getBuddiesList();
    for (let i = 0; i < buddies.length; i++) {
      const b = buddies[i];
      if (b && typeof b.checkUnlock === 'function' && typeof b.isUnlocked !== 'function') {
        b.isUnlocked = b.checkUnlock;
      }
    }
  }

  function getBuddyById(buddyId) {
    const buddies = getBuddiesList();
    return (
      buddies.find((b) => b.id === buddyId) ||
      buddies.find((b) => b.id === 'lumen-drone') ||
      buddies[0] ||
      null
    );
  }

  function getEquippedBuddy(state) {
    const s = state || getStorage().load();
    return getBuddyById((s && s.equippedBuddy) || 'lumen-drone');
  }

  // -------------------------------------------------------------------------
  // Formatting & Utility Helpers
  // -------------------------------------------------------------------------

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function tierCssClass(tierId) {
    return 'tier-' + String(tierId || 'miss').replace(/_/g, '-');
  }

  function clearRevealAnimations(revealEl) {
    if (!revealEl || !revealEl.classList) return;
    for (let i = 0; i < REVEAL_ANIM_CLASSES.length; i++) {
      revealEl.classList.remove(REVEAL_ANIM_CLASSES[i]);
    }
  }

  function formatMeters(meters) {
    const n = Math.round(Number(meters) || 0);
    return n.toLocaleString() + ' LY';
  }

  function renderHudDepthFlaps(el, meters) {
    if (!el) return;
    const n = Math.max(0, Math.round(Number(meters) || 0));
    const digits = String(n).padStart(4, '0');
    if (el.getAttribute('data-flap-depth') === digits) return;
    el.setAttribute('data-flap-depth', digits);

    let html = '';
    for (let i = 0; i < digits.length; i++) {
      html += '<span class="flap-char">' + escapeHtml(digits.charAt(i)) + '</span>';
    }
    html += '<span class="flap-unit mono">LY</span>';
    el.innerHTML = html;
    el.setAttribute('aria-label', n.toLocaleString() + ' LY');
  }

  function renderFlapWord(el, text, variantClass) {
    if (!el) return;
    const str = String(text == null ? '' : text);
    const variant = variantClass ? ' ' + String(variantClass).trim() : '';
    const cacheKey = str + '|' + variant;
    if (el.getAttribute('data-flap-value') === cacheKey) return;
    el.setAttribute('data-flap-value', cacheKey);

    let html = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str.charAt(i);
      if (ch === ':') {
        html += '<span class="flap-sep" aria-hidden="true">:</span>';
      } else {
        html += '<span class="flap-char' + variant + '">' + escapeHtml(ch) + '</span>';
      }
    }
    el.innerHTML = html;
  }

  function updateResetClock() {
    const clockEl = $('flap-clock-tiles');
    if (!clockEl) return;
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const diffSeconds = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
    const hh = String(Math.floor(diffSeconds / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, '0');
    const ss = String(diffSeconds % 60).padStart(2, '0');
    renderFlapWord(clockEl, hh + ':' + mm + ':' + ss);
  }

  function startResetClock() {
    if (resetClockIntervalId !== null) {
      clearInterval(resetClockIntervalId);
      resetClockIntervalId = null;
    }
    updateResetClock();
    resetClockIntervalId = setInterval(updateResetClock, 1000);
  }

  function stopResetClock() {
    if (resetClockIntervalId !== null) {
      clearInterval(resetClockIntervalId);
      resetClockIntervalId = null;
    }
  }

  function formatDateDisplay(dateKey, offsetDays) {
    if (offsetDays === 0) return 'Today (' + dateKey + ')';
    if (offsetDays === -1) return 'Yesterday (' + dateKey + ')';
    try {
      const parts = String(dateKey).split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    } catch (e) {
      return dateKey;
    }
  }

  function pickRandom(arr, fallback) {
    if (!Array.isArray(arr) || arr.length === 0) return fallback || '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function icon(name, extraClass) {
    return global.ApogeeIcons && typeof global.ApogeeIcons.get === 'function'
      ? global.ApogeeIcons.get(name, extraClass)
      : '';
  }

  function sizeSvgForSlot(svgMarkup, pxSize) {
    if (!svgMarkup) return '';
    return String(svgMarkup).replace(
      '<svg ',
      '<svg width="' + pxSize + '" height="' + pxSize + '" style="display:block;flex-shrink:0;max-width:100%;max-height:100%;" '
    );
  }

  function getTierInfo(tierId) {
    const scoring = getScoring();
    const tiers = scoring && scoring.TIERS ? scoring.TIERS : {};
    return tiers[tierId] || tiers.miss || {
      id: 'miss',
      label: 'Grounded',
      points: 0,
      depth: 0,
      iconKey: 'tier_miss',
      color: '#5C5E66'
    };
  }

  function normalizeTextSafe(str) {
    const matcher = getMatcher();
    if (matcher && typeof matcher.normalize === 'function') {
      return matcher.normalize(str);
    }
    return String(str || '').toLowerCase().trim();
  }

  // -------------------------------------------------------------------------
  // Toast Notifications
  // -------------------------------------------------------------------------

  function showToast(message, type) {
    const container = $('toast-container');
    if (!container || !message) return;

    const toast = document.createElement('div');
    const variant = type ? ' toast-' + type : '';
    toast.className = 'toast' + variant;

    const iconMap = {
      success: 'check',
      warning: 'zap',
      error: 'close'
    };
    const iconName = iconMap[type] || '';
    if (iconName) {
      toast.style.display = 'flex';
      toast.style.alignItems = 'center';
      toast.style.gap = '8px';
      toast.innerHTML = icon(iconName) + '<span>' + escapeHtml(String(message)) + '</span>';
    } else {
      toast.textContent = String(message);
    }

    container.appendChild(toast);

    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3200);
  }

  // -------------------------------------------------------------------------
  // Audio Unlock & Settings Sync
  // -------------------------------------------------------------------------

  function handleFirstGesture() {
    if (appState.audioUnlocked) return;
    const audio = getAudio();
    if (audio && typeof audio.unlock === 'function') {
      audio.unlock();
    }
    appState.audioUnlocked = true;
  }

  function applySettings(settings) {
    const s = settings || {};
    const audio = getAudio();
    const canvas = getCanvas();

    if (audio) {
      if (typeof audio.setEnabled === 'function') audio.setEnabled(Boolean(s.soundEnabled));
      if (typeof audio.setAmbient === 'function') audio.setAmbient(Boolean(s.ambientEnabled));
    }

    const reduced = Boolean(s.reducedMotion);
    if (canvas && typeof canvas.setReducedMotion === 'function') {
      canvas.setReducedMotion(reduced);
    }
    if (global.ApogeeFlight && typeof global.ApogeeFlight.setReducedMotion === 'function') {
      global.ApogeeFlight.setReducedMotion(reduced);
    }
    if (document.body) {
      document.body.classList.toggle('reduced-motion', reduced);
    }

    const soundEl = $('setting-sound');
    const ambientEl = $('setting-ambient');
    const autoEl = $('setting-auto-advance');
    const reducedEl = $('setting-reduced-motion');

    if (soundEl) soundEl.checked = Boolean(s.soundEnabled);
    if (ambientEl) ambientEl.checked = Boolean(s.ambientEnabled);
    if (autoEl) autoEl.checked = Boolean(s.autoAdvance);
    if (reducedEl) reducedEl.checked = reduced;
  }

  // -------------------------------------------------------------------------
  // Depth Rail & Header HUD
  // -------------------------------------------------------------------------

  function updateDepthRail(depth, stateOverride) {
    const state = stateOverride || getStorage().load();
    const d = Math.max(0, Math.round(Number(depth) || 0));
    appState.railDepth = d;
    const pct = Math.max(0, Math.min(100, (d / 7000) * 100));

    const depthValEl = $('rail-depth-value');
    const fillEl = $('rail-fill');
    const zoneEl = $('rail-zone-name');
    const badgeEl = $('rail-buddy-badge');

    if (depthValEl) depthValEl.textContent = formatMeters(d);
    if (fillEl) fillEl.style.height = pct.toFixed(1) + '%';

    const canvas = getCanvas();
    if (zoneEl && canvas && typeof canvas.getZoneForDepth === 'function') {
      const zone = canvas.getZoneForDepth(d);
      zoneEl.textContent = zone ? zone.name : 'Launch Pad';
    }

    if (badgeEl) {
      badgeEl.style.bottom = 'clamp(4%, ' + pct.toFixed(1) + '%, 96%)';
      const buddy = getEquippedBuddy(state);
      if (buddy && buddy.svg) {
        badgeEl.innerHTML = sizeSvgForSlot(buddy.svg, 24);
        badgeEl.title = buddy.name + ' (' + buddy.species + ')';
      } else {
        badgeEl.innerHTML = icon('copilots');
        badgeEl.title = buddy ? buddy.name + ' (' + buddy.species + ')' : 'Assigned Cosmic Co-Pilot';
      }
    }
  }

  function updateHeaderHUD(stateOverride, activeDepth) {
    const state = stateOverride || getStorage().load();
    const streakEl = $('hud-streak');
    const depthEl = $('hud-depth');

    if (streakEl) {
      streakEl.innerHTML = icon('streak') + ' <span>' + (state.stats.currentStreak || 0) + '</span>';
    }
    if (depthEl) {
      const shownDepth =
        typeof activeDepth === 'number'
          ? activeDepth
          : state.stats.bestDepth || 0;
      renderHudDepthFlaps(depthEl, shownDepth);
    }
  }

  // -------------------------------------------------------------------------
  // Timer Hygiene
  // -------------------------------------------------------------------------

  function clearDiveTimers() {
    if (previewIntervalId !== null) {
      clearInterval(previewIntervalId);
      previewIntervalId = null;
    }
    if (guessIntervalId !== null) {
      clearInterval(guessIntervalId);
      guessIntervalId = null;
    }
    if (autoAdvanceTimeoutId !== null) {
      clearTimeout(autoAdvanceTimeoutId);
      autoAdvanceTimeoutId = null;
    }
    if (revealRollRafId !== null) {
      cancelAnimationFrame(revealRollRafId);
      revealRollRafId = null;
    }
    if (shakeTimeoutId !== null) {
      clearTimeout(shakeTimeoutId);
      shakeTimeoutId = null;
    }
  }

  // -------------------------------------------------------------------------
  // View Navigation
  // -------------------------------------------------------------------------

  function showView(viewName) {
    const validViews = ['home', 'dive', 'log', 'puffer', 'buddies', 'stats'];
    const target = validViews.includes(viewName) ? viewName : 'home';
    const previous = appState.currentView;

    if (previous === 'dive' && target !== 'dive') {
      clearDiveTimers();
      appState.dive = null;
      if (global.ApogeeFlight && typeof global.ApogeeFlight.pause === 'function') {
        global.ApogeeFlight.pause();
      }
    }

    if (previous === 'puffer' && target !== 'puffer') {
      const puffer = getPuffer();
      if (puffer && typeof puffer.destroy === 'function') {
        puffer.destroy();
      }
    }

    appState.currentView = target;

    const views = document.querySelectorAll('#app-main .view');
    for (let i = 0; i < views.length; i++) {
      views[i].classList.toggle('active', views[i].id === 'view-' + target);
    }

    const depthRail = $('depth-rail');
    if (depthRail) {
      depthRail.classList.toggle('hidden', target === 'dive');
    }

    if (target === 'dive') {
      if (global.ApogeeFlight && typeof global.ApogeeFlight.resume === 'function') {
        global.ApogeeFlight.resume();
      }
    }

    const navTabs = document.querySelectorAll('.primary-nav .nav-tab');
    for (let i = 0; i < navTabs.length; i++) {
      const tabView = navTabs[i].getAttribute('data-view');
      navTabs[i].classList.toggle('active', tabView === target);
    }

    const canvas = getCanvas();
    const state = getStorage().load();
    const bestDepth = (state && state.stats && state.stats.bestDepth) || 0;

    if (target === 'home') {
      if (canvas && typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(bestDepth);
      }
      updateDepthRail(bestDepth, state);
      updateHeaderHUD(state);
      renderHomeView(state);
    } else if (target === 'puffer') {
      if (canvas && typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(1800);
      }
      updateDepthRail(1800, state);
      updateHeaderHUD(state);
      const puffer = getPuffer();
      if (puffer && typeof puffer.openLobby === 'function') {
        puffer.openLobby();
      }
    } else if (target === 'buddies') {
      if (canvas && typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(bestDepth);
      }
      updateDepthRail(bestDepth, state);
      updateHeaderHUD(state);
      renderBuddiesView(state);
    } else if (target === 'stats') {
      if (canvas && typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(bestDepth);
      }
      updateDepthRail(bestDepth, state);
      updateHeaderHUD(state);
      renderStatsView(state);
    }

    if (target !== 'dive') {
      global.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  // -------------------------------------------------------------------------
  // Home Hub Rendering & Interactions
  // -------------------------------------------------------------------------

  function renderHomeView(stateOverride) {
    const state = stateOverride || getStorage().load();
    const scoring = getScoring();
    const todayKey = scoring.getDateKey(0);
    const completedToday = getStorage().hasCompletedDaily(todayKey);
    const todayRecord = state.dailyHistory ? state.dailyHistory[todayKey] : null;

    const dateLabelEl = $('daily-date-label');
    const statusBadgeEl = $('daily-status-badge');
    const btnStartDaily = $('btn-start-daily');
    const btnViewDailyLog = $('btn-view-daily-log');

    if (dateLabelEl) {
      dateLabelEl.textContent = todayKey;
    }
    if (statusBadgeEl) {
      if (completedToday && todayRecord) {
        statusBadgeEl.innerHTML =
          icon('check') + ' <span>Mission Complete • ' + escapeHtml(formatMeters(todayRecord.totalDepth)) + '</span>';
        statusBadgeEl.classList.add('pill-cyan');
        statusBadgeEl.classList.remove('pill-status');
      } else {
        statusBadgeEl.textContent = 'Ready for Launch';
        statusBadgeEl.classList.add('pill-status');
        statusBadgeEl.classList.remove('pill-cyan');
      }
    }
    if (btnStartDaily) {
      btnStartDaily.classList.toggle('hidden', completedToday);
      btnStartDaily.disabled = completedToday;
    }
    if (btnViewDailyLog) {
      btnViewDailyLog.classList.toggle('hidden', !completedToday);
    }

    const flapStatusEl = $('flap-status-tiles');
    if (flapStatusEl) {
      if (completedToday) {
        renderFlapWord(flapStatusEl, 'DONE', 'flap-amber');
        flapStatusEl.setAttribute('aria-label', 'Dispatch Status: Done');
      } else {
        renderFlapWord(flapStatusEl, 'READY', 'flap-emerald');
        flapStatusEl.setAttribute('aria-label', 'Dispatch Status: Ready');
      }
    }
    updateResetClock();

    // Buddy Companion Bar
    const buddy = getEquippedBuddy(state);
    const canvas = getCanvas();
    if (canvas && typeof canvas.setBuddy === 'function') {
      canvas.setBuddy(buddy);
    }

    const avatarEl = $('home-buddy-avatar');
    const nameEl = $('home-buddy-name');
    const quoteEl = $('home-buddy-quote');

    if (buddy) {
      if (avatarEl) avatarEl.innerHTML = buddy.svg ? sizeSvgForSlot(buddy.svg, 50) : sizeSvgForSlot(icon('copilots'), 50);
      if (nameEl) nameEl.textContent = buddy.name + ' • ' + buddy.species;
      if (quoteEl) {
        const idleQuote = pickRandom(
          buddy.reactions && buddy.reactions.idle,
          'Telemetry nominal. Plot a trajectory beyond the crowd.'
        );
        quoteEl.textContent = '"' + idleQuote + '"';
      }
    } else {
      if (avatarEl) avatarEl.innerHTML = sizeSvgForSlot(icon('copilots'), 50);
      if (nameEl) nameEl.textContent = 'Lumen • Solar Probe';
      if (quoteEl) quoteEl.textContent = '"Telemetry nominal. Plot a trajectory beyond the crowd."';
    }

    // Puffer Elo
    const eloEl = $('home-puffer-elo');
    if (eloEl) {
      eloEl.textContent = String(state.stats.pufferElo || 1200);
    }

    // Pace pills
    const paceBtns = document.querySelectorAll('#pace-selector .pace-pill');
    for (let i = 0; i < paceBtns.length; i++) {
      paceBtns[i].classList.toggle('active', paceBtns[i].getAttribute('data-pace') === appState.selectedPace);
    }

    // Pack Grid
    renderPackGrid();
  }

  function renderPackGrid() {
    const grid = $('pack-grid');
    if (!grid) return;
    const scoring = getScoring();
    const packs = Array.isArray(scoring.PACKS) ? scoring.PACKS : [];
    const allPrompts = getAllPromptsSafe();

    grid.innerHTML = packs
      .map(function (pack, idx) {
        const allowed = new Set(pack.categories || []);
        const matchingPrompts = allPrompts.filter((p) => p && allowed.has(p.category));
        const catCount = (pack.categories || []).length;
        const meta = PACK_SCHEDULE_META[pack.id] || {
          code: 'SEC-' + String(idx + 1).padStart(2, '0'),
          status: 'ON TIME',
          statusClass: 'status-emerald'
        };
        return (
          '<button type="button" class="pack-card" data-pack-id="' + escapeHtml(pack.id) + '">' +
          '  <span class="schedule-status ' + meta.statusClass + '"><span class="status-led" aria-hidden="true"></span><span>' + escapeHtml(meta.status) + '</span></span>' +
          '  <span class="flap-tag mono">' + escapeHtml(meta.code) + '</span>' +
          '  <div class="pack-dest">' + icon(pack.iconKey) + '<div><strong class="pack-title">' + escapeHtml(pack.title) + '</strong><p class="pack-desc">' + escapeHtml(pack.subtitle) + '</p></div></div>' +
          '  <span class="schedule-metric mono">' + catCount + (catCount === 1 ? ' CAT' : ' CATS') + '</span>' +
          '  <span class="schedule-metric mono">' + matchingPrompts.length + ' PROMPTS</span>' +
          '  <span class="schedule-action mono">LAUNCH ' + icon('arrowRight') + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function patHomeBuddy() {
    const buddy = getEquippedBuddy();
    const btn = $('btn-pat-buddy');
    const quoteEl = $('home-buddy-quote');
    const audio = getAudio();

    if (audio && typeof audio.playBubble === 'function') {
      audio.playBubble();
    }

    if (btn) {
      btn.classList.remove('patting');
      void btn.offsetWidth;
      btn.classList.add('patting');
      if (patTimeoutId) clearTimeout(patTimeoutId);
      patTimeoutId = setTimeout(function () {
        btn.classList.remove('patting');
      }, 450);
    }

    if (buddy && quoteEl) {
      const pool = []
        .concat(buddy.reactions && buddy.reactions.idle ? buddy.reactions.idle : [])
        .concat(buddy.reactions && buddy.reactions.krillion ? buddy.reactions.krillion : [])
        .concat(buddy.reactions && buddy.reactions.rare ? buddy.reactions.rare : []);
      const next = pickRandom(pool, 'Telemetry nominal!');
      quoteEl.textContent = '"' + next + '"';
    }
  }

  // -------------------------------------------------------------------------
  // Active Dive Gameplay
  // -------------------------------------------------------------------------

  function startDive(options) {
    const opts = options || {};
    const prompts = Array.isArray(opts.prompts) ? opts.prompts.slice() : [];
    if (prompts.length === 0) {
      showToast('No prompts available for this mission.', 'error');
      return;
    }

    clearDiveTimers();

    const seconds = PACE_SECONDS[appState.selectedPace] || 25;
    appState.dive = {
      mode: opts.mode || 'pack',
      dateKey: opts.dateKey || null,
      packId: opts.packId || null,
      label: opts.label || 'Unlimited Mission',
      prompts: prompts,
      index: 0,
      results: [],
      sonarLeft: 2,
      pureDive: true,
      totalPoints: 0,
      totalDepth: 0,
      secondsPerPrompt: seconds,
      phase: 'preview', // 'preview' | 'guessing' | 'reveal'
      usedSonarThisPrompt: false,
      remainingSeconds: seconds,
      lastDangerBeepSecond: null
    };

    const modeBadge = $('dive-mode-badge');
    if (modeBadge) {
      modeBadge.textContent = String(appState.dive.label).toUpperCase();
    }

    showView('dive');
    if (global.ApogeeFlight && typeof global.ApogeeFlight.resetMission === 'function') {
      global.ApogeeFlight.resetMission();
    }
    const flightZoneEl = $('flight-zone-pill');
    if (flightZoneEl) {
      flightZoneEl.textContent = 'LAUNCH PAD // 0 LY';
    }
    const maneuverEl = $('flight-maneuver-tag');
    if (maneuverEl) {
      maneuverEl.className = 'flight-maneuver-tag hidden mono';
    }
    const canvas = getCanvas();
    if (canvas && typeof canvas.setTargetDepth === 'function') {
      canvas.setTargetDepth(0);
    }
    updateDepthRail(0);
    updateHeaderHUD(null, 0);
    renderDiveProgress();
    loadCurrentPrompt();
  }

  function renderDiveProgress() {
    const dive = appState.dive;
    if (!dive) return;

    const progressText = $('dive-progress-text');
    const scorePill = $('dive-score-pill');
    const dotsEl = $('dive-progress-dots');
    const sonarCountEl = $('sonar-count');

    if (progressText) {
      progressText.textContent = 'Sector ' + (dive.index + 1) + ' / ' + dive.prompts.length;
    }
    if (scorePill) {
      scorePill.textContent = formatMeters(dive.totalDepth) + ' • ' + dive.totalPoints + ' pts';
    }
    if (sonarCountEl) {
      sonarCountEl.textContent = String(dive.sonarLeft);
    }
    if (dotsEl) {
      dotsEl.innerHTML = dive.prompts
        .map(function (_, idx) {
          if (idx < dive.results.length) {
            const r = dive.results[idx];
            const tLabel = getTierInfo(r.tier).label;
            return '<span class="progress-dot ' + tierCssClass(r.tier) + '" title="' + escapeHtml(tLabel) + '"></span>';
          }
          if (idx === dive.index) {
            return '<span class="progress-dot active"></span>';
          }
          return '<span class="progress-dot"></span>';
        })
        .join('');
    }
  }

  function updateTimerRingUI(remaining, total) {
    const ring = $('timer-ring-progress');
    const secsEl = $('timer-seconds');
    const wrap = ring ? ring.closest('.timer-ring-wrap') : null;
    const clamped = Math.max(0, remaining);
    const ratio = total > 0 ? clamped / total : 0;

    if (ring) {
      ring.style.strokeDashoffset = (TIMER_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
    }
    if (secsEl) {
      secsEl.textContent = String(Math.ceil(clamped));
    }
    if (wrap) {
      const isDanger = clamped <= 5 && clamped > 0;
      const isWarning = clamped <= 8 && clamped > 5;
      wrap.classList.toggle('timer-danger', isDanger);
      wrap.classList.toggle('timer-warning', isWarning);
    }
  }

  function loadCurrentPrompt() {
    const dive = appState.dive;
    if (!dive) return;

    clearDiveTimers();
    const prompt = dive.prompts[dive.index];
    if (!prompt) {
      completeDive();
      return;
    }

    dive.phase = 'preview';
    dive.usedSonarThisPrompt = false;
    dive.remainingSeconds = dive.secondsPerPrompt;
    dive.lastDangerBeepSecond = null;

    renderDiveProgress();

    const stageEl = $('dive-stage');
    const revealEl = $('dive-reveal-card');
    const hintBoxEl = $('dive-hint-box');
    const hintTextEl = $('dive-hint-text');
    const feedbackEl = $('dive-input-feedback');
    const inputEl = $('dive-answer-input');
    const submitBtn = $('btn-submit-answer');
    const formEl = $('dive-input-form');
    const previewEl = $('dive-preview-overlay');
    const previewNumEl = $('preview-countdown');
    const catBadgeEl = $('dive-category-badge');
    const constraintEl = $('dive-constraint-pill');
    const promptTextEl = $('dive-prompt-text');
    const sonarBtn = $('btn-sonar-ping');
    const maneuverEl = $('flight-maneuver-tag');

    if (maneuverEl) {
      maneuverEl.className = 'flight-maneuver-tag hidden mono';
    }
    if (revealEl) {
      revealEl.classList.add('hidden');
      clearRevealAnimations(revealEl);
    }
    if (stageEl) stageEl.classList.remove('hidden');
    if (hintBoxEl) hintBoxEl.classList.add('hidden');
    if (hintTextEl) hintTextEl.textContent = '';
    if (feedbackEl) feedbackEl.textContent = '';
    if (inputEl) {
      inputEl.value = '';
      inputEl.disabled = true;
      inputEl.classList.remove('shake');
    }
    if (submitBtn) submitBtn.disabled = true;
    if (formEl) formEl.classList.add('hidden');

    const scoring = getScoring();
    const catInfo =
      scoring && scoring.CATEGORIES && scoring.CATEGORIES[prompt.category]
        ? scoring.CATEGORIES[prompt.category]
        : { iconKey: prompt.category || 'scan', label: prompt.category || 'Sector' };

    if (catBadgeEl) {
      catBadgeEl.innerHTML = icon(catInfo.iconKey || prompt.category) + ' ' + escapeHtml(catInfo.label);
    }

    if (constraintEl) {
      if (prompt.constraint && typeof prompt.constraint.startsWith === 'string' && prompt.constraint.startsWith) {
        constraintEl.textContent = 'Starts with ' + prompt.constraint.startsWith.toUpperCase();
        constraintEl.classList.remove('hidden');
      } else {
        constraintEl.classList.add('hidden');
      }
    }

    if (promptTextEl) {
      promptTextEl.textContent = prompt.prompt || '';
    }

    if (sonarBtn) {
      sonarBtn.disabled = true;
    }

    updateTimerRingUI(dive.secondsPerPrompt, dive.secondsPerPrompt);

    // 3-Second Preview Phase (snappy 800ms ticks)
    let countdown = 3;
    if (previewEl) previewEl.classList.remove('hidden');
    if (previewNumEl) previewNumEl.textContent = String(countdown);

    previewIntervalId = setInterval(function () {
      if (!appState.dive || appState.dive.phase !== 'preview') {
        clearInterval(previewIntervalId);
        previewIntervalId = null;
        return;
      }
      countdown -= 1;
      if (countdown > 0) {
        if (previewNumEl) previewNumEl.textContent = String(countdown);
        const audio = getAudio();
        if (audio && typeof audio.playTick === 'function') audio.playTick();
      } else {
        beginGuessingPhase();
      }
    }, 800);
  }

  function beginGuessingPhase() {
    const dive = appState.dive;
    if (!dive || dive.phase !== 'preview') return;

    if (previewIntervalId !== null) {
      clearInterval(previewIntervalId);
      previewIntervalId = null;
    }

    dive.phase = 'guessing';

    const previewEl = $('dive-preview-overlay');
    const formEl = $('dive-input-form');
    const inputEl = $('dive-answer-input');
    const submitBtn = $('btn-submit-answer');
    const sonarBtn = $('btn-sonar-ping');

    if (previewEl) previewEl.classList.add('hidden');
    if (formEl) formEl.classList.remove('hidden');
    if (inputEl) {
      inputEl.disabled = false;
      inputEl.focus();
    }
    if (submitBtn) submitBtn.disabled = false;
    if (sonarBtn) sonarBtn.disabled = dive.sonarLeft <= 0 || dive.usedSonarThisPrompt;

    const total = dive.secondsPerPrompt;
    let lastTimestamp = performance.now();

    guessIntervalId = setInterval(function () {
      if (!appState.dive || appState.dive.phase !== 'guessing') {
        clearInterval(guessIntervalId);
        guessIntervalId = null;
        return;
      }

      const now = performance.now();
      const dt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      dive.remainingSeconds = Math.max(0, dive.remainingSeconds - dt);

      updateTimerRingUI(dive.remainingSeconds, total);

      const ceilSec = Math.ceil(dive.remainingSeconds);
      if (dive.remainingSeconds > 0 && dive.remainingSeconds <= 5 && ceilSec !== dive.lastDangerBeepSecond) {
        dive.lastDangerBeepSecond = ceilSec;
        const audio = getAudio();
        if (audio && typeof audio.playDangerTick === 'function') {
          audio.playDangerTick();
        }
      }

      if (dive.remainingSeconds <= 0) {
        clearInterval(guessIntervalId);
        guessIntervalId = null;
        handleTimeUp();
      }
    }, 100);
  }

  function handleSonarPing() {
    const dive = appState.dive;
    if (!dive || dive.phase !== 'guessing') return;
    if (dive.sonarLeft <= 0 || dive.usedSonarThisPrompt) return;

    const prompt = dive.prompts[dive.index];
    if (!prompt) return;

    dive.sonarLeft -= 1;
    dive.pureDive = false;
    dive.usedSonarThisPrompt = true;

    const audio = getAudio();
    if (audio && typeof audio.playSonar === 'function') {
      audio.playSonar();
    }

    const sonarCountEl = $('sonar-count');
    const sonarBtn = $('btn-sonar-ping');
    const hintBoxEl = $('dive-hint-box');
    const hintTextEl = $('dive-hint-text');

    if (sonarCountEl) sonarCountEl.textContent = String(dive.sonarLeft);
    if (sonarBtn) sonarBtn.disabled = true;
    if (hintTextEl) {
      hintTextEl.textContent = prompt.hint || 'Scan deeper frequencies beyond the obvious crowd picks.';
    }
    if (hintBoxEl) hintBoxEl.classList.remove('hidden');

    const inputEl = $('dive-answer-input');
    if (inputEl) inputEl.focus();
  }

  function triggerInputShake(feedbackMsg) {
    const feedbackEl = $('dive-input-feedback');
    const inputEl = $('dive-answer-input');
    const formEl = $('dive-input-form');
    const audio = getAudio();

    if (feedbackEl) feedbackEl.textContent = feedbackMsg || '';
    if (audio && typeof audio.playClick === 'function') audio.playClick();

    const target = inputEl || formEl;
    if (target) {
      target.classList.remove('shake');
      void target.offsetWidth;
      target.classList.add('shake');
      if (shakeTimeoutId) clearTimeout(shakeTimeoutId);
      shakeTimeoutId = setTimeout(function () {
        target.classList.remove('shake');
      }, 380);
    }
    if (inputEl) inputEl.focus();
  }

  function handleAnswerSubmit(e) {
    if (e) e.preventDefault();
    const dive = appState.dive;
    if (!dive) return;

    if (dive.phase === 'preview') {
      beginGuessingPhase();
      return;
    }
    if (dive.phase !== 'guessing') return;

    const inputEl = $('dive-answer-input');
    const rawVal = inputEl ? inputEl.value : '';
    const prompt = dive.prompts[dive.index];
    const matcher = getMatcher();

    if (!matcher || !prompt) return;
    const evalResult = matcher.evaluateAnswer(prompt, rawVal, null);

    if (evalResult.status === 'valid' && evalResult.answer) {
      if (guessIntervalId !== null) {
        clearInterval(guessIntervalId);
        guessIntervalId = null;
      }

      const tierId = evalResult.answer.tier || 'schooler';
      const tierInfo = getTierInfo(tierId);

      finishPrompt({
        promptId: prompt.id,
        promptText: prompt.prompt,
        category: prompt.category,
        answerText: evalResult.answer.text,
        tier: tierId,
        points: tierInfo.points,
        depth: tierInfo.depth,
        roast: evalResult.answer.roast || '',
        matchedVia: evalResult.matchedVia,
        correctedFrom: evalResult.correctedFrom
      });
    } else {
      triggerInputShake(evalResult.message);
    }
  }

  function handleTimeUp() {
    const dive = appState.dive;
    if (!dive || dive.phase !== 'guessing') return;
    const prompt = dive.prompts[dive.index];
    const missTier = getTierInfo('miss');

    finishPrompt({
      promptId: prompt ? prompt.id : 'unknown',
      promptText: prompt ? prompt.prompt : '',
      category: prompt ? prompt.category : 'general',
      answerText: 'Time Up',
      tier: 'miss',
      points: missTier.points,
      depth: missTier.depth,
      roast: '',
      matchedVia: null,
      correctedFrom: null
    });
  }

  function animateValueRoll(el, targetValue, prefix, suffix, durationMs) {
    if (!el) return;
    const target = Math.max(0, Number(targetValue) || 0);
    const reduced = document.body && document.body.classList.contains('reduced-motion');
    if (reduced || target === 0) {
      el.textContent = (prefix || '') + target.toLocaleString() + (suffix || '');
      return;
    }

    const start = performance.now();
    const dur = durationMs || 420;

    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(target * eased);
      el.textContent = (prefix || '') + val.toLocaleString() + (suffix || '');
      if (t < 1) {
        revealRollRafId = requestAnimationFrame(step);
      }
    }

    revealRollRafId = requestAnimationFrame(step);
  }

  function finishPrompt(resultObj) {
    const dive = appState.dive;
    if (!dive) return;

    dive.phase = 'reveal';
    lastRevealTimestamp = performance.now();
    dive.results.push(resultObj);
    dive.totalPoints += resultObj.points;
    dive.totalDepth += resultObj.depth;

    renderDiveProgress();

    const stageEl = $('dive-stage');
    const revealEl = $('dive-reveal-card');
    const tierBadgeEl = $('reveal-tier-badge');
    const answerTextEl = $('reveal-answer-text');
    const correctionEl = $('reveal-correction-note');
    const depthDeltaEl = $('reveal-depth-delta');
    const pointsDeltaEl = $('reveal-points-delta');
    const roastBoxEl = $('reveal-roast-box');
    const roastTextEl = $('reveal-roast-text');
    const buddyAvatarEl = $('reveal-buddy-avatar');
    const buddyQuoteEl = $('reveal-buddy-quote');
    const nextBtnEl = $('btn-next-prompt');
    const flightZoneEl = $('flight-zone-pill');
    const maneuverEl = $('flight-maneuver-tag');

    const cssTier = tierCssClass(resultObj.tier).replace(/^tier-/, '');

    if (stageEl) stageEl.classList.add('hidden');
    if (revealEl) {
      revealEl.classList.remove('hidden');
      clearRevealAnimations(revealEl);
      void revealEl.offsetWidth;
      revealEl.classList.add('reveal-anim-' + cssTier);
    }

    const tierInfo = getTierInfo(resultObj.tier);
    if (tierBadgeEl) {
      tierBadgeEl.className = 'tier-badge ' + tierCssClass(resultObj.tier);
      tierBadgeEl.innerHTML =
        icon(tierInfo.iconKey || ('tier_' + resultObj.tier)) +
        ' <span>' +
        escapeHtml(String(tierInfo.label || resultObj.tier).toUpperCase()) +
        '</span>';
    }

    if (answerTextEl) {
      answerTextEl.textContent =
        resultObj.tier === 'miss' ? 'Time Up — Signal Lost!' : resultObj.answerText;
    }

    if (correctionEl) {
      if (resultObj.matchedVia === 'fuzzy' && resultObj.correctedFrom) {
        correctionEl.textContent =
          'Matched "' + resultObj.correctedFrom + '" → "' + resultObj.answerText + '"';
        correctionEl.classList.remove('hidden');
      } else {
        correctionEl.classList.add('hidden');
      }
    }

    animateValueRoll(depthDeltaEl, resultObj.depth, '+', ' LY', 420);
    animateValueRoll(pointsDeltaEl, resultObj.points, '+', '', 420);

    if (roastBoxEl && roastTextEl) {
      if (resultObj.tier === 'too_clever' && resultObj.roast) {
        roastTextEl.textContent = resultObj.roast;
        roastBoxEl.classList.remove('hidden');
      } else {
        roastBoxEl.classList.add('hidden');
      }
    }

    const buddy = getEquippedBuddy();
    if (buddy) {
      if (buddyAvatarEl) {
        buddyAvatarEl.innerHTML = buddy.svg ? sizeSvgForSlot(buddy.svg, 42) : sizeSvgForSlot(icon('copilots'), 42);
      }
      if (buddyQuoteEl) {
        const pool = buddy.reactions && buddy.reactions[resultObj.tier];
        const quote = pickRandom(pool, 'Onward into the void!');
        buddyQuoteEl.textContent = '"' + quote + '"';
      }
    } else {
      if (buddyAvatarEl) buddyAvatarEl.innerHTML = sizeSvgForSlot(icon('copilots'), 42);
      if (buddyQuoteEl) buddyQuoteEl.textContent = '"Onward into the void!"';
    }

    const isLast = dive.index >= dive.prompts.length - 1;
    if (nextBtnEl) {
      nextBtnEl.innerHTML =
        '<span>' +
        (isLast ? 'Open Flight Recorder' : 'Next Sector') +
        '</span> ' +
        icon('arrowRight');
      nextBtnEl.focus();
    }

    // Flight trajectory, Canvas, Rail, HUD & Audio feedback
    const prevDepth = Math.max(0, dive.totalDepth - (Number(resultObj.depth) || 0));
    const newDepth = dive.totalDepth;

    if (global.ApogeeFlight && typeof global.ApogeeFlight.flyTo === 'function') {
      global.ApogeeFlight.flyTo({
        fromDepth: prevDepth,
        toDepth: newDepth,
        deltaDepth: resultObj.depth,
        tier: resultObj.tier
      });
    }

    const canvas = getCanvas();
    if (canvas) {
      if (typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(newDepth);
      }
      if (typeof canvas.triggerWarp === 'function') {
        canvas.triggerWarp(resultObj.tier);
      }
      if (resultObj.tier !== 'miss' && typeof canvas.triggerBurst === 'function') {
        canvas.triggerBurst(resultObj.tier);
      }
    }

    if (flightZoneEl) {
      const zoneInfo = canvas && typeof canvas.getZoneForDepth === 'function'
        ? canvas.getZoneForDepth(newDepth)
        : null;
      const zoneName = zoneInfo && zoneInfo.name ? String(zoneInfo.name).toUpperCase() : 'LAUNCH PAD';
      flightZoneEl.textContent = zoneName + ' // ' + formatMeters(newDepth);
    }

    if (maneuverEl) {
      maneuverEl.className = 'flight-maneuver-tag mono maneuver-' + cssTier;
      maneuverEl.textContent = TIER_MANEUVERS[resultObj.tier] || 'MANEUVER COMPLETE';
    }

    updateDepthRail(newDepth);
    updateHeaderHUD(null, newDepth);

    const audio = getAudio();
    if (audio) {
      if (resultObj.tier === 'miss' && typeof audio.playMiss === 'function') {
        audio.playMiss();
      } else if (typeof audio.playTier === 'function') {
        audio.playTier(resultObj.tier);
      }
    }

    // Auto-advance if enabled in settings
    const settings = getStorage().load().settings || {};
    if (settings.autoAdvance) {
      autoAdvanceTimeoutId = setTimeout(function () {
        advancePrompt();
      }, 2200);
    }
  }

  function advancePrompt() {
    const dive = appState.dive;
    if (!dive || dive.phase !== 'reveal') return;

    if (autoAdvanceTimeoutId !== null) {
      clearTimeout(autoAdvanceTimeoutId);
      autoAdvanceTimeoutId = null;
    }
    if (revealRollRafId !== null) {
      cancelAnimationFrame(revealRollRafId);
      revealRollRafId = null;
    }

    if (dive.index < dive.prompts.length - 1) {
      dive.index += 1;
      loadCurrentPrompt();
    } else {
      completeDive();
    }
  }

  function completeDive() {
    const dive = appState.dive;
    if (!dive) return;
    clearDiveTimers();

    const recordPayload = {
      mode: dive.mode === 'archive' ? 'daily' : dive.mode,
      dateKey: dive.dateKey,
      results: dive.results,
      totalPoints: dive.totalPoints,
      totalDepth: dive.totalDepth,
      pureDive: dive.pureDive
    };

    const outcome = getStorage().recordDive(recordPayload);

    const logData = {
      mode: dive.mode,
      dateKey: dive.dateKey,
      packId: dive.packId,
      modeLabel: dive.label,
      prompts: dive.prompts,
      results: dive.results,
      totalPoints: dive.totalPoints,
      totalDepth: dive.totalDepth,
      pureDive: dive.pureDive
    };

    appState.dive = null;
    renderDiveLog(logData);
    showView('log');

    if (outcome && Array.isArray(outcome.newlyUnlockedBuddies) && outcome.newlyUnlockedBuddies.length > 0) {
      openUnlockModal(outcome.newlyUnlockedBuddies);
    }
  }

  // -------------------------------------------------------------------------
  // Dive Log & Reveal the Trench
  // -------------------------------------------------------------------------

  function resolvePromptsForSavedLog(dateKey, results) {
    const allPrompts = getAllPromptsSafe();
    const scoring = getScoring();
    const dailySet =
      dateKey && scoring && typeof scoring.getDailyPrompts === 'function'
        ? scoring.getDailyPrompts(dateKey, allPrompts)
        : [];
    const byId = new Map();
    for (let i = 0; i < allPrompts.length; i++) {
      if (allPrompts[i] && allPrompts[i].id) {
        byId.set(allPrompts[i].id, allPrompts[i]);
      }
    }

    return (results || []).map(function (r, idx) {
      if (r && r.promptId && byId.has(r.promptId)) {
        return byId.get(r.promptId);
      }
      if (dailySet[idx]) return dailySet[idx];
      return {
        id: r ? r.promptId : 'p-' + idx,
        prompt: r ? r.promptText : 'Prompt ' + (idx + 1),
        category: r ? r.category : 'general',
        answers: []
      };
    });
  }

  function openSavedDailyLog(dateKey) {
    const state = getStorage().load();
    const entry = state.dailyHistory && state.dailyHistory[dateKey];
    if (!entry) {
      showToast('No saved flight log found for ' + dateKey + '.', 'warning');
      return;
    }

    const prompts = resolvePromptsForSavedLog(dateKey, entry.results);
    const todayKey = getScoring().getDateKey(0);

    renderDiveLog({
      mode: dateKey === todayKey ? 'daily' : 'archive',
      dateKey: dateKey,
      packId: null,
      modeLabel: dateKey === todayKey ? 'Daily Launch' : 'Flight Archive • ' + dateKey,
      prompts: prompts,
      results: entry.results || [],
      totalPoints: entry.totalPoints || 0,
      totalDepth: entry.totalDepth || 0,
      pureDive: Boolean(entry.pureDive)
    });

    showView('log');
  }

  function renderDiveLog(logData) {
    appState.lastLogData = logData;
    appState.activeTrenchTab = 0;

    const scoring = getScoring();
    const rank = scoring.getDiveRank(logData.totalPoints);
    const percentile = scoring.getPercentile(logData.totalPoints);
    const topPct = Math.max(1, 100 - percentile);

    const modeLabelEl = $('log-mode-label');
    const rankBadgeEl = $('log-rank-badge');
    const pureBadgeEl = $('log-pure-badge');
    const totalDepthEl = $('log-total-depth');
    const totalPointsEl = $('log-total-points');
    const percentileEl = $('log-percentile-text');
    const playAgainBtn = $('btn-play-again-pack');

    if (modeLabelEl) {
      modeLabelEl.textContent = String(logData.modeLabel || 'Mission').toUpperCase() + ' COMPLETE';
    }
    if (rankBadgeEl && rank) {
      rankBadgeEl.innerHTML = icon(rank.iconKey || 'crown') + ' <span>' + escapeHtml(rank.title) + '</span>';
    }
    if (pureBadgeEl) {
      pureBadgeEl.innerHTML = icon('blind') + ' <span>BLIND FLIGHT (No Scans)</span>';
      pureBadgeEl.classList.toggle('hidden', !logData.pureDive);
    }
    if (totalDepthEl) {
      totalDepthEl.textContent = formatMeters(logData.totalDepth);
    }
    if (totalPointsEl) {
      totalPointsEl.textContent = (logData.totalPoints || 0).toLocaleString() + ' pts';
    }
    if (percentileEl) {
      percentileEl.textContent = 'Top ' + topPct + '%';
    }
    if (playAgainBtn) {
      playAgainBtn.classList.toggle('hidden', logData.mode !== 'pack');
    }

    const canvas = getCanvas();
    if (canvas && typeof canvas.setTargetDepth === 'function') {
      canvas.setTargetDepth(logData.totalDepth || 0);
    }
    updateDepthRail(logData.totalDepth || 0);
    updateHeaderHUD(null, logData.totalDepth || 0);

    // Per-Prompt Breakdown
    const listEl = $('log-prompt-list');
    if (listEl) {
      const results = logData.results || [];
      listEl.innerHTML = results
        .map(function (r, idx) {
          const tierInfo = getTierInfo(r.tier);
          const barPct = Math.max(0, Math.min(100, ((Number(r.depth) || 0) / 1000) * 100));
          const ansDisplay = r.tier === 'miss' ? 'Time Up (Signal Lost)' : r.answerText || '—';
          return (
            '<div class="log-prompt-row">' +
            '  <div class="log-prompt-info">' +
            '    <div class="log-prompt-title">' + (idx + 1) + '. ' + escapeHtml(r.promptText) + '</div>' +
            '    <div class="log-prompt-answer">' + escapeHtml(ansDisplay) + '</div>' +
            '  </div>' +
            '  <div class="log-depth-bar-track" aria-hidden="true">' +
            '    <div class="log-depth-bar-fill" style="width:' + barPct.toFixed(1) + '%;background:' + escapeHtml(tierInfo.color) + ';"></div>' +
            '  </div>' +
            '  <div class="log-prompt-meta">' +
            '    <span class="tier-badge ' + tierCssClass(r.tier) + '">' + icon(tierInfo.iconKey || ('tier_' + r.tier)) + ' ' + escapeHtml(tierInfo.label) + '</span>' +
            '    <strong class="mono" style="display:inline-flex;align-items:center;gap:4px;">' + icon('altitude') + ' +' + formatMeters(r.depth || 0) + '</strong>' +
            '  </div>' +
            '</div>'
          );
        })
        .join('');
    }

    renderTrenchTabs();
    renderTrenchPanel(0);
  }

  function renderTrenchTabs() {
    const tabsEl = $('trench-tabs');
    const logData = appState.lastLogData;
    if (!tabsEl || !logData) return;

    const results = logData.results || [];
    tabsEl.innerHTML = results
      .map(function (_, idx) {
        const active = idx === appState.activeTrenchTab;
        return (
          '<button type="button" role="tab" aria-selected="' + active + '" class="trench-tab' + (active ? ' active' : '') + '" data-trench-idx="' + idx + '">' +
          'Sector ' + (idx + 1) +
          '</button>'
        );
      })
      .join('');
  }

  function renderTrenchPanel(idx) {
    const bodyEl = $('trench-answers-body');
    const logData = appState.lastLogData;
    if (!bodyEl || !logData) return;

    const prompt = (logData.prompts || [])[idx];
    const result = (logData.results || [])[idx];
    if (!prompt) {
      bodyEl.innerHTML = '<p class="section-subtitle">Prompt details unavailable.</p>';
      return;
    }

    const userAnswerText = result && result.tier !== 'miss' ? result.answerText : '';
    const userNorm = normalizeTextSafe(userAnswerText);
    const scoring = getScoring();
    const breakdown =
      scoring && typeof scoring.getCrowdBreakdown === 'function'
        ? scoring.getCrowdBreakdown(prompt, userAnswerText)
        : [];

    const pctByNorm = new Map();
    for (let i = 0; i < breakdown.length; i++) {
      pctByNorm.set(normalizeTextSafe(breakdown[i].text), breakdown[i].pct);
    }

    const answers = Array.isArray(prompt.answers) ? prompt.answers : [];
    const grouped = {};
    for (let i = 0; i < TIER_DISPLAY_ORDER.length; i++) {
      grouped[TIER_DISPLAY_ORDER[i]] = [];
    }
    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || !ans.text) continue;
      const tid = grouped[ans.tier] ? ans.tier : 'schooler';
      grouped[tid].push(ans);
    }

    const headerHtml =
      '<div class="trench-prompt-summary">' +
      '  <strong>' + escapeHtml(prompt.prompt) + '</strong>' +
      '</div>';

    const groupsHtml = TIER_DISPLAY_ORDER.map(function (tierId) {
      const list = grouped[tierId] || [];
      if (list.length === 0) return '';
      const tierInfo = getTierInfo(tierId);

      const chipsHtml = list
        .map(function (ans) {
          const norm = normalizeTextSafe(ans.text);
          const isUser = Boolean(userNorm && norm === userNorm);
          const crowdPct = pctByNorm.get(norm);
          const pctLabel = crowdPct != null ? ' • ' + crowdPct + '%' : '';
          return (
            '<span class="trench-answer-chip' + (isUser ? ' user-pick' : '') + '"' + (isUser ? ' style="display:inline-flex;align-items:center;gap:5px;"' : '') + '>' +
            (isUser ? icon('check') + ' ' : '') +
            escapeHtml(ans.text) +
            (pctLabel ? '<span class="mono" style="opacity:0.8;">' + escapeHtml(pctLabel) + '</span>' : '') +
            '</span>'
          );
        })
        .join('');

      return (
        '<div class="trench-tier-group">' +
        '  <div class="trench-tier-header">' +
        '    <span class="tier-badge ' + tierCssClass(tierId) + '">' + icon(tierInfo.iconKey || ('tier_' + tierId)) + ' ' + escapeHtml(tierInfo.label) + '</span>' +
        '    <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">+' + formatMeters(tierInfo.depth) + ' • ' + list.length + (list.length === 1 ? ' answer' : ' answers') + '</span>' +
        '  </div>' +
        '  <div class="trench-chip-list">' + chipsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    bodyEl.innerHTML = headerHtml + groupsHtml;
  }

  function copyShareText() {
    const logData = appState.lastLogData;
    if (!logData) return;

    const scoring = getScoring();
    const shareText = scoring.generateShareText({
      modeLabel: logData.modeLabel,
      dateKey: logData.dateKey,
      results: logData.results,
      totalPoints: logData.totalPoints,
      totalDepth: logData.totalDepth,
      pureDive: logData.pureDive
    });

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(shareText)
        .then(function () {
          showToast('Flight Recorder telemetry copied to clipboard!', 'success');
        })
        .catch(function () {
          fallbackCopyText(shareText);
        });
    } else {
      fallbackCopyText(shareText);
    }
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Flight Recorder telemetry copied to clipboard!', 'success');
    } catch (e) {
      showToast('Unable to copy automatically.', 'warning');
    }
  }

  // -------------------------------------------------------------------------
  // Dive Buddies View
  // -------------------------------------------------------------------------

  function renderBuddiesView(stateOverride) {
    const state = stateOverride || getStorage().load();
    const buddies = getBuddiesList();
    const unlockedSet = new Set(state.unlockedBuddies || []);
    const countEl = $('buddies-unlocked-count');
    const gridEl = $('buddies-grid');

    if (countEl) {
      countEl.textContent = unlockedSet.size + ' / ' + buddies.length;
    }
    if (!gridEl) return;

    gridEl.innerHTML = buddies
      .map(function (b) {
        const isUnlocked = unlockedSet.has(b.id);
        const isEquipped = state.equippedBuddy === b.id;
        const cardClass =
          'buddy-card' + (isEquipped ? ' equipped' : '') + (isUnlocked ? '' : ' locked');

        const actionHtml = isUnlocked
          ? isEquipped
            ? '<button type="button" class="btn btn-secondary btn-sm" disabled>' + icon('check') + ' <span>Assigned</span></button>'
            : '<button type="button" class="btn btn-primary btn-sm" data-equip-buddy="' + escapeHtml(b.id) + '">Assign Co-Pilot</button>'
          : '<span class="pill" style="background:rgba(255,255,255,0.06);color:var(--text-muted);">' + icon('lock') + ' <span>Locked</span></span>';

        return (
          '<article class="' + cardClass + '" data-buddy-card="' + escapeHtml(b.id) + '">' +
          '  <div class="buddy-card-top">' +
          '    <div class="buddy-avatar" data-buddy-voice="' + escapeHtml(b.id) + '" title="Click to ping ' + escapeHtml(b.name) + '">' +
          (b.svg ? sizeSvgForSlot(b.svg, 44) : sizeSvgForSlot(icon('copilots'), 44)) +
          '    </div>' +
          '    <div style="min-width:0;">' +
          '      <span class="pill" style="color:' + escapeHtml(b.color || 'var(--accent-amber)') + ';border-color:var(--seam-strong);background:var(--bg-recessed);margin-bottom:4px;">' + escapeHtml(b.rarity || 'Co-Pilot') + '</span>' +
          '      <h3 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;color:var(--text-primary);line-height:1.2;">' + escapeHtml(b.name) + '</h3>' +
          '      <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">' + escapeHtml(b.species) + '</p>' +
          '    </div>' +
          '  </div>' +
          '  <p class="buddy-perk">' + escapeHtml(b.unlockText || '') + '</p>' +
          '  <div class="mono" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid var(--seam);font-size:0.74rem;color:var(--text-muted);">' +
          '    <span>' + (isUnlocked ? 'PING AVATAR' : 'MILESTONE REQUIRED') + '</span>' +
          actionHtml +
          '  </div>' +
          '</article>'
        );
      })
      .join('');
  }

  // -------------------------------------------------------------------------
  // Stats / Logbook View & 7-Day Archive Rendering
  // -------------------------------------------------------------------------

  function renderStatsView(stateOverride) {
    const state = stateOverride || getStorage().load();
    const stats = state.stats || {};
    const kpiEl = $('stats-kpi-grid');
    const tierBarsEl = $('stats-tier-bars');
    const pufferCardEl = $('stats-puffer-card');
    const archiveGridEl = $('stats-archive-grid');

    if (kpiEl) {
      const singularityLabel = getTierInfo('krillion').label;
      const kpis = [
        { label: 'Total Missions', iconKey: 'launchpad', value: (stats.totalDives || 0).toLocaleString() },
        { label: 'Peak Altitude', iconKey: 'altitude', value: formatMeters(stats.bestDepth || 0) },
        { label: 'Total Ascended', iconKey: 'arrowUp', value: formatMeters(stats.totalMeters || 0) },
        { label: 'Launch Streak', iconKey: 'streak', value: (stats.currentStreak || 0) + ' (Max ' + (stats.maxStreak || 0) + ')' },
        { label: singularityLabel + ' Hits', iconKey: 'tier_krillion', value: String(stats.krillionsFound || 0) },
        { label: 'Blind Flights', iconKey: 'blind', value: String(stats.pureDives || 0) }
      ];
      kpiEl.innerHTML = kpis
        .map(function (k) {
          return (
            '<div class="kpi-card">' +
            '  <div class="kpi-label">' + icon(k.iconKey) + ' <span>' + escapeHtml(k.label) + '</span></div>' +
            '  <div class="kpi-value">' + escapeHtml(k.value) + '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    if (tierBarsEl) {
      const counts = stats.tierCounts || {};
      const maxCount = Math.max(
        1,
        STATS_TIER_ORDER.reduce(function (m, tid) {
          return Math.max(m, Number(counts[tid]) || 0);
        }, 0)
      );

      tierBarsEl.innerHTML = STATS_TIER_ORDER.map(function (tid) {
        const tierInfo = getTierInfo(tid);
        const count = Number(counts[tid]) || 0;
        const widthPct = Math.round((count / maxCount) * 100);
        return (
          '<div class="tier-bar-row">' +
          '  <span class="tier-badge ' + tierCssClass(tid) + '">' + icon(tierInfo.iconKey || ('tier_' + tid)) + ' ' + escapeHtml(tierInfo.label) + '</span>' +
          '  <div class="tier-bar-track">' +
          '    <div class="tier-bar-fill" style="width:' + widthPct + '%;background:' + escapeHtml(tierInfo.color) + ';"></div>' +
          '  </div>' +
          '  <span class="mono" style="text-align:right;font-weight:700;">' + count + '</span>' +
          '</div>'
        );
      }).join('');
    }

    if (pufferCardEl) {
      const matches = stats.pufferMatches || 0;
      const wins = stats.pufferWins || 0;
      const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
      pufferCardEl.innerHTML =
        '<div class="log-stat-chip"><span class="metric-label">DUEL RATING</span><strong class="mono">' + (stats.pufferElo || 1200) + '</strong></div>' +
        '<div class="log-stat-chip"><span class="metric-label">VICTORIES</span><strong class="mono">' + wins + ' / ' + matches + '</strong></div>' +
        '<div class="log-stat-chip"><span class="metric-label">WIN RATE</span><strong class="mono">' + winRate + '%</strong></div>';
    }

    if (archiveGridEl) {
      archiveGridEl.innerHTML = buildArchiveCardsHtml(state);
    }
  }

  function buildArchiveCardsHtml(state) {
    const scoring = getScoring();
    const cards = [];
    for (let offset = 0; offset >= -6; offset--) {
      const dateKey = scoring.getDateKey(offset);
      const record = state.dailyHistory && state.dailyHistory[dateKey];
      const completed = Boolean(record);
      const label = formatDateDisplay(dateKey, offset);

      cards.push(
        '<div class="archive-day-card' + (completed ? ' completed' : '') + '">' +
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
        '    <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(dateKey) + '</span>' +
        (completed
          ? '    <span style="color:var(--accent-emerald);display:inline-flex;" title="Completed">' + icon('check') + '</span>'
          : '    <span style="color:var(--text-muted);display:inline-flex;" title="Uncharted">' + icon('scan') + '</span>') +
        '  </div>' +
        '  <strong style="font-size:0.92rem;">' + escapeHtml(label) + '</strong>' +
        (completed
          ? '  <div class="mono" style="display:inline-flex;align-items:center;gap:5px;color:var(--accent-amber);font-weight:700;">' + icon('altitude') + ' ' + formatMeters(record.totalDepth) + '</div>' +
            '  <button type="button" class="btn btn-secondary btn-sm" data-archive-view="' + escapeHtml(dateKey) + '">View Flight Recorder</button>'
          : '  <div style="font-size:0.82rem;color:var(--text-secondary);">Uncharted</div>' +
            '  <button type="button" class="btn btn-primary btn-sm" data-archive-play="' + escapeHtml(dateKey) + '">Launch Day ' + icon('arrowRight') + '</button>') +
        '</div>'
      );
    }
    return cards.join('');
  }

  // -------------------------------------------------------------------------
  // Modals (How to Play, Settings, 7-Day Archive, Buddy Unlock)
  // -------------------------------------------------------------------------

  function openModal(modalId) {
    const backdrop = $('modal-backdrop');
    const dialog = $(modalId);
    if (!backdrop || !dialog) return;

    const allDialogs = backdrop.querySelectorAll('.modal-dialog');
    for (let i = 0; i < allDialogs.length; i++) {
      allDialogs[i].classList.remove('active');
    }

    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    dialog.classList.add('active');
    appState.activeModalId = modalId;

    if (modalId === 'modal-archive') {
      const listEl = $('archive-modal-list');
      if (listEl) {
        listEl.innerHTML = buildArchiveCardsHtml(getStorage().load());
      }
    } else if (modalId === 'modal-settings') {
      applySettings(getStorage().load().settings);
      disarmResetButton();
    }
  }

  function closeModal() {
    const backdrop = $('modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    const allDialogs = backdrop.querySelectorAll('.modal-dialog');
    for (let i = 0; i < allDialogs.length; i++) {
      allDialogs[i].classList.remove('active');
    }
    appState.activeModalId = null;
    disarmResetButton();
  }

  function openUnlockModal(newlyUnlockedBuddies) {
    const listEl = $('unlock-modal-list');
    if (!listEl || !Array.isArray(newlyUnlockedBuddies) || newlyUnlockedBuddies.length === 0) return;

    listEl.innerHTML = newlyUnlockedBuddies
      .map(function (b) {
        return (
          '<div class="buddy-card equipped">' +
          '  <div class="buddy-card-top">' +
          '    <div class="buddy-avatar">' + (b.svg ? sizeSvgForSlot(b.svg, 44) : sizeSvgForSlot(icon('copilots'), 44)) + '</div>' +
          '    <div style="min-width:0;">' +
          '      <span class="pill" style="color:' + escapeHtml(b.color || 'var(--accent-amber)') + ';border-color:var(--seam-strong);background:var(--bg-recessed);margin-bottom:4px;">' + escapeHtml(b.rarity || 'Unlocked') + '</span>' +
          '      <h3 style="font-family:var(--font-display);font-size:1.05rem;font-weight:700;color:var(--text-primary);line-height:1.2;">' + escapeHtml(b.name) + ' • ' + escapeHtml(b.species) + '</h3>' +
          '      <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:3px;">' + escapeHtml(b.unlockText || '') + '</p>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    const audio = getAudio();
    if (audio && typeof audio.playUnlock === 'function') {
      audio.playUnlock();
    }
    openModal('modal-unlock');
  }

  function disarmResetButton() {
    resetConfirmArmed = false;
    if (resetConfirmTimeoutId !== null) {
      clearTimeout(resetConfirmTimeoutId);
      resetConfirmTimeoutId = null;
    }
    const btn = $('btn-reset-data');
    if (btn) btn.textContent = 'Reset Data';
  }

  function handleResetDataClick() {
    const btn = $('btn-reset-data');
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      if (btn) btn.textContent = 'Click Again to Confirm';
      resetConfirmTimeoutId = setTimeout(disarmResetButton, 4000);
      return;
    }

    disarmResetButton();
    const fresh = getStorage().resetData();
    applySettings(fresh.settings);
    closeModal();
    showView('home');
    showToast('Mission telemetry reset to launchpad defaults.', 'warning');
  }

  // -------------------------------------------------------------------------
  // Puffer Party Completion Handler
  // -------------------------------------------------------------------------

  function handlePufferComplete(matchResult) {
    const outcome = getStorage().recordPufferMatch(matchResult || {});
    const state = outcome ? outcome.state : getStorage().load();
    updateHeaderHUD(state);

    const eloEl = $('home-puffer-elo');
    if (eloEl) eloEl.textContent = String(state.stats.pufferElo || 1200);

    if (outcome && Array.isArray(outcome.newlyUnlockedBuddies) && outcome.newlyUnlockedBuddies.length > 0) {
      openUnlockModal(outcome.newlyUnlockedBuddies);
    }
    return outcome;
  }

  // -------------------------------------------------------------------------
  // Dive Launch Helpers
  // -------------------------------------------------------------------------

  function launchDailyOrArchive(dateKey) {
    const scoring = getScoring();
    const todayKey = scoring.getDateKey(0);
    const allPrompts = getAllPromptsSafe();
    const prompts = scoring.getDailyPrompts(dateKey, allPrompts);
    const isToday = dateKey === todayKey;

    if (getStorage().hasCompletedDaily(dateKey)) {
      openSavedDailyLog(dateKey);
      return;
    }

    startDive({
      mode: isToday ? 'daily' : 'archive',
      dateKey: dateKey,
      packId: null,
      prompts: prompts,
      label: isToday ? 'Daily Launch' : 'Flight Log • ' + dateKey
    });
  }

  function launchPackDive(packId) {
    const scoring = getScoring();
    const pack = (scoring.PACKS || []).find((p) => p.id === packId) || scoring.PACKS[0];
    const allPrompts = getAllPromptsSafe();
    const prompts = scoring.getPackPrompts(pack.id, 7, allPrompts);

    startDive({
      mode: 'pack',
      dateKey: null,
      packId: pack.id,
      prompts: prompts,
      label: pack.title
    });
  }

  // -------------------------------------------------------------------------
  // Event Wiring
  // -------------------------------------------------------------------------

  function wireEvents() {
    // One-time audio unlock on first user interaction
    document.addEventListener('click', handleFirstGesture, { once: true });
    document.addEventListener('keydown', handleFirstGesture, { once: true });

    // Brand home & primary nav
    const brandBtn = $('brand-home-btn');
    if (brandBtn) {
      brandBtn.addEventListener('click', function () {
        showView('home');
      });
    }

    const navTabs = document.querySelectorAll('.primary-nav .nav-tab');
    for (let i = 0; i < navTabs.length; i++) {
      navTabs[i].addEventListener('click', function () {
        const view = this.getAttribute('data-view');
        if (view) showView(view);
      });
    }

    // Home buttons
    const btnStartDaily = $('btn-start-daily');
    if (btnStartDaily) {
      btnStartDaily.addEventListener('click', function () {
        launchDailyOrArchive(getScoring().getDateKey(0));
      });
    }

    const btnViewDailyLog = $('btn-view-daily-log');
    if (btnViewDailyLog) {
      btnViewDailyLog.addEventListener('click', function () {
        openSavedDailyLog(getScoring().getDateKey(0));
      });
    }

    const btnOpenArchive = $('btn-open-archive');
    if (btnOpenArchive) {
      btnOpenArchive.addEventListener('click', function () {
        openModal('modal-archive');
      });
    }

    const btnPatBuddy = $('btn-pat-buddy');
    if (btnPatBuddy) {
      btnPatBuddy.addEventListener('click', patHomeBuddy);
    }

    const btnChangeBuddy = $('btn-change-buddy');
    if (btnChangeBuddy) {
      btnChangeBuddy.addEventListener('click', function () {
        showView('buddies');
      });
    }

    const btnGoPuffer = $('btn-go-puffer');
    if (btnGoPuffer) {
      btnGoPuffer.addEventListener('click', function () {
        showView('puffer');
      });
    }

    // Pace selector
    const paceSelector = $('pace-selector');
    if (paceSelector) {
      paceSelector.addEventListener('click', function (e) {
        const btn = e.target.closest('.pace-pill');
        if (!btn) return;
        const pace = btn.getAttribute('data-pace');
        if (PACE_SECONDS[pace]) {
          appState.selectedPace = pace;
          const pills = paceSelector.querySelectorAll('.pace-pill');
          for (let i = 0; i < pills.length; i++) {
            pills[i].classList.toggle('active', pills[i] === btn);
          }
          const audio = getAudio();
          if (audio && typeof audio.playClick === 'function') audio.playClick();
        }
      });
    }

    // Pack grid delegation
    const packGrid = $('pack-grid');
    if (packGrid) {
      packGrid.addEventListener('click', function (e) {
        const card = e.target.closest('.pack-card');
        if (!card) return;
        const packId = card.getAttribute('data-pack-id');
        if (packId) launchPackDive(packId);
      });
    }

    // Active Dive controls
    const previewOverlay = $('dive-preview-overlay');
    if (previewOverlay) {
      previewOverlay.addEventListener('click', function () {
        if (appState.dive && appState.dive.phase === 'preview') {
          beginGuessingPhase();
        }
      });
    }

    const diveForm = $('dive-input-form');
    if (diveForm) {
      diveForm.addEventListener('submit', handleAnswerSubmit);
    }

    const diveAnswerInput = $('dive-answer-input');
    if (diveAnswerInput) {
      diveAnswerInput.addEventListener('input', function () {
        if (appState.dive && appState.dive.phase === 'guessing') {
          if (global.ApogeeFlight && typeof global.ApogeeFlight.pulseTyping === 'function') {
            global.ApogeeFlight.pulseTyping();
          }
        }
      });
    }

    const btnSonar = $('btn-sonar-ping');
    if (btnSonar) {
      btnSonar.addEventListener('click', handleSonarPing);
    }

    const btnNextPrompt = $('btn-next-prompt');
    if (btnNextPrompt) {
      btnNextPrompt.addEventListener('click', advancePrompt);
    }

    const btnQuitDive = $('btn-quit-dive');
    if (btnQuitDive) {
      btnQuitDive.addEventListener('click', function () {
        clearDiveTimers();
        appState.dive = null;
        showView('home');
      });
    }

    // Dive Log controls
    const btnCopyShare = $('btn-copy-share');
    if (btnCopyShare) {
      btnCopyShare.addEventListener('click', copyShareText);
    }

    const btnPlayAgainPack = $('btn-play-again-pack');
    if (btnPlayAgainPack) {
      btnPlayAgainPack.addEventListener('click', function () {
        if (appState.lastLogData && appState.lastLogData.packId) {
          launchPackDive(appState.lastLogData.packId);
        } else {
          launchPackDive('all');
        }
      });
    }

    const btnLogHome = $('btn-log-home');
    if (btnLogHome) {
      btnLogHome.addEventListener('click', function () {
        showView('home');
      });
    }

    const trenchTabs = $('trench-tabs');
    if (trenchTabs) {
      trenchTabs.addEventListener('click', function (e) {
        const tab = e.target.closest('.trench-tab');
        if (!tab) return;
        const idx = Number(tab.getAttribute('data-trench-idx'));
        if (Number.isFinite(idx)) {
          appState.activeTrenchTab = idx;
          renderTrenchTabs();
          renderTrenchPanel(idx);
        }
      });
    }

    // Buddies Grid delegation
    const buddiesGrid = $('buddies-grid');
    if (buddiesGrid) {
      buddiesGrid.addEventListener('click', function (e) {
        const equipBtn = e.target.closest('[data-equip-buddy]');
        if (equipBtn) {
          const buddyId = equipBtn.getAttribute('data-equip-buddy');
          const nextState = getStorage().equipBuddy(buddyId);
          const buddy = getBuddyById(buddyId);
          const canvas = getCanvas();
          if (canvas && typeof canvas.setBuddy === 'function') {
            canvas.setBuddy(buddy);
          }
          const audio = getAudio();
          if (audio && typeof audio.playBubble === 'function') audio.playBubble();
          renderBuddiesView(nextState);
          updateDepthRail(appState.railDepth, nextState);
          showToast((buddy ? buddy.name : 'Co-Pilot') + ' is now riding your altitude gauge!', 'success');
          return;
        }

        const voiceEl = e.target.closest('[data-buddy-voice]');
        if (voiceEl) {
          const buddyId = voiceEl.getAttribute('data-buddy-voice');
          const buddy = getBuddyById(buddyId);
          const audio = getAudio();
          if (audio && typeof audio.playBubble === 'function') audio.playBubble();
          if (buddy) {
            const quote = pickRandom(buddy.reactions && buddy.reactions.idle, 'Telemetry nominal!');
            showToast(buddy.name + ': "' + quote + '"');
          }
        }
      });
    }

    // Archive delegation (both modal & stats view)
    function handleArchiveGridClick(e) {
      const playBtn = e.target.closest('[data-archive-play]');
      if (playBtn) {
        const dateKey = playBtn.getAttribute('data-archive-play');
        closeModal();
        if (dateKey) launchDailyOrArchive(dateKey);
        return;
      }
      const viewBtn = e.target.closest('[data-archive-view]');
      if (viewBtn) {
        const dateKey = viewBtn.getAttribute('data-archive-view');
        closeModal();
        if (dateKey) openSavedDailyLog(dateKey);
      }
    }

    const archiveModalList = $('archive-modal-list');
    if (archiveModalList) archiveModalList.addEventListener('click', handleArchiveGridClick);

    const statsArchiveGrid = $('stats-archive-grid');
    if (statsArchiveGrid) statsArchiveGrid.addEventListener('click', handleArchiveGridClick);

    // Header Modals
    const howBtn = $('hud-how-btn');
    if (howBtn) {
      howBtn.addEventListener('click', function () {
        openModal('modal-how-to-play');
      });
    }

    const settingsBtn = $('hud-settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', function () {
        openModal('modal-settings');
      });
    }

    // Settings checkboxes
    function wireSettingToggle(elId, settingKey) {
      const el = $(elId);
      if (!el) return;
      el.addEventListener('change', function () {
        const patch = {};
        patch[settingKey] = Boolean(el.checked);
        const updated = getStorage().updateSettings(patch);
        applySettings(updated.settings);
      });
    }

    wireSettingToggle('setting-sound', 'soundEnabled');
    wireSettingToggle('setting-ambient', 'ambientEnabled');
    wireSettingToggle('setting-auto-advance', 'autoAdvance');
    wireSettingToggle('setting-reduced-motion', 'reducedMotion');

    const btnResetData = $('btn-reset-data');
    if (btnResetData) {
      btnResetData.addEventListener('click', handleResetDataClick);
    }

    // Modal close triggers
    const backdrop = $('modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
          closeModal();
        }
      });
    }

    // Global keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && appState.activeModalId) {
        closeModal();
        return;
      }

      if (appState.activeModalId || appState.currentView !== 'dive' || !appState.dive) {
        return;
      }

      if (appState.dive.phase === 'preview' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        beginGuessingPhase();
      } else if (
        appState.dive.phase === 'reveal' &&
        e.key === 'Enter' &&
        performance.now() - lastRevealTimestamp > 220
      ) {
        e.preventDefault();
        advancePrompt();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Bootstrap
  // -------------------------------------------------------------------------

  function init() {
    normalizeBuddyUnlockBridge();

    const storage = getStorage();
    const state = storage.load();
    applySettings(state.settings);

    const bestDepth = (state && state.stats && state.stats.bestDepth) || 0;
    const canvas = getCanvas();
    const canvasEl = $('ocean-canvas');
    if (canvas && typeof canvas.init === 'function') {
      canvas.init(canvasEl);
      if (typeof canvas.setBuddy === 'function') {
        canvas.setBuddy(getEquippedBuddy(state));
      }
      if (typeof canvas.setTargetDepth === 'function') {
        canvas.setTargetDepth(bestDepth);
      }
    }

    if (global.ApogeeFlight && typeof global.ApogeeFlight.init === 'function') {
      global.ApogeeFlight.init($('flight-canvas'));
      if (typeof global.ApogeeFlight.setReducedMotion === 'function') {
        global.ApogeeFlight.setReducedMotion(Boolean(state.settings && state.settings.reducedMotion));
      }
      if (appState.currentView !== 'dive' && typeof global.ApogeeFlight.pause === 'function') {
        global.ApogeeFlight.pause();
      }
    }

    const puffer = getPuffer();
    const pufferRoot = $('puffer-root');
    if (puffer && typeof puffer.init === 'function' && pufferRoot) {
      puffer.init(pufferRoot, {
        onExit: function () {
          showView('home');
        },
        onMatchComplete: handlePufferComplete,
        onToast: showToast
      });
    }

    wireEvents();
    startResetClock();
    updateHeaderHUD(state);
    updateDepthRail(bestDepth, state);
    renderHomeView(state);
  }

  function handleBeforeUnload() {
    stopResetClock();
    clearDiveTimers();
    if (patTimeoutId !== null) {
      clearTimeout(patTimeoutId);
      patTimeoutId = null;
    }
    if (resetConfirmTimeoutId !== null) {
      clearTimeout(resetConfirmTimeoutId);
      resetConfirmTimeoutId = null;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  global.addEventListener('beforeunload', handleBeforeUnload);

  global.KrillionApp = {
    init: init,
    showView: showView,
    startDive: startDive,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal
  };
})(window);
