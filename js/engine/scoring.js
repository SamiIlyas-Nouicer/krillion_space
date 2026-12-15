(function (global) {
  'use strict';

  global.KrillionEngine = global.KrillionEngine || {};

  const TIERS = {
    miss: {
      id: 'miss',
      label: 'Grounded',
      points: 0,
      depth: 0,
      emoji: '▫',
      iconKey: 'tier_miss',
      color: '#5C5E66',
      crowdRange: [0, 0]
    },
    plankton: {
      id: 'plankton',
      label: 'Gravity Well',
      points: 10,
      depth: 100,
      emoji: '○',
      iconKey: 'tier_plankton',
      color: '#8B919A',
      crowdRange: [34, 58]
    },
    too_clever: {
      id: 'too_clever',
      label: 'Decoy Signal',
      points: 15,
      depth: 150,
      emoji: '◈',
      iconKey: 'tier_too_clever',
      color: '#D97742',
      crowdRange: [18, 30]
    },
    schooler: {
      id: 'schooler',
      label: 'Low Orbit',
      points: 30,
      depth: 300,
      emoji: '▲',
      iconKey: 'tier_schooler',
      color: '#E6482E',
      crowdRange: [8, 17]
    },
    rare: {
      id: 'rare',
      label: 'Deep Space',
      points: 60,
      depth: 600,
      emoji: '◇',
      iconKey: 'tier_rare',
      color: '#5DA9C7',
      crowdRange: [2, 7]
    },
    deep_cut: {
      id: 'deep_cut',
      label: 'Nebula',
      points: 85,
      depth: 850,
      emoji: '◆',
      iconKey: 'tier_deep_cut',
      color: '#A882D6',
      crowdRange: [0.4, 1.9]
    },
    krillion: {
      id: 'krillion',
      label: 'Singularity',
      points: 100,
      depth: 1000,
      emoji: '✦',
      iconKey: 'tier_krillion',
      color: '#D4AF6A',
      crowdRange: [0.05, 0.35]
    }
  };

  const CATEGORIES = {
    geography: { id: 'geography', label: 'Geography', icon: '◈', iconKey: 'geography', color: '#5DA9C7' },
    nature: { id: 'nature', label: 'Nature', icon: '◈', iconKey: 'nature', color: '#52B788' },
    science: { id: 'science', label: 'Science', icon: '◈', iconKey: 'science', color: '#A882D6' },
    history: { id: 'history', label: 'History', icon: '◈', iconKey: 'history', color: '#D4AF6A' },
    popculture: { id: 'popculture', label: 'Pop Culture', icon: '◈', iconKey: 'popculture', color: '#E6482E' },
    food: { id: 'food', label: 'Food & Drink', icon: '◈', iconKey: 'food', color: '#D97742' },
    sports: { id: 'sports', label: 'Sports & Games', icon: '◈', iconKey: 'sports', color: '#6E8FD6' },
    arts: { id: 'arts', label: 'Arts & Lit', icon: '◈', iconKey: 'arts', color: '#C48BB8' }
  };

  const PACKS = [
    {
      id: 'all',
      title: 'Grand Cosmos Mix',
      subtitle: 'All 8 telemetry sectors across the known universe',
      categories: ['geography', 'nature', 'science', 'history', 'popculture', 'food', 'sports', 'arts'],
      icon: '01',
      iconKey: 'pack_all'
    },
    {
      id: 'geography',
      title: 'Atlas Orbit',
      subtitle: 'Worlds, capitals, rivers & orbital landmarks',
      categories: ['geography'],
      icon: '02',
      iconKey: 'pack_geography'
    },
    {
      id: 'nature',
      title: 'Biosphere Sector',
      subtitle: 'Planetary lifeforms, ecosystems & rare fauna',
      categories: ['nature'],
      icon: '03',
      iconKey: 'pack_nature'
    },
    {
      id: 'science',
      title: 'Quantum Lab',
      subtitle: 'Astrophysics, discoveries, tech & deep history',
      categories: ['science', 'history'],
      icon: '04',
      iconKey: 'pack_science'
    },
    {
      id: 'popculture',
      title: 'Culture Nebula',
      subtitle: 'Broadcasts, cinema, arts & transmissions',
      categories: ['popculture', 'arts'],
      icon: '05',
      iconKey: 'pack_popculture'
    },
    {
      id: 'food',
      title: 'Galactic Arcade',
      subtitle: 'Galley rations, global cuisine, sports & games',
      categories: ['food', 'sports'],
      icon: '06',
      iconKey: 'pack_food'
    }
  ];

  const DIVE_RANKS = [
    { minPoints: 600, title: 'Singularity Sovereign', emoji: '✦', iconKey: 'crown', color: '#D4AF6A', zone: 'The Apogee' },
    { minPoints: 450, title: 'Void Pathfinder', emoji: '◆', iconKey: 'tier_deep_cut', color: '#A882D6', zone: 'Deep Void' },
    { minPoints: 300, title: 'Star Navigator', emoji: '◇', iconKey: 'tier_rare', color: '#5DA9C7', zone: 'Nebula Drift' },
    { minPoints: 150, title: 'Orbital Scout', emoji: '○', iconKey: 'launchpad', color: '#E6482E', zone: 'Low Orbit' },
    { minPoints: 0, title: 'Pad Cadet', emoji: '▫', iconKey: 'altitude', color: '#8B919A', zone: 'Launch Pad' }
  ];

  function hashString(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createMulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(arr, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getAllPrompts() {
    const data = global.KrillionData || {};
    const part1 = Array.isArray(data.promptsPart1) ? data.promptsPart1 : [];
    const part2 = Array.isArray(data.promptsPart2) ? data.promptsPart2 : [];
    return part1.concat(part2);
  }

  function getDateKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + (Number(offsetDays) || 0));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function getDailyPrompts(dateKey, allPrompts) {
    const source = Array.isArray(allPrompts) ? allPrompts : getAllPrompts();
    if (source.length === 0) return [];

    const key = dateKey || getDateKey(0);
    const rng = createMulberry32(hashString('apogee-daily-' + key));
    const shuffled = shuffleWithRng(source, rng);

    const targetCount = Math.min(7, shuffled.length);
    const selected = [];
    const usedIds = new Set();
    const usedCategories = new Set();

    // Pass 1: maximize category diversity
    for (let i = 0; i < shuffled.length && selected.length < targetCount; i++) {
      const prompt = shuffled[i];
      if (!prompt) continue;
      const cat = prompt.category || 'general';
      if (!usedCategories.has(cat)) {
        usedCategories.add(cat);
        usedIds.add(prompt.id != null ? prompt.id : i);
        selected.push(prompt);
      }
    }

    // Pass 2: fill remaining slots if fewer than 7 categories available
    for (let i = 0; i < shuffled.length && selected.length < targetCount; i++) {
      const prompt = shuffled[i];
      if (!prompt) continue;
      const pid = prompt.id != null ? prompt.id : i;
      if (!usedIds.has(pid)) {
        usedIds.add(pid);
        selected.push(prompt);
      }
    }

    return selected;
  }

  function getPackPrompts(packId, count = 7, allPrompts) {
    const source = Array.isArray(allPrompts) ? allPrompts : getAllPrompts();
    if (source.length === 0) return [];

    const pack = PACKS.find((p) => p.id === packId) || PACKS[0];
    const allowed = new Set(pack.categories);
    let filtered = source.filter((p) => p && allowed.has(p.category));
    if (filtered.length === 0) {
      filtered = source;
    }

    const shuffled = shuffleWithRng(filtered, Math.random);
    const limit = Math.max(0, Number(count) || 7);
    return shuffled.slice(0, Math.min(limit, shuffled.length));
  }

  function getDiveRank(totalPoints) {
    const pts = Number(totalPoints) || 0;
    for (let i = 0; i < DIVE_RANKS.length; i++) {
      if (pts >= DIVE_RANKS[i].minPoints) {
        const rank = DIVE_RANKS[i];
        return {
          title: rank.title,
          emoji: rank.emoji,
          iconKey: rank.iconKey,
          color: rank.color,
          zone: rank.zone
        };
      }
    }
    const fallback = DIVE_RANKS[DIVE_RANKS.length - 1];
    return {
      title: fallback.title,
      emoji: fallback.emoji,
      iconKey: fallback.iconKey,
      color: fallback.color,
      zone: fallback.zone
    };
  }

  function getPercentile(totalPoints) {
    const pts = Math.max(0, Math.min(700, Number(totalPoints) || 0));
    const sigmoid = (x) => 1 / (1 + Math.exp(-(x - 250) / 95));
    const minSig = sigmoid(0);
    const maxSig = sigmoid(700);
    const normalized = (sigmoid(pts) - minSig) / (maxSig - minSig);
    return Math.max(1, Math.min(99, Math.round(1 + normalized * 98)));
  }

  function normalizeTextSafe(str) {
    if (global.KrillionEngine.Matcher && typeof global.KrillionEngine.Matcher.normalize === 'function') {
      return global.KrillionEngine.Matcher.normalize(str);
    }
    return String(str || '').toLowerCase().trim();
  }

  function getCrowdBreakdown(promptObj, playerAnswerText) {
    const answers = promptObj && Array.isArray(promptObj.answers) ? promptObj.answers : [];
    if (answers.length === 0) return [];

    const seedKey = (promptObj.id || promptObj.prompt || 'crowd') + '-breakdown';
    const rng = createMulberry32(hashString(seedKey));
    const playerNorm = playerAnswerText ? normalizeTextSafe(playerAnswerText) : '';

    let playerAns = null;
    if (playerNorm) {
      for (let i = 0; i < answers.length; i++) {
        const ans = answers[i];
        if (!ans) continue;
        if (normalizeTextSafe(ans.text) === playerNorm) {
          playerAns = ans;
          break;
        }
        if (Array.isArray(ans.aliases)) {
          for (let j = 0; j < ans.aliases.length; j++) {
            if (normalizeTextSafe(ans.aliases[j]) === playerNorm) {
              playerAns = ans;
              break;
            }
          }
          if (playerAns) break;
        }
      }
    }

    // Group answers by tier to build a realistic, representative crowd sample
    const tierOrder = ['plankton', 'too_clever', 'schooler', 'rare', 'deep_cut', 'krillion'];
    const byTier = {};
    for (let i = 0; i < tierOrder.length; i++) {
      byTier[tierOrder[i]] = [];
    }

    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || !ans.text) continue;
      const t = TIERS[ans.tier] ? ans.tier : 'schooler';
      if (!byTier[t]) byTier[t] = [];
      byTier[t].push(ans);
    }

    const picked = [];
    const pickedTexts = new Set();

    const addAnswer = (ans) => {
      if (!ans || !ans.text) return;
      const key = normalizeTextSafe(ans.text);
      if (pickedTexts.has(key)) return;
      pickedTexts.add(key);
      picked.push(ans);
    };

    if (playerAns) {
      addAnswer(playerAns);
    }

    const tierQuotas = {
      plankton: 1,
      too_clever: 1,
      schooler: 2,
      rare: 2,
      deep_cut: 1,
      krillion: 1
    };

    for (let i = 0; i < tierOrder.length; i++) {
      const tierId = tierOrder[i];
      const pool = shuffleWithRng(byTier[tierId] || [], rng);
      const quota = tierQuotas[tierId] || 1;
      let count = 0;
      for (let j = 0; j < pool.length && count < quota; j++) {
        if (!pickedTexts.has(normalizeTextSafe(pool[j].text))) {
          addAnswer(pool[j]);
          count++;
        } else {
          count++;
        }
      }
    }

    // Fill up to 8 items if any slots remain
    if (picked.length < Math.min(8, answers.length)) {
      const remaining = shuffleWithRng(answers, rng);
      for (let i = 0; i < remaining.length && picked.length < 8; i++) {
        addAnswer(remaining[i]);
      }
    }

    // Assign deterministic raw weights from each tier's crowdRange
    const weighted = picked.map((ans) => {
      const tierId = TIERS[ans.tier] ? ans.tier : 'schooler';
      const tierInfo = TIERS[tierId];
      const range = tierInfo.crowdRange || [1, 5];
      const rawWeight = range[0] + rng() * (range[1] - range[0]);
      const isPlayer = playerAns ? normalizeTextSafe(ans.text) === normalizeTextSafe(playerAns.text) : false;
      return {
        text: ans.text,
        tier: tierId,
        tierInfo,
        rawWeight: Math.max(0.05, rawWeight),
        isPlayer
      };
    });

    const totalWeight = weighted.reduce((acc, item) => acc + item.rawWeight, 0) || 1;
    const items = weighted.map((item) => {
      const pct = Math.max(0.1, Math.round((item.rawWeight / totalWeight) * 1000) / 10);
      return {
        text: item.text,
        tier: item.tier,
        tierInfo: item.tierInfo,
        pct,
        isPlayer: item.isPlayer
      };
    });

    items.sort((a, b) => {
      if (b.pct !== a.pct) return b.pct - a.pct;
      if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
      return a.text.localeCompare(b.text);
    });

    // Adjust largest item slightly so percentages sum cleanly to 100.0
    const pctSum = items.reduce((acc, item) => acc + item.pct, 0);
    const diff = Math.round((100 - pctSum) * 10) / 10;
    if (items.length > 0 && Math.abs(diff) > 0) {
      items[0].pct = Math.max(0.1, Math.round((items[0].pct + diff) * 10) / 10);
    }

    return items;
  }

  function extractTierId(resultItem) {
    if (!resultItem) return 'miss';
    if (typeof resultItem === 'string') return TIERS[resultItem] ? resultItem : 'miss';
    if (resultItem.tier && TIERS[resultItem.tier]) return resultItem.tier;
    if (resultItem.tierId && TIERS[resultItem.tierId]) return resultItem.tierId;
    if (resultItem.answer && resultItem.answer.tier && TIERS[resultItem.answer.tier]) {
      return resultItem.answer.tier;
    }
    return 'miss';
  }

  function generateShareText({ modeLabel, dateKey, results, totalPoints, totalDepth, pureDive }) {
    const label = modeLabel || 'Daily Flight';
    const header = '✦ APOGEE // ' + label + (dateKey ? ' // ' + dateKey : '');
    const depth = Number(totalDepth) || 0;
    const pts = Number(totalPoints) || 0;
    const pureBadge = pureDive ? ' [BLIND FLIGHT]' : '';
    const statsLine = depth + ' LY (' + pts + ' pts)' + pureBadge;

    const list = Array.isArray(results) ? results : [];
    const sequence = list.map((r) => {
      const tid = extractTierId(r);
      return (TIERS[tid] || TIERS.miss).emoji;
    }).join(' ');

    return [
      header,
      statsLine,
      sequence || TIERS.miss.emoji,
      'Chart the unknown // APOGEE ✦'
    ].join('\n');
  }

  function calculateEloDelta(playerElo, avgOppElo, won, placementRatio) {
    const pElo = Number(playerElo) || 1200;
    const oElo = Number(avgOppElo) || 1200;
    const expected = 1 / (1 + Math.pow(10, (oElo - pElo) / 400));
    const K = 32;

    let actual;
    if (typeof placementRatio === 'number' && Number.isFinite(placementRatio)) {
      actual = Math.max(0, Math.min(1, placementRatio));
    } else {
      actual = won ? 1 : 0;
    }

    let delta = Math.round(K * (actual - expected));
    if (won && delta < 4) delta = 4;
    if (!won && delta > -2 && actual < 0.5) delta = -2;
    return delta;
  }

  global.KrillionEngine.Scoring = {
    TIERS,
    CATEGORIES,
    PACKS,
    getAllPrompts,
    getDateKey,
    getDailyPrompts,
    getPackPrompts,
    getDiveRank,
    getPercentile,
    getCrowdBreakdown,
    generateShareText,
    calculateEloDelta
  };
})(window);
