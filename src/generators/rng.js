/**
 * Randomization, rational math formatting, and unique distractor builder utilities.
 */

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randNonZero(min, max) {
  let n = 0;
  while (n === 0) n = randInt(min, max);
  return n;
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sampleN(arr, n) {
  return shuffle(arr).slice(0, Math.min(n, arr.length));
}

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

export function simplifyFrac(num, den) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  if (num === 0) return { num: 0, den: 1 };
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function formatFrac(num, den) {
  const f = simplifyFrac(num, den);
  if (f.den === 1) return `${f.num}`;
  return `${f.num}/${f.den}`;
}

export function formatSignedTerm(coef, variable = '', isFirst = false) {
  if (coef === 0) return isFirst ? '0' : '';
  const sign = coef < 0 ? '−' : '+';
  const abs = Math.abs(coef);
  const mag = variable ? (abs === 1 ? variable : `${abs}${variable}`) : `${abs}`;
  if (isFirst) return coef < 0 ? `−${mag}` : mag;
  return ` ${sign} ${mag}`;
}

export function roundTo(num, decimals = 2) {
  const p = 10 ** decimals;
  return Math.round((num + Number.EPSILON) * p) / p;
}

export function formatMoney(val) {
  return `$${Number(val).toFixed(2)}`;
}

/**
 * Builds a 4-option multiple-choice payload where every choice string is guaranteed unique
 * and each distractor retains its targeted misconception note.
 *
 * @param {{ text: string }} correctObj
 * @param {Array<{ text: string, whyWrong?: string }>} distractorObjs
 * @param {() => string} [fallbackFn] Optional fallback generator if a duplicate occurs
 */
export function buildChoiceSet(correctObj, distractorObjs, fallbackFn) {
  const seen = new Set([String(correctObj.text).trim()]);
  const uniqueDistractors = [];

  for (const d of distractorObjs) {
    const text = String(d.text).trim();
    if (!seen.has(text)) {
      seen.add(text);
      uniqueDistractors.push({ text, whyWrong: d.whyWrong || '', isCorrect: false });
    }
    if (uniqueDistractors.length === 3) break;
  }

  let safety = 0;
  while (uniqueDistractors.length < 3 && safety < 40) {
    safety++;
    const candidate = fallbackFn
      ? String(fallbackFn(safety)).trim()
      : `${correctObj.text} (${safety})`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      uniqueDistractors.push({
        text: candidate,
        whyWrong: 'Double-check each calculation step and watch signs/units carefully.',
        isCorrect: false
      });
    }
  }

  const all = shuffle([
    { text: String(correctObj.text).trim(), whyWrong: '', isCorrect: true },
    ...uniqueDistractors
  ]);

  const answerIndex = all.findIndex((o) => o.isCorrect);
  const choices = all.map((o) => o.text);
  const distractorReasons = all.map((o) => (o.isCorrect ? null : o.whyWrong));

  return { choices, answerIndex, distractorReasons };
}

export const NAMES = [
  'Maya', 'Lucas', 'Jordan', 'Sofia', 'Ethan', 'Nadia', 'Caleb', 'Priya',
  'Owen', 'Zoe', 'Marcus', 'Elena', 'Devon', 'Hannah', 'Leo', 'Aria'
];

export const ITEMS = [
  'notebooks', 'stickers', 'water bottles', 'markers', 'soccer balls',
  'comic books', 'headphones', 'backpacks', 'granola bars', 'pencils'
];
