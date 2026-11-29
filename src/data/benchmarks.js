/**
 * FastBridge-aligned benchmark norms, scale ranges, risk tiers, and domain weights
 * for Grades 6-8 aReading (ELA) and aMath (Math).
 */

export const GRADES = [6, 7, 8];
export const SEASONS = ['fall', 'winter', 'spring'];

export const SEASON_LABELS = {
  fall: 'Fall Window',
  winter: 'Winter Window',
  spring: 'Spring Window'
};

export function getDefaultSeason() {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 8 && month <= 10) return 'fall';
  if (month === 11 || month === 12 || month <= 2) return 'winter';
  return 'spring';
}

export const SUBJECTS = {
  ela: {
    id: 'ela',
    name: 'ELA · aReading',
    shortName: 'ELA (aReading)',
    scaleMin: 350,
    scaleMax: 650,
    defaultItems: 30,
    sprintItems: 12,
    description: 'Computer-adaptive reading & language test covering morphology, orthography, vocabulary, grammar craft, and passage comprehension.'
  },
  math: {
    id: 'math',
    name: 'Math · aMath',
    shortName: 'Math (aMath)',
    scaleMin: 145,
    scaleMax: 275,
    defaultItems: 30,
    sprintItems: 12,
    description: 'Computer-adaptive math test covering ratios & percents, rational numbers, expressions & equations, geometry, functions, and statistics/probability.'
  }
};

/**
 * Percentile reference points (15th = High Risk cutoff, 40th = On Track / Low Risk benchmark,
 * 50th = National Median, 71st = Advanced cutoff, 90th = Honors / Mastery target).
 */
export const BENCHMARKS = {
  ela: {
    6: {
      fall:   { p15: 496, p40: 517, p50: 522, p71: 531, p90: 545, baseTheta: -0.45 },
      winter: { p15: 501, p40: 521, p50: 526, p71: 536, p90: 550, baseTheta: -0.25 },
      spring: { p15: 504, p40: 524, p50: 529, p71: 539, p90: 553, baseTheta: -0.10 }
    },
    7: {
      fall:   { p15: 504, p40: 527, p50: 532, p71: 540, p90: 554, baseTheta: 0.00 },
      winter: { p15: 509, p40: 532, p50: 537, p71: 545, p90: 558, baseTheta: 0.20 },
      spring: { p15: 512, p40: 533, p50: 538, p71: 547, p90: 560, baseTheta: 0.30 }
    },
    8: {
      fall:   { p15: 510, p40: 534, p50: 539, p71: 548, p90: 561, baseTheta: 0.35 },
      winter: { p15: 515, p40: 538, p50: 543, p71: 552, p90: 565, baseTheta: 0.55 },
      spring: { p15: 517, p40: 539, p50: 544, p71: 554, p90: 567, baseTheta: 0.65 }
    }
  },
  math: {
    6: {
      fall:   { p15: 206, p40: 215, p50: 218, p71: 225, p90: 234, baseTheta: -0.45 },
      winter: { p15: 209, p40: 219, p50: 222, p71: 229, p90: 238, baseTheta: -0.25 },
      spring: { p15: 211, p40: 220, p50: 224, p71: 231, p90: 240, baseTheta: -0.10 }
    },
    7: {
      fall:   { p15: 210, p40: 220, p50: 223, p71: 230, p90: 239, baseTheta: 0.00 },
      winter: { p15: 213, p40: 222, p50: 226, p71: 234, p90: 243, baseTheta: 0.20 },
      spring: { p15: 214, p40: 222, p50: 226, p71: 235, p90: 244, baseTheta: 0.30 }
    },
    8: {
      fall:   { p15: 213, p40: 223, p50: 227, p71: 235, p90: 244, baseTheta: 0.35 },
      winter: { p15: 215, p40: 224, p50: 229, p71: 238, p90: 247, baseTheta: 0.55 },
      spring: { p15: 216, p40: 224, p50: 229, p71: 239, p90: 248, baseTheta: 0.65 }
    }
  }
};

