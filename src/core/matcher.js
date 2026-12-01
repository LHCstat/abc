'use strict';

/**
 * Normalize song title or artist for cross-platform matching.
 */
function normalizeText(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .replace(/[\(（\[【][^\)）\]】]*(live|伴奏|dj|remix|纯音乐|合唱|片段|铃声|版|feat\.?[^\)）\]】]*)[\)）\]】]/gi, '')
    .replace(/\s+/g, '')
    .replace(/[^\u4e00-\u9fa5a-z0-9]/gi, '');
}

function hasVersionTag(str, tagRegex) {
  return Boolean(str && tagRegex.test(str));
}

const ACCOMPANIMENT_RE = /(伴奏|消音|instrumental|karaoke|off\s*vocal|铃声)/i;
const LIVE_RE = /(\blive\b|现场|演唱会)/i;
const REMIX_RE = /(\bdj\b|\bremix\b|电音版|热播版)/i;

/**
 * Score how well a candidate MusicItem matches a target MusicItem.
 * Returns a number in [0, 100]; < 45 is generally a poor match.
 */
function scoreCandidate(target, candidate) {
  if (!target || !candidate) return 0;

  const tTitle = normalizeText(target.title);
  const cTitle = normalizeText(candidate.title);
  if (!tTitle || !cTitle) return 0;

  let score = 0;

  // Title matching
  if (tTitle === cTitle) {
    score += 55;
  } else if (cTitle.includes(tTitle) || tTitle.includes(cTitle)) {
    const ratio = Math.min(tTitle.length, cTitle.length) / Math.max(tTitle.length, cTitle.length);
    score += Math.round(40 * ratio);
  } else {
    return 0;
  }

  // Artist matching
  const tArtist = normalizeText(target.artist);
  const cArtist = normalizeText(candidate.artist);
  if (tArtist && cArtist) {
    if (tArtist === cArtist) {
      score += 30;
    } else if (cArtist.includes(tArtist) || tArtist.includes(cArtist)) {
      score += 22;
    } else {
      // Check individual artist tokens separated by / , & 、
      const tParts = String(target.artist || '')
        .toLowerCase()
        .split(/[\/,&、]/)
        .map((s) => normalizeText(s))
        .filter(Boolean);
      const cParts = String(candidate.artist || '')
        .toLowerCase()
        .split(/[\/,&、]/)
        .map((s) => normalizeText(s))
        .filter(Boolean);
      const overlap = tParts.some((tp) => cParts.some((cp) => cp === tp || cp.includes(tp) || tp.includes(cp)));
      if (overlap) {
        score += 18;
      } else {
        score -= 20;
      }
    }
  }

  // Duration matching (in seconds)
  if (target.duration > 0 && candidate.duration > 0) {
    const diff = Math.abs(target.duration - candidate.duration);
    if (target.duration >= 90 && candidate.duration < 60) {
      // Reject short ringtone / preview clips
      return 0;
    }
    if (diff <= 3) score += 15;
    else if (diff <= 10) score += 10;
    else if (diff <= 20) score += 2;
    else score -= 25;
  } else if (candidate.duration > 0 && candidate.duration < 60) {
    // Even if target duration is unknown, avoid <60s clips
    score -= 30;
  }

  // Penalize mismatching version tags (Live vs Studio, Accompaniment vs Vocal, DJ vs Original)
  if (hasVersionTag(candidate.title, ACCOMPANIMENT_RE) && !hasVersionTag(target.title, ACCOMPANIMENT_RE)) {
    score -= 45;
  }
  if (hasVersionTag(candidate.title, LIVE_RE) && !hasVersionTag(target.title, LIVE_RE)) {
    score -= 15;
  }
  if (hasVersionTag(candidate.title, REMIX_RE) && !hasVersionTag(target.title, REMIX_RE)) {
    score -= 25;
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Rank candidates from best match to worst, filtering out low-confidence matches.
 * Prefers non-VIP candidates when scores are close.
 */
function rankCandidates(target, candidates, minScore) {
  const threshold = typeof minScore === 'number' ? minScore : 50;
  return (candidates || [])
    .map((item) => ({
      item,
      score: scoreCandidate(target, item),
    }))
    .filter((x) => x.score >= threshold)
    .sort((a, b) => {
      // Strongly prefer free/playable candidates over VIP-locked ones
      const aFree = a.item._isFree ? 1 : 0;
      const bFree = b.item._isFree ? 1 : 0;
      if (aFree !== bFree) return bFree - aFree;
      return b.score - a.score;
    })
    .map((x) => x.item);
}

module.exports = {
  normalizeText,
  scoreCandidate,
  rankCandidates,
};
