/**
 * Ace-the-Test Strategy Guide & Grade 6-8 Cheat Sheets for FastBridge aReading and aMath.
 */

export const STRATEGY_SECTIONS = {
  catTips: {
    title: 'How Computer-Adaptive FastBridge Works (and How to Ace It)',
    tips: [
      {
        heading: 'Lock in the First 8 Questions',
        detail: 'In an adaptive test, your first 5–8 answers move the difficulty needle the fastest. Slow down, read every word carefully, and verify your work on early items so you climb into higher-scoring territory right away.'
      },
      {
        heading: 'Expect Tough Questions — That Is a Good Sign!',
        detail: 'Because FastBridge targets ~50–65% challenge at your ceiling, getting hard Grade 8 or Honors questions in 7th grade means the algorithm thinks you are scoring very high. Never panic if items feel tough near the end!'
      },
      {
        heading: 'Eliminate Traps Before Choosing',
        detail: 'Test writers build distractors from the #1 student mistakes (forgetting to flip an inequality sign, using diameter instead of radius, choosing a literal definition instead of figurative tone). Rule out 2 answers before deciding.'
      },
      {
        heading: 'No Going Back — Double-Check Before Submit',
        detail: 'On real FastBridge aReading and aMath, once you submit an answer you cannot return to change it. Use the scratchpad for math and reread the prompt for negative words like NOT, EXCEPT, or LEAST.'
      }
    ]
  },
  mathCheatSheet: [
    {
      topic: 'Ratios & Percents',
      formulas: [
        'Constant of proportionality: k = y / x (line must pass through (0, 0))',
        'Unit rate with fractions: (a/b) ÷ (c/d) = (a/b) × (d/c)',
        'Percent change = (|New − Original| ÷ Original) × 100%',
        'Discount/Tax shortcut: 20% off → × 0.80; 7% tax → × 1.07',
        'Simple Interest: I = P · r · t (convert r to decimal and t to years)',
        'Scaled Area Trap: if lengths multiply by k, area multiplies by k²!'
      ]
    },
    {
      topic: 'Number System & Algebra',
      formulas: [
        'Subtracting negatives: a − (−b) = a + b',
        'Distributive negative trap: −3(2x − 5) = −6x + 15 (not −15!)',
        'Inequality flip rule: multiply or divide both sides by a NEGATIVE → FLIP < and >',
        'Slope between (x₁, y₁) and (x₂, y₂): m = (y₂ − y₁) / (x₂ − x₁)',
        'Slope-intercept form: y = mx + b (m = rate/slope, b = starting y-intercept)',
        'Exponent laws: xᵃ · xᵇ = xᵃ⁺ᵇ | (xᵃ)ᵇ = xᵃᵇ | x⁰ = 1'
      ]
    },
    {
      topic: 'Geometry & Statistics',
      formulas: [
        'Complementary = 90° | Supplementary = 180° | Vertical angles are EQUAL',
        'Triangle Inequality: sum of two smaller sides MUST be > longest side',
        'Circle: d = 2r | C = πd = 2πr | A = πr² (always check radius vs diameter!)',
        'Prism Volume: V = B · h | Cylinder: V = πr²h | Cone: V = ⅓πr²h',
        'Pythagorean Theorem (right triangles): a² + b² = c² (c is longest hypotenuse)',
        'IQR = Q3 − Q1 (middle 50% spread) | MAD = average distance from the mean'
      ]
    }
  ],
  elaCheatSheet: [
    {
      topic: 'Morphology & Greek/Latin Roots',
      formulas: [
        'Prefixes of position/time: pre- (before), post- (after), sub- (under), trans- (across), inter- (between)',
        'Negative prefixes: un-, dis-, mis- (wrongly), anti- (against), contra- (opposite)',
        'High-frequency roots: struct (build), dict (speak), port (carry), ject (throw), tract (pull), spect (look)',
        'More key roots: chron (time), geo (earth), bio (life), cred (believe), rupt (break), vert (turn)',
        'False look-alikes check: moth & mother do NOT share a root; predict & dictate DO (dict = say)!'
      ]
    },
    {
      topic: 'Context Clues, Tone & Grammar',
      formulas: [
        'IDEAS Context Strategy: Inference, Definition, Example, Antonym (contrast words: however, unlike), Synonym',
        'Connotation vs Denotation: frugal (+), thrifty (neutral/+), stingy (−)',
        'Semicolon (;): joins two COMPLETE independent clauses (or before "; however,")',
        'Dangling modifier trap: opening "-ing" phrase must match the subject right after the comma!',
        'Confusables: affect (verb: influence) vs effect (noun: result); principal (leader/main) vs principle (rule)'
      ]
    },
    {
      topic: 'Comprehension & Argument Strategy',
      formulas: [
        'Central Idea test: covers the WHOLE passage — never pick a minor detail or an overly broad statement',
        'Inference = Text Clues + Logical Reasoning (must be provable directly from passage text)',
        'Text Structure signal words: cause/effect (consequently, thus), compare/contrast (whereas), problem/solution',
        'Strongest Evidence: directly proves the claim with facts/data, not vague opinion',
        'Counterclaim: an opposing viewpoint the author acknowledges and refutes to strengthen credibility'
      ]
    }
  ]
};
