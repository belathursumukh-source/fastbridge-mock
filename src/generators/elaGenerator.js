import { pick, sampleN, shuffle, buildChoiceSet } from './rng.js';
import {
  ROOT_BANK,
  TRUE_MORPH_PAIRS,
  FALSE_MORPH_PAIRS,
  WORD_FAMILIES,
  SPELLING_ITEMS,
  CONFUSABLE_ITEMS,
  VOCAB_BANK,
  ANALOGY_POOLS,
  CONNOTATION_ITEMS,
  FIGURATIVE_ITEMS,
  GRAMMAR_CONVENTIONS_ITEMS
} from './elaLexicon.js';
import { PASSAGE_BLUEPRINTS } from './elaPassages.js';

export const ELA_TEMPLATES = [
  // =========================================================
  // MORPH — MORPHOLOGY & WORD ROOTS
  // =========================================================
  {
    id: 'morph_root_meaning',
    domain: 'MORPH',
    skillName: 'Greek & Latin Roots & Affixes',
    difficulty: 2,
    generate(targetDifficulty = 2) {
      const matchingRoots = ROOT_BANK.filter((r) => Math.abs(r.difficulty - targetDifficulty) <= 1);
      const rootEntry = pick(matchingRoots.length ? matchingRoots : ROOT_BANK);
      const targetWord = pick(rootEntry.words);
      const otherRoots = sampleN(ROOT_BANK.filter((r) => r.root !== rootEntry.root), 3);
      const unrelatedWords = otherRoots.map((r) => ({
        text: r.words[0].def,
        whyWrong: `Watch the root! "${targetWord.word}" contains the ${rootEntry.origin} root "${rootEntry.root}" (${rootEntry.meaning}), not "${r.root}" (${r.meaning}).`
      }));

      const choiceData = buildChoiceSet(
        { text: targetWord.def },
        unrelatedWords
      );

      return {
        prompt: `Using its root and affixes, what does the word "${targetWord.word}" mean?`,
        ...choiceData,
        steps: [
          `Break "${targetWord.word}" into morphemes: ${targetWord.breakdown}.`,
          `The ${rootEntry.origin} root "${rootEntry.root}" means "${rootEntry.meaning}".`,
          `Putting the pieces together gives: "${targetWord.def}".`
        ],
        rule: `Root Spotlight: ${rootEntry.root} (${rootEntry.origin}) = "${rootEntry.meaning}". Break long words into prefix + root + suffix!`
      };
    }
  },

  {
    id: 'morph_shared_root_pair',
    domain: 'MORPH',
    skillName: 'True Morpheme Pair vs Look-Alike Trap',
    difficulty: 2,
    generate() {
      const truePair = pick(TRUE_MORPH_PAIRS);
      const falsePairs = sampleN(FALSE_MORPH_PAIRS, 3);

      const choiceData = buildChoiceSet(
        { text: `${truePair.a}  /  ${truePair.b}` },
        falsePairs.map((fp) => ({
          text: `${fp.a}  /  ${fp.b}`,
          whyWrong: `False look-alike trap! ${fp.note}`
        }))
      );

      return {
        prompt: `Which pair of words truly shares the SAME base root/morpheme meaning (rather than just sharing letters by coincidence)?`,
        ...choiceData,
        steps: [
          `Check whether one word’s meaning connects to the other’s core root.`,
          `"${truePair.a}" and "${truePair.b}" both share the root ${truePair.root}.`,
          `All other pairs are accidental spelling look-alikes.`
        ],
        rule: 'FastBridge Morphology Check: Ask "Does Word B actually share the meaning of Word A?" (e.g., moth/mother do NOT!).'
      };
    }
  },

  {
    id: 'morph_word_family_pos',
    domain: 'MORPH',
    skillName: 'Derivational Suffixes & Parts of Speech',
    difficulty: 3,
    generate() {
      const fam = pick(WORD_FAMILIES);
      const forms = fam.formsFixed || fam.forms;
      const sentObj = pick(fam.sentences);
      const correctWord = forms[sentObj.pos];

      const posNames = { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb' };
      const distractors = Object.entries(forms)
        .filter(([pos]) => pos !== sentObj.pos)
        .map(([pos, word]) => ({
          text: word,
          whyWrong: `"${word}" is a ${posNames[pos]}, whereas the blank requires a ${posNames[sentObj.pos]}!`
        }));

      const choiceData = buildChoiceSet({ text: correctWord }, distractors);

      return {
        prompt: `Choose the correctly derived word form to complete the sentence:\n"${sentObj.text}"`,
        ...choiceData,
        steps: [
          `Check the grammar role of the blank: this sentence needs a ${posNames[sentObj.pos]}.`,
          `"${correctWord}" uses the ${posNames[sentObj.pos]} suffix form from this word family.`
        ],
        rule: 'Common derivational suffixes: -tion/-ment/-ance (noun) | -ize/-ate (verb) | -ive/-ous/-al (adjective) | -ly (adverb).'
      };
    }
  },

  {
    id: 'morph_root_transfer',
    domain: 'MORPH',
    skillName: 'Apply Root Knowledge to Unfamiliar Words',
    difficulty: 3,
    generate() {
      const pool = ROOT_BANK.filter((r) => r.words.length >= 2);
      const rootEntry = pick(pool);
      const [known, target] = sampleN(rootEntry.words, 2);
      const otherRoots = sampleN(ROOT_BANK.filter((r) => r.root !== rootEntry.root), 3);

      const choiceData = buildChoiceSet(
        { text: `${rootEntry.meaning} (as in "${target.def}")` },
        otherRoots.map((or) => ({
          text: `${or.meaning} (as in "${or.words[0].def}")`,
          whyWrong: `Notice the shared letters "${rootEntry.root}" in "${known.word}" and "${target.word}" — both carry the meaning "${rootEntry.meaning}".`
        }))
      );

      return {
        prompt: `Knowing that "${known.word}" means "${known.def}", what core idea does the shared root give to the word "${target.word}"?`,
        ...choiceData,
        steps: [
          `Identify the shared morpheme between "${known.word}" and "${target.word}": "${rootEntry.root}".`,
          `Since "${rootEntry.root}" means "${rootEntry.meaning}", "${target.word}" means "${target.def}".`
        ],
        rule: 'Compare an unfamiliar test word to a simpler cousin word you already know with the same root!'
      };
    }
  },

  // =========================================================
  // ORTHO — ORTHOGRAPHY, SPELLING & CONVENTIONS
  // =========================================================
  {
    id: 'ortho_spelling_error',
    domain: 'ORTHO',
    skillName: 'Identify Accurate Spelling Patterns',
    difficulty: 2,
    generate(targetDifficulty = 2) {
      const pool = SPELLING_ITEMS.filter((s) => Math.abs(s.difficulty - targetDifficulty) <= 1);
      const target = pick(pool.length ? pool : SPELLING_ITEMS);
      const fillers = sampleN(SPELLING_ITEMS.filter((s) => s.correct !== target.correct), 3);

      const findMisspelled = Math.random() < 0.5;
      if (findMisspelled) {
        const choiceData = buildChoiceSet(
          { text: target.wrong },
          fillers.map((f) => ({
            text: f.correct,
            whyWrong: `"${f.correct}" is spelled correctly! Look closely for double consonants or vowel swaps in "${target.wrong}".`
          }))
        );
        return {
          prompt: `Which word is MISSPELLED?`,
          ...choiceData,
          steps: [
            `Check each word carefully syllable by syllable.`,
            `"${target.wrong}" is misspelled; the correct spelling is "${target.correct}".`,
            target.rule
          ],
          rule: target.rule
        };
      }

      const w = target.correct;
      const decoys = target.misspellings;

      const choiceData = buildChoiceSet(
        { text: w },
        decoys.map((d) => ({
          text: d,
          whyWrong: `"${d}" is misspelled. ${target.rule}`
        })),
        (k) => `${w.slice(0, -1)}${k}`
      );

      return {
        prompt: `Which spelling of the word is CORRECT?`,
        ...choiceData,
        steps: [
          `Apply standard English spelling rules: ${target.rule}`,
          `The correct spelling is "${w}".`
        ],
        rule: target.rule
      };
    }
  },

  {
    id: 'ortho_confusable_words',
    domain: 'ORTHO',
    skillName: 'Frequently Confused Words & Homophones',
    difficulty: 2,
    generate() {
      const group = pick(CONFUSABLE_ITEMS);
      const variant = pick(group.variants);
      const otherGroupWords = sampleN(
        CONFUSABLE_ITEMS.filter((g) => g.pair !== group.pair).flatMap((g) => g.variants.map((v) => v.answer)),
        2
      );

      const choiceData = buildChoiceSet(
        { text: variant.answer },
        [
          {
            text: variant.distractor,
            whyWrong: `Confusable pair trap (${group.pair}): ${variant.rule}`
          },
          ...otherGroupWords.map((w) => ({
            text: w,
            whyWrong: `"${w}" does not fit the meaning or part of speech needed in this sentence.`
          }))
        ]
      );

      return {
        prompt: `Choose the correct word to complete the sentence:\n"${variant.sentence}"`,
        ...choiceData,
        steps: [
          `Identify the part of speech and meaning needed in the blank.`,
          variant.rule,
          `Correct choice: "${variant.answer}".`
        ],
        rule: variant.rule
      };
    }
  },

  {
    id: 'ortho_grammar_craft',
    domain: 'ORTHO',
    skillName: 'Punctuation, Modifiers & Agreement',
    difficulty: 3,
    generate(targetDifficulty = 3) {
      const pool = GRAMMAR_CONVENTIONS_ITEMS.filter((g) => Math.abs(g.difficulty - targetDifficulty) <= 1);
      const item = pick(pool.length ? pool : GRAMMAR_CONVENTIONS_ITEMS);

      const choiceData = buildChoiceSet(
        { text: item.correct },
        item.distractors.map((d) => ({ text: d.text, whyWrong: d.whyWrong }))
      );

      return {
        prompt: `Which sentence is written with CORRECT grammar, punctuation, and clarity? (${item.skill})`,
        ...choiceData,
        steps: [
          `Check clause boundaries, subject-verb agreement, and modifier placement.`,
          item.rule
        ],
        rule: item.rule
      };
    }
  },

  // =========================================================
  // VOCAB — VOCABULARY, ANALOGIES, CONNOTATION & FIGURATIVE
  // =========================================================
  {
    id: 'vocab_context_clues',
    domain: 'VOCAB',
    skillName: 'Academic Vocabulary in Context',
    difficulty: 2,
    generate(targetDifficulty = 2) {
      const pool = VOCAB_BANK.filter((v) => Math.abs(v.difficulty - targetDifficulty) <= 1);
      const entry = pick(pool.length ? pool : VOCAB_BANK);
      const frame = pick(entry.frames);
      const sentence = frame.replace('_____', entry.word.toUpperCase());

      const choiceData = buildChoiceSet(
        { text: entry.correctDef },
        entry.distractors.map((d) => ({ text: d.def, whyWrong: d.trap }))
      );

      return {
        prompt: `Read the sentence and determine the best meaning of ${entry.word.toUpperCase()}:\n"${sentence}"`,
        ...choiceData,
        steps: [
          `Cover ${entry.word.toUpperCase()} and read the surrounding context clues in the sentence.`,
          `Notice whether the clues show contrast, cause/effect, or an example.`,
          `"${entry.correctDef}" matches both the tone and logic of the sentence.`
        ],
        rule: 'Use the IDEAS strategy: substitute your chosen definition back into the blank to verify it makes full sense!'
      };
    }
  },

  {
    id: 'vocab_analogies',
    domain: 'VOCAB',
    skillName: 'Word Relationship Analogies',
    difficulty: 2,
    generate() {
      const pool = pick(ANALOGY_POOLS);
      const [stemPair, answerPair] = sampleN(pool.pairs, 2);
      const otherPools = sampleN(ANALOGY_POOLS.filter((p) => p.relation !== pool.relation), 3);

      const distractors = [
        {
          text: `${answerPair[1]} : ${answerPair[0]}`,
          whyWrong: `Order reversal trap! Check the direction of the stem (${stemPair[0]} → ${stemPair[1]}): you flipped the pair backward!`
        },
        ...otherPools.slice(0, 2).map((op) => {
          const p = pick(op.pairs);
          return {
            text: `${p[0]} : ${p[1]}`,
            whyWrong: `Wrong relationship type! "${p[0]} : ${p[1]}" shows ${op.relation}, whereas the stem shows ${pool.relation}.`
          };
        })
      ];

      const choiceData = buildChoiceSet(
        { text: `${answerPair[0]} : ${answerPair[1]}` },
        distractors
      );

      return {
        prompt: `Complete the analogy by selecting the pair with the SAME relationship and order:\n${stemPair[0]} : ${stemPair[1]}  ::  ______ : ______`,
        ...choiceData,
        steps: [
          `Build a "bridge sentence" for the stem pair (${pool.relation}).`,
          `Notice the exact order from left to right: ${stemPair[0]} → ${stemPair[1]}.`,
          `${answerPair[0]} : ${answerPair[1]} follows the exact same bridge in the same order.`
        ],
        rule: 'Always write a quick "bridge sentence" connecting Word 1 to Word 2, and check LEFT-TO-RIGHT order!'
      };
    }
  },

  {
    id: 'vocab_connotation',
    domain: 'VOCAB',
    skillName: 'Shades of Meaning & Connotation',
    difficulty: 3,
    generate() {
      const item = pick(CONNOTATION_ITEMS);
      const correctWord = item.askTone === 'positive' ? item.positive : item.negative;
      const oppositeWord = item.askTone === 'positive' ? item.negative : item.positive;

      const choiceData = buildChoiceSet(
        { text: correctWord },
        [
          {
            text: oppositeWord,
            whyWrong: `Connotation mismatch! ${item.explanation}`
          },
          {
            text: item.neutral,
            whyWrong: `"${item.neutral}" is overly neutral and lacks the specific ${item.askTone} emphasis signaled by the clues.`
          },
          {
            text: item.askTone === 'positive' ? 'careless' : 'generous',
            whyWrong: 'Does not fit the dictionary meaning required by the context.'
          }
        ]
      );

      return {
        prompt: `Which word BEST fits the ${item.askTone.toUpperCase()} tone and meaning of the sentence?\n"${item.sentence}"`,
        ...choiceData,
        steps: [
          `Decide whether the sentence praises (positive) or criticizes (negative) the subject.`,
          item.explanation
        ],
        rule: 'Denotation = dictionary definition; Connotation = emotional charge (+, −, or neutral). Match the sentence’s attitude!'
      };
    }
  },

  {
    id: 'vocab_figurative_effect',
    domain: 'VOCAB',
    skillName: 'Figurative Language & Rhetorical Effect',
    difficulty: 3,
    generate() {
      const item = pick(FIGURATIVE_ITEMS);
      const choiceData = buildChoiceSet(
        { text: item.correct },
        item.distractors.map((d) => ({ text: d.text, whyWrong: d.trap }))
      );

      return {
        prompt: `Read the excerpt:\n"${item.excerpt}"\n\n${item.question}`,
        ...choiceData,
        steps: [
          `Identify the figurative device: ${item.device}.`,
          `Ask what non-literal feeling, contrast, or emphasis it creates for the reader.`,
          `"${item.correct}" captures the intended effect.`
        ],
        rule: item.rule
      };
    }
  },

  // =========================================================
  // COMP — PASSAGE COMPREHENSION
  // =========================================================
  {
    id: 'comp_passage_item',
    domain: 'COMP',
    skillName: 'Reading Passage Comprehension',
    difficulty: 3,
    generate(targetDifficulty = 2, usedPassageIds = []) {
      let pool = PASSAGE_BLUEPRINTS.filter((p) => !usedPassageIds.includes(p.id));
      if (pool.length === 0) pool = PASSAGE_BLUEPRINTS;

      const sorted = [...pool].sort(
        (a, b) => Math.abs(a.difficulty - targetDifficulty) - Math.abs(b.difficulty - targetDifficulty) + (Math.random() - 0.5) * 0.8
      );
      const bp = sorted[0];
      const built = bp.build();

      return {
        passageId: bp.id,
        passage: {
          title: built.title,
          genre: bp.genre,
          paragraphs: built.paragraphs
        },
        skillName: built.skillName,
        difficulty: bp.difficulty,
        prompt: built.prompt,
        choices: built.choices,
        answerIndex: built.answerIndex,
        distractorReasons: built.distractorReasons,
        steps: built.steps,
        rule: built.rule
      };
    }
  }
];

/**
 * Generates a single procedural ELA question matching targetDifficulty (1..4)
 * and optionally restricted to allowedDomains or specific templateId.
 */
export function generateElaQuestion({
  targetDifficulty = 2,
  allowedDomains = null,
  excludeTemplateIds = [],
  usedPassageIds = [],
  forceTemplateId = null
} = {}) {
  let chosen = null;

  if (forceTemplateId) {
    chosen = ELA_TEMPLATES.find((t) => t.id === forceTemplateId) || ELA_TEMPLATES[0];
  } else {
    let pool = ELA_TEMPLATES;
    if (allowedDomains && allowedDomains.length > 0) {
      const df = pool.filter((t) => allowedDomains.includes(t.domain));
      if (df.length > 0) pool = df;
    }

    // For non-COMP templates, prefer not repeating the exact same template back-to-back
    const nonCompRecent = excludeTemplateIds.slice(-3);
    const fresh = pool.filter((t) => t.domain === 'COMP' || !nonCompRecent.includes(t.id));
    if (fresh.length > 0) pool = fresh;

    const scored = pool.map((t) => ({
      t,
      dist: Math.abs(t.difficulty - targetDifficulty) + Math.random() * 0.75
    }));
    scored.sort((a, b) => a.dist - b.dist);
    chosen = pick(scored.slice(0, Math.min(3, scored.length)).map((s) => s.t));
  }

  const built = chosen.generate(targetDifficulty, usedPassageIds);

  return {
    id: `e_${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    subject: 'ela',
    templateId: chosen.id,
    domain: chosen.domain,
    skillName: built.skillName || chosen.skillName,
    difficulty: built.difficulty || chosen.difficulty,
    calculatorAllowed: false,
    passage: null,
    visualHtml: null,
    ...built
  };
}