export const DOMAINS = {
  ela: {
    MORPH: {
      id: 'MORPH',
      name: 'Morphology & Word Roots',
      shortName: 'Morphology',
      description: 'Prefixes, suffixes, Greek & Latin roots, derivational shifts, and word families.',
      weights: { 6: 0.18, 7: 0.18, 8: 0.16 }
    },
    ORTHO: {
      id: 'ORTHO',
      name: 'Orthography & Conventions',
      shortName: 'Spelling & Craft',
      description: 'Spelling rules, homophones, punctuation, clauses, modifiers, and formal usage.',
      weights: { 6: 0.18, 7: 0.16, 8: 0.16 }
    },
    VOCAB: {
      id: 'VOCAB',
      name: 'Vocabulary & Figurative Language',
      shortName: 'Vocabulary',
      description: 'Context clues, academic words, connotation, analogies, multiple meanings, and figurative effects.',
      weights: { 6: 0.26, 7: 0.26, 8: 0.26 }
    },
    COMP: {
      id: 'COMP',
      name: 'Reading Comprehension',
      shortName: 'Comprehension',
      description: 'Central idea, inference & evidence, text structure, author purpose, tone, and argument evaluation.',
      weights: { 6: 0.38, 7: 0.40, 8: 0.42 }
    }
  },
  math: {
    RP: {
      id: 'RP',
      name: 'Ratios & Proportional Relationships',
      shortName: 'Ratios & Percents',
      description: 'Unit rates with fractions, constant of proportionality, scale drawings, percent change, tax/tip/discount.',
      weights: { 6: 0.24, 7: 0.26, 8: 0.10 }
    },
    NS: {
      id: 'NS',
      name: 'The Number System',
      shortName: 'Number System',
      description: 'Signed rational operations, fraction division, decimals, GCF/LCM, square roots, and scientific notation.',
      weights: { 6: 0.24, 7: 0.20, 8: 0.16 }
    },
    EE: {
      id: 'EE',
      name: 'Expressions, Equations & Inequalities',
      shortName: 'Equations & Algebra',
      description: 'Distributive property, factoring, multi-step equations, inequalities, exponents, slope, and systems.',
      weights: { 6: 0.22, 7: 0.26, 8: 0.28 }
    },
    G: {
      id: 'G',
      name: 'Geometry',
      shortName: 'Geometry',
      description: 'Angles, triangles, circles (area & circumference), surface area, volume, Pythagorean theorem, transformations.',
      weights: { 6: 0.16, 7: 0.16, 8: 0.22 }
    },
    SP: {
      id: 'SP',
      name: 'Statistics & Probability',
      shortName: 'Stats & Prob',
      description: 'Sampling, center & spread (MAD/IQR), box plots, compound probability, scatter plots, two-way tables.',
      weights: { 6: 0.14, 7: 0.12, 8: 0.10 }
    },
    F: {
      id: 'F',
      name: 'Functions',
      shortName: 'Functions',
      description: 'Linear vs nonlinear functions, rate of change, y-intercept, and comparing function representations.',
      weights: { 6: 0.00, 7: 0.04, 8: 0.14 }
    }
  }
};

/**
 * Convert a FastBridge scale score into an estimated national percentile (1-99)
 * using piecewise linear interpolation between published benchmark anchors.
 */
export function estimatePercentile(subject, grade, season, score) {
  const b = BENCHMARKS[subject]?.[grade]?.[season] || BENCHMARKS[subject][7].winter;
  const anchors = [
    [subject === 'ela' ? 450 : 192, 1],
    [b.p15, 15],
    [b.p40, 40],
    [b.p50, 50],
    [b.p71, 71],
    [b.p90, 90],
    [subject === 'ela' ? 585 : 262, 99]
  ];

  if (score <= anchors[0][0]) return 1;
  if (score >= anchors[anchors.length - 1][0]) return 99;

  for (let i = 0; i < anchors.length - 1; i++) {
    const [x1, y1] = anchors[i];
    const [x2, y2] = anchors[i + 1];
    if (score >= x1 && score <= x2) {
      const ratio = (score - x1) / Math.max(1, x2 - x1);
      return Math.max(1, Math.min(99, Math.round(y1 + ratio * (y2 - y1))));
    }
  }
  return 50;
}

export function getRiskTier(percentile) {
  if (percentile >= 90) {
    return {
      id: 'honors',
      label: 'Honors Mastery (90th+ %ile)',
      shortLabel: 'Honors 90th+',
      colorClass: 'tier-honors',
      summary: 'Top 10% nationally — ready for accelerated & honors-level rigor!'
    };
  }
  if (percentile >= 71) {
    return {
      id: 'advanced',
      label: 'Advanced (71st–89th %ile)',
      shortLabel: 'Advanced',
      colorClass: 'tier-advanced',
      summary: 'Strong above-grade performance with high mastery across domains.'
    };
  }
  if (percentile >= 40) {
    return {
      id: 'low-risk',
      label: 'Low Risk / On Track (40th–70th %ile)',
      shortLabel: 'On Track',
      colorClass: 'tier-ontrack',
      summary: 'Meeting grade-level benchmark expectations.'
    };
  }
  if (percentile >= 15) {
    return {
      id: 'some-risk',
      label: 'Some Risk (15th–39th %ile)',
      shortLabel: 'Some Risk',
      colorClass: 'tier-somerisk',
      summary: 'Close to benchmark — targeted skill drills can quickly lift you into Low Risk.'
    };
  }
  return {
    id: 'high-risk',
    label: 'High Risk (<15th %ile)',
    shortLabel: 'Needs Boost',
    colorClass: 'tier-highrisk',
    summary: 'Focus on core foundations first and use the Fix-It Drill step by step.'
  };
}
