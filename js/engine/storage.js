(function (global) {
  'use strict';

  global.KrillionEngine = global.KrillionEngine || {};

  const STORAGE_KEY = 'apogee_v1';
  let memoryFallback = null;

  function createDefaultState() {
    return {
      stats: {
        totalDives: 0,
        totalMeters: 0,
        bestDepth: 0,
        currentStreak: 0,
        maxStreak: 0,
        lastDailyDate: null,
        krillionsFound: 0,
        deepCutsFound: 0,
        tooCleversHit: 0,
        pureDives: 0,
        pufferWins: 0,
        pufferMatches: 0,
        pufferElo: 1200,
        tierCounts: {
          miss: 0,
          plankton: 0,
          too_clever: 0,
          schooler: 0,
          rare: 0,
          deep_cut: 0,
          krillion: 0
        }
      },
      dailyHistory: {},
      unlockedBuddies: ['lumen-drone'],
      equippedBuddy: 'lumen-drone',
      settings: {
        soundEnabled: true,
        ambientEnabled: false,
        autoAdvance: false,
        reducedMotion: false
      }
    };
  }

  function mergeWithDefaults(parsed) {
    const def = createDefaultState();
    if (!parsed || typeof parsed !== 'object') return def;

    const rawStats = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};
    const rawTiers = rawStats.tierCounts && typeof rawStats.tierCounts === 'object' ? rawStats.tierCounts : {};
    const rawSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};

    const merged = {
      stats: Object.assign({}, def.stats, rawStats, {
        tierCounts: Object.assign({}, def.stats.tierCounts, rawTiers)
      }),
      dailyHistory:
        parsed.dailyHistory && typeof parsed.dailyHistory === 'object' && !Array.isArray(parsed.dailyHistory)
          ? Object.assign({}, parsed.dailyHistory)
          : {},
      unlockedBuddies: Array.isArray(parsed.unlockedBuddies)
        ? Array.from(new Set(['lumen-drone'].concat(parsed.unlockedBuddies)))
        : def.unlockedBuddies.slice(),
      equippedBuddy:
        typeof parsed.equippedBuddy === 'string' && parsed.equippedBuddy
          ? parsed.equippedBuddy
          : def.equippedBuddy,
      settings: Object.assign({}, def.settings, rawSettings)
    };

    if (!merged.unlockedBuddies.includes(merged.equippedBuddy)) {
      merged.equippedBuddy = 'lumen-drone';
    }

    return merged;
  }

  function load() {
    try {
      if (global.localStorage) {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const merged = mergeWithDefaults(parsed);
          memoryFallback = merged;
          return merged;
        }
      }
    } catch (e) {
      // Storage restricted or corrupt; fall back cleanly
    }

    if (memoryFallback) {
      return mergeWithDefaults(memoryFallback);
    }

    return createDefaultState();
  }

  function save(state) {
    const cleanState = mergeWithDefaults(state);
    memoryFallback = cleanState;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanState));
      }
    } catch (e) {
      // Ignore quota/security errors in restricted modes
    }
    return cleanState;
  }

  function getDateKeySafe(offsetDays) {
    if (global.KrillionEngine.Scoring && typeof global.KrillionEngine.Scoring.getDateKey === 'function') {
      return global.KrillionEngine.Scoring.getDateKey(offsetDays);
    }
    const d = new Date();
    d.setDate(d.getDate() + (Number(offsetDays) || 0));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getStatValue(stats, statName) {
    if (!stats || !statName) return 0;
    if (Object.prototype.hasOwnProperty.call(stats, statName)) {
      return Number(stats[statName]) || 0;
    }
    if (stats.tierCounts && Object.prototype.hasOwnProperty.call(stats.tierCounts, statName)) {
      return Number(stats.tierCounts[statName]) || 0;
    }
    return 0;
  }

  function checkConditionRule(rule, state) {
    if (!rule) return false;
    if (typeof rule === 'function') {
      try {
        return Boolean(rule(state.stats, state));
      } catch (e) {
        return false;
      }
    }
    if (typeof rule === 'object') {
      if (rule.type === 'default' || rule.unlockedByDefault) return true;
      const statKey = rule.stat || rule.key || rule.field;
      const threshold =
        rule.min != null
          ? rule.min
          : rule.target != null
          ? rule.target
          : rule.value != null
          ? rule.value
          : rule.count != null
          ? rule.count
          : 1;
      if (statKey) {
        return getStatValue(state.stats, statKey) >= Number(threshold);
      }
    }
    return false;
  }

  function isBuddyUnlocked(buddy, state) {
    if (!buddy || !buddy.id) return false;
    if (buddy.id === 'lumen-drone' || buddy.unlockedByDefault) return true;

    const stats = (state && state.stats) || {};
    if (typeof buddy.checkUnlock === 'function' || typeof buddy.isUnlocked === 'function') {
      try {
        return Boolean(
          typeof buddy.checkUnlock === 'function'
            ? buddy.checkUnlock(stats, state)
            : buddy.isUnlocked(stats, state)
        );
      } catch (e) {
        return false;
      }
    }

    const fnCandidates = [buddy.unlockCondition, buddy.condition, buddy.check, buddy.unlockRule];
    for (let i = 0; i < fnCandidates.length; i++) {
      if (typeof fnCandidates[i] === 'function') {
        return checkConditionRule(fnCandidates[i], state);
      }
    }

    const objCandidates = [buddy.unlockCondition, buddy.requirement, buddy.unlock, buddy.unlockRule, buddy.condition];
    for (let i = 0; i < objCandidates.length; i++) {
      if (objCandidates[i] && typeof objCandidates[i] === 'object') {
        return checkConditionRule(objCandidates[i], state);
      }
    }

    return false;
  }

  function evaluateBuddyUnlocks(state) {
    const buddies =
      global.KrillionData && Array.isArray(global.KrillionData.buddies) ? global.KrillionData.buddies : [];
    if (!Array.isArray(state.unlockedBuddies)) {
      state.unlockedBuddies = ['lumen-drone'];
    }

    const stats = (state && state.stats) || {};
    const unlockedSet = new Set(state.unlockedBuddies);
    const newlyUnlocked = [];

    for (let i = 0; i < buddies.length; i++) {
      const buddy = buddies[i];
      if (!buddy || !buddy.id) continue;
      if (unlockedSet.has(buddy.id)) continue;

      let unlocked = false;
      try {
        if (typeof buddy.checkUnlock === 'function') {
          unlocked = Boolean(buddy.checkUnlock(stats));
        } else if (typeof buddy.isUnlocked === 'function') {
          unlocked = Boolean(buddy.isUnlocked(stats));
        } else {
          unlocked = isBuddyUnlocked(buddy, state);
        }
      } catch (e) {
        unlocked = false;
      }

      if (unlocked) {
        unlockedSet.add(buddy.id);
        state.unlockedBuddies.push(buddy.id);
        newlyUnlocked.push(buddy);
      }
    }

    return newlyUnlocked;
  }

  function extractTierId(resultItem) {
    if (!resultItem) return 'miss';
    if (typeof resultItem === 'string') return resultItem;
    if (typeof resultItem.tier === 'string') return resultItem.tier;
    if (typeof resultItem.tierId === 'string') return resultItem.tierId;
    if (resultItem.answer && typeof resultItem.answer.tier === 'string') return resultItem.answer.tier;
    return 'miss';
  }

  function recordDive({ mode, dateKey, results, totalPoints, totalDepth, pureDive } = {}) {
    const state = load();
    const depth = Number(totalDepth) || 0;
    const pts = Number(totalPoints) || 0;
    const isPure = Boolean(pureDive);
    const resultList = Array.isArray(results) ? results : [];

    state.stats.totalDives += 1;
    state.stats.totalMeters += depth;
    if (depth > state.stats.bestDepth) {
      state.stats.bestDepth = depth;
    }
    if (isPure) {
      state.stats.pureDives += 1;
    }

    for (let i = 0; i < resultList.length; i++) {
      const tierId = extractTierId(resultList[i]);
      if (Object.prototype.hasOwnProperty.call(state.stats.tierCounts, tierId)) {
        state.stats.tierCounts[tierId] += 1;
      } else {
        state.stats.tierCounts.miss += 1;
      }

      if (tierId === 'krillion') {
        state.stats.krillionsFound += 1;
      } else if (tierId === 'deep_cut') {
        state.stats.deepCutsFound += 1;
      } else if (tierId === 'too_clever') {
        state.stats.tooCleversHit += 1;
      }
    }

    if (mode === 'daily' && dateKey) {
      if (!state.dailyHistory[dateKey]) {
        state.dailyHistory[dateKey] = {
          totalPoints: pts,
          totalDepth: depth,
          pureDive: isPure,
          results: resultList,
          timestamp: Date.now()
        };
      }

      const today = getDateKeySafe(0);
      const yesterday = getDateKeySafe(-1);

      if (dateKey === today && state.stats.lastDailyDate !== today) {
        if (state.stats.lastDailyDate === yesterday) {
          state.stats.currentStreak += 1;
        } else {
          state.stats.currentStreak = 1;
        }
        if (state.stats.currentStreak > state.stats.maxStreak) {
          state.stats.maxStreak = state.stats.currentStreak;
        }
        state.stats.lastDailyDate = today;
      }
    }

    const newlyUnlockedBuddies = evaluateBuddyUnlocks(state);
    const savedState = save(state);

    return {
      state: savedState,
      newlyUnlockedBuddies
    };
  }

  function recordPufferMatch({
    won,
    placementRatio,
    avgOppElo,
    krillionsFound = 0,
    deepCutsFound = 0
  } = {}) {
    const state = load();
    const scoring = global.KrillionEngine.Scoring;

    let eloDelta = 0;
    if (scoring && typeof scoring.calculateEloDelta === 'function') {
      eloDelta = scoring.calculateEloDelta(state.stats.pufferElo, avgOppElo, won, placementRatio);
    } else {
      eloDelta = won ? 16 : -12;
    }

    state.stats.pufferMatches += 1;
    if (won) {
      state.stats.pufferWins += 1;
    }
    state.stats.pufferElo = Math.max(100, state.stats.pufferElo + eloDelta);

    const kCount = Math.max(0, Number(krillionsFound) || 0);
    const dCount = Math.max(0, Number(deepCutsFound) || 0);
    state.stats.krillionsFound += kCount;
    state.stats.deepCutsFound += dCount;
    state.stats.tierCounts.krillion += kCount;
    state.stats.tierCounts.deep_cut += dCount;

    const newlyUnlockedBuddies = evaluateBuddyUnlocks(state);
    const savedState = save(state);

    return {
      state: savedState,
      newlyUnlockedBuddies,
      eloDelta
    };
  }

  function equipBuddy(buddyId) {
    const state = load();
    if (typeof buddyId === 'string' && state.unlockedBuddies.includes(buddyId)) {
      state.equippedBuddy = buddyId;
    }
    return save(state);
  }

  function updateSettings(partial) {
    const state = load();
    if (partial && typeof partial === 'object') {
      state.settings = Object.assign({}, state.settings, partial);
    }
    return save(state);
  }

  function hasCompletedDaily(dateKey) {
    if (!dateKey) return false;
    const state = load();
    return Boolean(state.dailyHistory && state.dailyHistory[dateKey]);
  }

  function resetData() {
    const fresh = createDefaultState();
    return save(fresh);
  }

  global.KrillionEngine.Storage = {
    STORAGE_KEY,
    load,
    save,
    evaluateBuddyUnlocks,
    recordDive,
    recordPufferMatch,
    equipBuddy,
    updateSettings,
    hasCompletedDaily,
    resetData
  };
})(window);
