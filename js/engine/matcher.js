(function (global) {
  'use strict';

  global.KrillionEngine = global.KrillionEngine || {};

  /**
   * Normalize input text for answer matching.
   * Lowercases, strips diacritics, converts `&` to `and`, strips non-alphanumeric
   * punctuation, collapses whitespace, and removes leading articles when followed by text.
   */
  function normalize(str) {
    if (typeof str !== 'string') return '';
    let out = str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!out) return '';

    const articleMatch = out.match(/^(?:the|a|an)\s+(.+)$/);
    if (articleMatch && articleMatch[1]) {
      out = articleMatch[1].trim();
    }

    return out;
  }

  /**
   * Compute standard Levenshtein edit distance between two strings.
   */
  function levenshtein(a, b) {
    const strA = typeof a === 'string' ? a : '';
    const strB = typeof b === 'string' ? b : '';
    const lenA = strA.length;
    const lenB = strB.length;

    if (lenA === 0) return lenB;
    if (lenB === 0) return lenA;
    if (strA === strB) return 0;

    let prev = new Array(lenB + 1);
    let curr = new Array(lenB + 1);

    for (let j = 0; j <= lenB; j++) {
      prev[j] = j;
    }

    for (let i = 1; i <= lenA; i++) {
      curr[0] = i;
      const chA = strA.charCodeAt(i - 1);
      for (let j = 1; j <= lenB; j++) {
        const cost = chA === strB.charCodeAt(j - 1) ? 0 : 1;
        const del = prev[j] + 1;
        const ins = curr[j - 1] + 1;
        const sub = prev[j - 1] + cost;
        curr[j] = del < ins ? (del < sub ? del : sub) : (ins < sub ? ins : sub);
      }
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }

    return prev[lenB];
  }

  /**
   * Generate singular/plural morphological variants of a normalized string.
   */
  function getMorphVariants(normStr) {
    const variants = new Set();
    if (!normStr) return variants;
    variants.add(normStr);

    if (normStr.length > 4 && normStr.endsWith('ies')) {
      variants.add(normStr.slice(0, -3) + 'y');
    }
    if (normStr.length > 3 && normStr.endsWith('es')) {
      variants.add(normStr.slice(0, -2));
      variants.add(normStr.slice(0, -1));
    }
    if (normStr.length > 2 && normStr.endsWith('s')) {
      variants.add(normStr.slice(0, -1));
    }

    variants.add(normStr + 's');
    variants.add(normStr + 'es');
    if (normStr.length > 1 && normStr.endsWith('y')) {
      variants.add(normStr.slice(0, -1) + 'ies');
    }

    return variants;
  }

  function isSingularPluralMatch(normA, normB) {
    if (!normA || !normB) return false;
    const variantsA = getMorphVariants(normA);
    if (variantsA.has(normB)) return true;
    const variantsB = getMorphVariants(normB);
    for (const v of variantsA) {
      if (variantsB.has(v)) return true;
    }
    return false;
  }

  function maxFuzzyDistance(candidateLength) {
    if (candidateLength <= 3) return 0;
    if (candidateLength <= 6) return 1;
    return 2;
  }

  function getNormalizedFirstRawChar(rawTrimmed) {
    const stripped = rawTrimmed
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
    return stripped.charAt(0);
  }

  function buildResult(status, answer, normalized, matchedVia, correctedFrom, message) {
    return {
      status,
      answer,
      normalized,
      matchedVia,
      correctedFrom,
      message
    };
  }

  function finalizeMatch(matchedAns, matchedVia, correctedFrom, usedNormalizedSet) {
    const canonicalNorm = normalize(matchedAns.text);
    if (usedNormalizedSet && typeof usedNormalizedSet.has === 'function' && usedNormalizedSet.has(canonicalNorm)) {
      return buildResult(
        'duplicate',
        matchedAns,
        canonicalNorm,
        matchedVia,
        correctedFrom,
        '"' + matchedAns.text + '" was already claimed!'
      );
    }

    return buildResult(
      'valid',
      matchedAns,
      canonicalNorm,
      matchedVia,
      correctedFrom,
      matchedVia === 'fuzzy' ? 'Accepted as "' + matchedAns.text + '"' : ''
    );
  }

  /**
   * Evaluate player's raw input against a prompt object and optional claimed-answer Set.
   */
  function evaluateAnswer(promptObj, rawInput, usedNormalizedSet) {
    const rawStr = typeof rawInput === 'string' ? rawInput : '';
    const trimmed = rawStr.trim();
    const norm = normalize(rawStr);

    if (!trimmed || !norm) {
      return buildResult('empty', null, '', null, null, 'Type an answer before submitting!');
    }

    const startsWithConstraint =
      promptObj && promptObj.constraint && typeof promptObj.constraint.startsWith === 'string'
        ? promptObj.constraint.startsWith
        : '';

    if (startsWithConstraint) {
      const targetChar = startsWithConstraint
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .charAt(0);
      const normFirst = norm.charAt(0);
      const rawFirst = getNormalizedFirstRawChar(trimmed);

      if (targetChar && normFirst !== targetChar && rawFirst !== targetChar) {
        return buildResult(
          'constraint_fail',
          null,
          norm,
          null,
          null,
          'Must start with "' + startsWithConstraint.toUpperCase() + '"!'
        );
      }
    }

    const answers = promptObj && Array.isArray(promptObj.answers) ? promptObj.answers : [];

    // 1a. Exact match against canonical answer text
    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || typeof ans.text !== 'string') continue;
      if (normalize(ans.text) === norm) {
        return finalizeMatch(ans, 'exact', null, usedNormalizedSet);
      }
    }

    // 1b. Exact match against aliases
    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || !Array.isArray(ans.aliases)) continue;
      for (let j = 0; j < ans.aliases.length; j++) {
        if (normalize(ans.aliases[j]) === norm) {
          return finalizeMatch(ans, 'alias', null, usedNormalizedSet);
        }
      }
    }

    // 2. Singular/plural toggle against canonical text and aliases
    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || typeof ans.text !== 'string') continue;
      if (isSingularPluralMatch(norm, normalize(ans.text))) {
        return finalizeMatch(ans, 'alias', null, usedNormalizedSet);
      }
      if (Array.isArray(ans.aliases)) {
        for (let j = 0; j < ans.aliases.length; j++) {
          if (isSingularPluralMatch(norm, normalize(ans.aliases[j]))) {
            return finalizeMatch(ans, 'alias', null, usedNormalizedSet);
          }
        }
      }
    }

    // 3. Fuzzy Levenshtein match against canonical text and aliases
    let bestMatch = null;
    let bestDist = Infinity;
    let bestIsCanonical = false;
    let bestLenDiff = Infinity;

    for (let i = 0; i < answers.length; i++) {
      const ans = answers[i];
      if (!ans || typeof ans.text !== 'string') continue;

      const candidates = [{ str: normalize(ans.text), isCanonical: true }];
      if (Array.isArray(ans.aliases)) {
        for (let j = 0; j < ans.aliases.length; j++) {
          candidates.push({ str: normalize(ans.aliases[j]), isCanonical: false });
        }
      }

      for (let k = 0; k < candidates.length; k++) {
        const cand = candidates[k].str;
        if (!cand) continue;
        const allowed = maxFuzzyDistance(cand.length);
        if (allowed === 0) continue;

        const dist = levenshtein(norm, cand);
        if (dist <= allowed) {
          const lenDiff = Math.abs(norm.length - cand.length);
          const isBetter =
            dist < bestDist ||
            (dist === bestDist && candidates[k].isCanonical && !bestIsCanonical) ||
            (dist === bestDist && candidates[k].isCanonical === bestIsCanonical && lenDiff < bestLenDiff);

          if (isBetter) {
            bestMatch = ans;
            bestDist = dist;
            bestIsCanonical = candidates[k].isCanonical;
            bestLenDiff = lenDiff;
          }
        }
      }
    }

    if (bestMatch) {
      return finalizeMatch(bestMatch, 'fuzzy', trimmed, usedNormalizedSet);
    }

    return buildResult(
      'invalid',
      null,
      norm,
      null,
      null,
      'Not recognized in this category — try another!'
    );
  }

  global.KrillionEngine.Matcher = {
    normalize,
    levenshtein,
    evaluateAnswer
  };
})(window);
