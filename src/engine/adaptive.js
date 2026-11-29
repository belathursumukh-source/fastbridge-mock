import { BENCHMARKS, DOMAINS, SUBJECTS, estimatePercentile, getRiskTier } from '../data/benchmarks.js';

export const DIFFICULTY_TO_B = {
  1: -0.85,
  2: -0.10,
  3: 0.65,
  4: 1.40
};

export function thetaToTargetDifficulty(theta) {
  if (theta < -0.45) return 1;
  if (theta < 0.28) return 2;
  if (theta < 1.00) return 3;
  return 4;
}

export function getInitialTheta(subject, grade, season) {
  return BENCHMARKS[subject]?.[grade]?.[season]?.baseTheta ?? 0.2;
}

export function updateTheta(currentTheta, itemDifficulty, isCorrect, itemIndex) {
  const b = DIFFICULTY_TO_B[itemDifficulty] ?? 0;
  const probCorrect = 1 / (1 + Math.exp(-1.35 * (currentTheta - b)));
  const step = itemIndex < 8 ? 0.45 : itemIndex < 18 ? 0.30 : 0.22;
  const delta = isCorrect
    ? step * (1 - probCorrect) * 1.45
    : -step * probCorrect * 1.35;
  return Math.max(-1.8, Math.min(2.3, currentTheta + delta));
}

export function thetaToScaleScore(subject, grade, season, theta) {
  const b = BENCHMARKS[subject]?.[grade]?.[season] || BENCHMARKS[subject][7].winter;
  const subMeta = SUBJECTS[subject];
  const slope = subject === 'ela' ? 20 : 15;
  const raw = Math.round(b.p50 + (theta - b.baseTheta) * slope);
  return Math.max(subMeta.scaleMin, Math.min(subMeta.scaleMax, raw));
}

export function buildScoreReport({ subject, grade, season, theta, responses }) {
  const scaleScore = thetaToScaleScore(subject, grade, season, theta);
  const percentile = estimatePercentile(subject, grade, season, scaleScore);
  const tier = getRiskTier(percentile);
  const b = BENCHMARKS[subject]?.[grade]?.[season] || BENCHMARKS[subject][7].winter;

  const total = responses.length;
  const correctCount = responses.filter((r) => r.isCorrect).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  // Compute domain breakdown
  const domainMap = {};
  for (const [dKey, dMeta] of Object.entries(DOMAINS[subject])) {
    domainMap[dKey] = {
      id: dKey,
      name: dMeta.name,
      shortName: dMeta.shortName,
      total: 0,
      correct: 0,
      missedTemplates: []
    };
  }

  for (const r of responses) {
    const entry = domainMap[r.question.domain];
    if (!entry) continue;
    entry.total += 1;
    if (r.isCorrect) {
      entry.correct += 1;
    } else {
      entry.missedTemplates.push({
        templateId: r.question.templateId,
        skillName: r.question.skillName,
        domain: r.question.domain
      });
    }
  }

  const domainBreakdown = Object.values(domainMap)
    .filter((d) => d.total > 0)
    .map((d) => {
      const pct = Math.round((d.correct / d.total) * 100);
      let status = 'Mastered';
      if (pct < 60) status = 'Priority Focus';
      else if (pct < 80) status = 'Almost There';
      return { ...d, pct, status };
    })
    .sort((a, b2) => a.pct - b2.pct);

  return {
    subject,
    grade,
    season,
    scaleScore,
    percentile,
    tier,
    benchmarks: b,
    total,
    correctCount,
    accuracy,
    domainBreakdown,
    pointsToBenchmark: Math.max(0, b.p40 - scaleScore),
    pointsToHonors: Math.max(0, b.p90 - scaleScore)
  };
}

/**
 * Selects the next balanced domain according to grade weights and already-asked counts.
 */
export function chooseNextDomain(subject, grade, askedDomainCounts, allowedDomains = null) {
  const domainDefs = DOMAINS[subject];
  const candidates = Object.values(domainDefs).filter((d) => {
    const w = d.weights[grade] ?? 0;
    if (allowedDomains && allowedDomains.length > 0) {
      return allowedDomains.includes(d.id);
    }
    return w > 0;
  });

  if (candidates.length === 0) {
    return Object.keys(domainDefs)[0];
  }

  const totalAsked = Object.values(askedDomainCounts).reduce((a, b) => a + b, 0) + 1;
  const weightSum = candidates.reduce((s, d) => s + Math.max(0.05, d.weights[grade] ?? 0.15), 0);

  // Pick domain with largest deficit (targetShare - currentShare) + small noise
  let best = candidates[0];
  let bestScore = -Infinity;
  for (const d of candidates) {
    const targetShare = Math.max(0.05, d.weights[grade] ?? 0.15) / weightSum;
    const currentShare = (askedDomainCounts[d.id] || 0) / totalAsked;
    const deficit = targetShare - currentShare + (Math.random() - 0.5) * 0.08;
    if (deficit > bestScore) {
      bestScore = deficit;
      best = d;
    }
  }

  return best.id;
}
