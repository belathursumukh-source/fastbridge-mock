/**
 * Structured linguistic knowledge base for procedural FastBridge aReading generation:
 * Morphology (roots, affixes, word families, false look-alikes),
 * Orthography & Conventions (spelling rules, homophones, grammar/punctuation),
 * Vocabulary (Tier-2 context clues, analogies, connotation, multiple-meaning, figurative language).
 */

export const ROOT_BANK = [
  {
    root: 'chron',
    origin: 'Greek',
    meaning: 'time',
    difficulty: 2,
    words: [
      { word: 'chronological', def: 'arranged in order of time', breakdown: 'chrono (time) + -logical (order/study)' },
      { word: 'synchronize', def: 'cause to happen at the exact same time', breakdown: 'syn- (together) + chron (time) + -ize (make)' },
      { word: 'chronic', def: 'persisting over a long period of time', breakdown: 'chron (time) + -ic (pertaining to)' },
      { word: 'anachronism', def: 'something placed in the wrong historical time period', breakdown: 'ana- (against/back) + chron (time) + -ism' }
    ]
  },
  {
    root: 'struct',
    origin: 'Latin',
    meaning: 'build',
    difficulty: 1,
    words: [
      { word: 'reconstruct', def: 'build or assemble again after damage', breakdown: 're- (again) + con- (together) + struct (build)' },
      { word: 'infrastructure', def: 'the underlying framework built to support a city or system', breakdown: 'infra- (below) + struct (build) + -ure' },
      { word: 'obstruct', def: 'block or build a barrier in the way of', breakdown: 'ob- (against) + struct (build)' }
    ]
  },
  {
    root: 'dict',
    origin: 'Latin',
    meaning: 'say or speak',
    difficulty: 2,
    words: [
      { word: 'contradict', def: 'speak against or assert the opposite of', breakdown: 'contra- (against) + dict (speak)' },
      { word: 'predictable', def: 'able to be stated or forecast beforehand', breakdown: 'pre- (before) + dict (say) + -able (able to be)' },
      { word: 'verdict', def: 'a formal spoken judgment or decision', breakdown: 'ver (truth) + dict (speak)' },
      { word: 'edict', def: 'an official order proclaimed by an authority', breakdown: 'e- (out) + dict (speak)' }
    ]
  },
  {
    root: 'cred',
    origin: 'Latin',
    meaning: 'believe or trust',
    difficulty: 2,
    words: [
      { word: 'credible', def: 'able to be believed; trustworthy', breakdown: 'cred (believe) + -ible (able to be)' },
      { word: 'incredulous', def: 'unwilling or unable to believe something', breakdown: 'in- (not) + cred (believe) + -ulous' },
      { word: 'discredit', def: 'harm the reputation or believability of', breakdown: 'dis- (away/reverse) + cred (trust)' }
    ]
  },
  {
    root: 'rupt',
    origin: 'Latin',
    meaning: 'break or burst',
    difficulty: 2,
    words: [
      { word: 'disruptive', def: 'tending to break apart or interrupt order', breakdown: 'dis- (apart) + rupt (break) + -ive' },
      { word: 'abruptly', def: 'suddenly, as if breaking off without warning', breakdown: 'ab- (away) + rupt (break) + -ly' },
      { word: 'bankrupt', def: 'financially broken; unable to pay debts', breakdown: 'bank (bench/counter) + rupt (broken)' }
    ]
  },
  {
    root: 'spect',
    origin: 'Latin',
    meaning: 'look or observe',
    difficulty: 1,
    words: [
      { word: 'retrospect', def: 'a look back at past events', breakdown: 'retro- (backward) + spect (look)' },
      { word: 'introspective', def: 'tending to look inward at one’s own thoughts', breakdown: 'intro- (inward) + spect (look) + -ive' },
      { word: 'conspicuous', def: 'standing out clearly to the eye; easy to notice', breakdown: 'con- (thoroughly) + spic/spect (look) + -uous' }
    ]
  },
  {
    root: 'tract',
    origin: 'Latin',
    meaning: 'pull or draw',
    difficulty: 2,
    words: [
      { word: 'retract', def: 'pull or draw back a statement or object', breakdown: 're- (back) + tract (pull)' },
      { word: 'protracted', def: 'drawn out or lengthened in time', breakdown: 'pro- (forward) + tract (draw) + -ed' },
      { word: 'detract', def: 'take away or pull value from something', breakdown: 'de- (away/down) + tract (pull)' }
    ]
  },
  {
    root: 'port',
    origin: 'Latin',
    meaning: 'carry',
    difficulty: 1,
    words: [
      { word: 'portable', def: 'easily carried or moved from place to place', breakdown: 'port (carry) + -able (able to be)' },
      { word: 'export', def: 'send or carry goods out to another country', breakdown: 'ex- (out) + port (carry)' },
      { word: 'portfolio', def: 'a flat case for carrying loose papers or artwork', breakdown: 'port (carry) + folio (leaf/sheet)' }
    ]
  },
  {
    root: 'vert',
    origin: 'Latin',
    meaning: 'turn',
    difficulty: 3,
    words: [
      { word: 'revert', def: 'turn or go back to a previous state', breakdown: 're- (back) + vert (turn)' },
      { word: 'avert', def: 'turn away from or prevent something undesirable', breakdown: 'a- (away) + vert (turn)' },
      { word: 'divert', def: 'turn aside from an original path or course', breakdown: 'di- (aside) + vert (turn)' },
      { word: 'irreversible', def: 'unable to be turned back or undone', breakdown: 'ir- (not) + re- (back) + vers (turn) + -ible' }
    ]
  },
  {
    root: 'bene',
    origin: 'Latin',
    meaning: 'good or well',
    difficulty: 3,
    words: [
      { word: 'benevolent', def: 'well-meaning and kindly toward others', breakdown: 'bene (good) + vol (wish) + -ent' },
      { word: 'beneficial', def: 'producing good or helpful results', breakdown: 'bene (good) + fic (make) + -ial' },
      { word: 'benefactor', def: 'a person who gives money or good help to a cause', breakdown: 'bene (good) + fact (do/make) + -or' }
    ]
  },
  {
    root: 'mal',
    origin: 'Latin',
    meaning: 'bad or ill',
    difficulty: 3,
    words: [
      { word: 'malfunction', def: 'fail to work or perform properly', breakdown: 'mal (bad) + function (work)' },
      { word: 'malicious', def: 'intending to do harm or ill toward others', breakdown: 'mal (bad) + -icious (full of)' },
      { word: 'dismal', def: 'gloomy, bleak, or causing bad spirits', breakdown: 'dis- + mal (bad days)' }
    ]
  },
  {
    root: 'path',
    origin: 'Greek',
    meaning: 'feeling or suffering',
    difficulty: 3,
    words: [
      { word: 'empathy', def: 'the ability to understand and share another person’s feelings', breakdown: 'em- (in) + path (feeling) + -y' },
      { word: 'apathy', def: 'lack of interest, emotion, or feeling', breakdown: 'a- (without) + path (feeling) + -y' },
      { word: 'sympathetic', def: 'showing shared feeling or compassion for someone’s trouble', breakdown: 'sym- (together) + path (feeling) + -etic' }
    ]
  },
  {
    root: 'mit',
    origin: 'Latin',
    meaning: 'send',
    difficulty: 3,
    words: [
      { word: 'transmit', def: 'send across from one person or place to another', breakdown: 'trans- (across) + mit (send)' },
      { word: 'emit', def: 'send out or release light, heat, or sound', breakdown: 'e- (out) + mit (send)' },
      { word: 'intermittent', def: 'stopping and starting at intervals; sent between pauses', breakdown: 'inter- (between) + mit (send) + -ent' }
    ]
  },
  {
    root: 'morph',
    origin: 'Greek',
    meaning: 'form or shape',
    difficulty: 4,
    words: [
      { word: 'metamorphosis', def: 'a dramatic transformation in form or structure', breakdown: 'meta- (change) + morph (form) + -osis' },
      { word: 'amorphous', def: 'without a clearly defined shape or form', breakdown: 'a- (without) + morph (shape) + -ous' }
    ]
  },
  {
    root: 'aud',
    origin: 'Latin',
    meaning: 'hear',
    difficulty: 1,
    words: [
      { word: 'inaudible', def: 'impossible to hear clearly', breakdown: 'in- (not) + aud (hear) + -ible (able to be)' },
      { word: 'auditory', def: 'relating to the sense of hearing', breakdown: 'aud (hear) + -ory' }
    ]
  },
  {
    root: 'hydro',
    origin: 'Greek',
    meaning: 'water',
    difficulty: 1,
    words: [
      { word: 'dehydrate', def: 'remove water or moisture from', breakdown: 'de- (remove) + hydr (water) + -ate' },
      { word: 'hydroelectric', def: 'generating electricity using flowing water', breakdown: 'hydro (water) + electric' }
    ]
  }
];

export const TRUE_MORPH_PAIRS = [
  { a: 'predict', b: 'dictate', root: 'dict (speak/say)' },
  { a: 'transport', b: 'portable', root: 'port (carry)' },
  { a: 'construct', b: 'destruction', root: 'struct (build)' },
  { a: 'chronology', b: 'synchronize', root: 'chron (time)' },
  { a: 'inspect', b: 'spectator', root: 'spect (look)' },
  { a: 'audible', b: 'auditorium', root: 'aud (hear)' },
  { a: 'attract', b: 'traction', root: 'tract (pull)' },
  { a: 'credible', b: 'incredulous', root: 'cred (believe)' },
  { a: 'interrupt', b: 'erupt', root: 'rupt (break)' },
  { a: 'transmit', b: 'mission', root: 'mit/miss (send)' },
  { a: 'empathy', b: 'sympathetic', root: 'path (feeling)' },
  { a: 'beneficial', b: 'benevolent', root: 'bene (good)' }
];

export const FALSE_MORPH_PAIRS = [
  { a: 'moth', b: 'mother', note: '"mother" is a single base word — it does not mean "one who moths".' },
  { a: 'carpet', b: 'car', note: '"carpet" comes from Latin for woolen cloth, completely unrelated to "car".' },
  { a: 'corner', b: 'corn', note: '"corner" relates to horn/angle, not the grain "corn".' },
  { a: 'hamper', b: 'ham', note: '"hamper" has no shared root meaning with "ham".' },
  { a: 'butter', b: 'butterfly', note: 'In modern morphology, "butterfly" is not derived from spreading "butter".' },
  { a: 'planet', b: 'plan', note: '"planet" comes from Greek for "wanderer", unrelated to "plan".' },
  { a: 'number', b: 'numb', note: '"numb" means lacking sensation, while "number" comes from counting (numerus).' },
  { a: 'listen', b: 'list', note: '"listen" and "list" (an itemized series) have different historical origins.' },
  { a: 'season', b: 'sea', note: '"season" comes from sowing/time, unrelated to ocean "sea".' },
  { a: 'dollar', b: 'doll', note: '"dollar" comes from "thaler" (a silver coin), unrelated to "doll".' }
];

export const WORD_FAMILIES = [
  {
    difficulty: 2,
    forms: { noun: 'persuasion', verb: 'persuade', adj: 'persuasive', adv: 'persuasively' },
    sentences: [
      { pos: 'verb', text: 'The student council tried to _____ the principal to add an extra outdoor lunch day.' },
      { pos: 'adj', text: 'Her _____ argument included reliable data and a clear counterargument.' },
      { pos: 'adv', text: 'He spoke so _____ during the debate that three undecided voters changed their minds.' },
      { pos: 'noun', text: 'It took gentle _____ before the nervous puppy stepped onto the grass.' }
    ]
  },
  {
    difficulty: 2,
    forms: { noun: 'innovation', verb: 'innovate', adj: 'innovative', adv: 'innovatively' },
    sentences: [
      { pos: 'adj', text: 'The science fair winners designed an _____ solar-powered water filter.' },
      { pos: 'noun', text: 'Every major technological _____ begins with someone asking a curious question.' },
      { pos: 'verb', text: 'Engineers must constantly _____ to make batteries lighter and safer.' },
      { pos: 'adv', text: 'The theater crew solved the lighting problem _____ using simple mirrors.' }
    ]
  },
  {
    difficulty: 3,
    forms: { noun: 'persistence', verb: 'persist', adj: 'persistent', adv: 'persistently' },
    sentences: [
      { pos: 'noun', text: 'Through steady _____ and daily practice, she mastered the violin concerto.' },
      { pos: 'adj', text: 'A _____ drizzle kept the soccer field muddy all afternoon.' },
      { pos: 'verb', text: 'If the software glitches _____ after restarting, save your work and update the app.' },
      { pos: 'adv', text: 'The detective _____ reviewed every clue until the mystery made sense.' }
    ]
  },
  {
    difficulty: 3,
    forms: { noun: 'analyzing', verb: 'analyze', adj: 'analytical', adv: 'analytically' },
    formsFixed: { noun: 'analysis', verb: 'analyze', adj: 'analytical', adv: 'analytically' },
    sentences: [
      { pos: 'noun', text: 'After a careful _____ of the survey results, the club chose Friday for the event.' },
      { pos: 'verb', text: 'Scientists _____ ice cores to learn what Earth’s climate was like thousands of years ago.' },
      { pos: 'adj', text: 'Strong readers take an _____ approach rather than accepting headlines at face value.' },
      { pos: 'adv', text: 'She broke down the math problem _____ instead of guessing.' }
    ]
  },
  {
    difficulty: 4,
    forms: { noun: 'ambiguity', verb: 'disambiguate', adj: 'ambiguous', adv: 'ambiguously' },
    sentences: [
      { pos: 'adj', text: 'Because the instructions were _____, half the class built the model backward.' },
      { pos: 'noun', text: 'Clear legal contracts avoid _____ so both sides agree on every term.' },
      { pos: 'adv', text: 'The character answered _____ to keep his true loyalty a secret.' },
      { pos: 'verb', text: 'Adding parentheses helps _____ which operation comes first in a complex formula.' }
    ]
  }
];

export const SPELLING_ITEMS = [
  { correct: 'accommodate', wrong: 'acommodate', misspellings: ['acommodate', 'accomodate', 'acomodate'], rule: 'accommodate has double c and double m (two cots, two mattresses).', difficulty: 3 },
  { correct: 'necessary', wrong: 'neccessary', misspellings: ['neccessary', 'necesary', 'neccessery'], rule: 'necessary has one c and double s (one collar, two sleeves).', difficulty: 2 },
  { correct: 'separate', wrong: 'seperate', misspellings: ['seperate', 'separete', 'seprate'], rule: 'separate has "a rat" in the middle (sep-a-rate).', difficulty: 2 },
  { correct: 'definitely', wrong: 'definately', misspellings: ['definately', 'definetly', 'definitly'], rule: 'definitely comes from "finite" — use i, never a.', difficulty: 2 },
  { correct: 'occurred', wrong: 'occured', misspellings: ['occured', 'ocurred', 'occurrred'], rule: 'Double the final r before adding -ed on stressed final syllables (occur → occurred).', difficulty: 2 },
  { correct: 'noticeable', wrong: 'noticable', misspellings: ['noticable', 'noticeble', 'notisabel'], rule: 'Keep the silent e before -able when preceded by a soft c or g (notice + able).', difficulty: 3 },
  { correct: 'independent', wrong: 'independant', misspellings: ['independant', 'indapendent', 'indipendent'], rule: 'dependent and independent both end in -ent, not -ant.', difficulty: 2 },
  { correct: 'embarrass', wrong: 'embarass', misspellings: ['embarass', 'embarras', 'imbarrass'], rule: 'embarrass has double r and double s.', difficulty: 3 },
  { correct: 'receive', wrong: 'recieve', misspellings: ['recieve', 'receeve', 'recive'], rule: '"i before e, except after c" → receive.', difficulty: 1 },
  { correct: 'conscience', wrong: 'consience', misspellings: ['consience', 'conscence', 'consciense'], rule: 'conscience combines con- + science (sc).', difficulty: 3 },
  { correct: 'privileged', wrong: 'priviledged', misspellings: ['priviledged', 'priviliged', 'preveliged'], rule: 'privilege ends in -lege with no d!', difficulty: 4 },
  { correct: 'rhythm', wrong: 'rythm', misspellings: ['rythm', 'rhythym', 'rhythem'], rule: 'rhythm has two h’s (Rhythm Has Your Two Hips Moving).', difficulty: 3 },
  { correct: 'weird', wrong: 'wierd', misspellings: ['wierd', 'weard', 'weerd'], rule: 'weird is a famous exception to "i before e".', difficulty: 1 },
  { correct: 'maintenance', wrong: 'maintainance', misspellings: ['maintainance', 'maintenence', 'maintanance'], rule: 'maintenance drops the i from maintain and uses -tenance.', difficulty: 4 },
  { correct: 'recommend', wrong: 'reccommend', misspellings: ['reccommend', 'recomend', 'recommand'], rule: 're- + commend → one c, double m.', difficulty: 2 },
  { correct: 'responsible', wrong: 'responsable', misspellings: ['responsable', 'responcible', 'responsibal'], rule: 'responsible ends in -ible, not -able.', difficulty: 2 }
];

export const CONFUSABLE_ITEMS = [
  {
    difficulty: 2,
    pair: 'affect / effect',
    variants: [
      {
        sentence: 'Lack of sleep can negatively _____ your focus during an adaptive test.',
        answer: 'affect',
        distractor: 'effect',
        rule: 'affect (Verb) = to influence or change; effect (Noun) = the result.'
      },
      {
        sentence: 'The new study schedule had an immediate positive _____ on her math accuracy.',
        answer: 'effect',
        distractor: 'affect',
        rule: 'Use "effect" as a noun meaning outcome or result ("an ... effect").'
      }
    ]
  },
  {
    difficulty: 2,
    pair: 'principal / principle',
    variants: [
      {
        sentence: 'A core scientific _____ explains why warm air rises above cooler air.',
        answer: 'principle',
        distractor: 'principal',
        rule: 'principle = a rule, law, or belief; principal = school leader or main ("princiPAL is your pal").'
      },
      {
        sentence: 'The school _____ congratulated the robotics team on reaching the finals.',
        answer: 'principal',
        distractor: 'principle',
        rule: 'principal refers to the head of a school (or "main/primary").'
      }
    ]
  },
  {
    difficulty: 3,
    pair: 'complement / compliment',
    variants: [
      {
        sentence: 'The tart berries _____ the sweet vanilla yogurt perfectly.',
        answer: 'complement',
        distractor: 'compliment',
        rule: 'complement (with an e, like "complete") = goes well with or completes; compliment = praise.'
      },
      {
        sentence: 'The coach gave the defenders a sincere _____ after their shutout game.',
        answer: 'compliment',
        distractor: 'complement',
        rule: 'compliment (with an i, like "I praise") = a kind remark or praise.'
      }
    ]
  },
  {
    difficulty: 3,
    pair: 'stationary / stationery',
    variants: [
      {
        sentence: 'During the windstorm, the anchored buoy remained completely _____ in the harbor.',
        answer: 'stationary',
        distractor: 'stationery',
        rule: 'stationary (with -ary, like "stay") = still, not moving; stationery (with -ery, like "paper") = writing paper.'
      },
      {
        sentence: 'She wrote thank-you notes on heavy cream-colored _____.',
        answer: 'stationery',
        distractor: 'stationary',
        rule: 'stationery (-ery, like "paper") = envelopes and writing paper.'
      }
    ]
  },
  {
    difficulty: 3,
    pair: 'allusion / illusion',
    variants: [
      {
        sentence: 'Calling the long project "a Herculean task" is an _____ to Greek mythology.',
        answer: 'allusion',
        distractor: 'illusion',
        rule: 'allusion = an indirect reference to literature/history; illusion = a false visual trick.'
      },
      {
        sentence: 'Mirrors placed at clever angles created the optical _____ of an endless hallway.',
        answer: 'illusion',
        distractor: 'allusion',
        rule: 'illusion = something deceptive to the eyes or mind; allusion = a literary reference.'
      }
    ]
  },
  {
    difficulty: 2,
    pair: 'lose / loose',
    variants: [
      {
        sentence: 'Tie a double knot in your shoelaces so you do not _____ a shoe mid-sprint.',
        answer: 'lose',
        distractor: 'loose',
        rule: 'lose (verb, one o) = misplace or fail to win; loose (adj, two o’s) = not tight.'
      },
      {
        sentence: 'One _____ bolt on the bike rack rattled whenever the bus turned.',
        answer: 'loose',
        distractor: 'lose',
        rule: 'loose (rhymes with goose) = not tightly fastened.'
      }
    ]
  }
];

export const VOCAB_BANK = [
  {
    word: 'resilient',
    difficulty: 2,
    pos: 'adjective',
    correctDef: 'able to recover quickly from setbacks or difficult conditions',
    distractors: [
      { def: 'unwilling to listen to advice from teammates', trap: 'Confused recovery/strength with stubbornness.' },
      { def: 'easily broken under slight pressure', trap: 'Opposite meaning (antonym trap) — fragile vs resilient.' },
      { def: 'completely invisible from a distance', trap: 'No context support for visibility.' }
    ],
    frames: [
      'Even after losing the first two sets in the tournament, the _____ volleyball team stayed focused and rallied to win.',
      'Native prairie grasses are remarkably _____; after wildfires sweep through, their deep roots sprout fresh shoots within weeks.'
    ]
  },
  {
    word: 'ambiguous',
    difficulty: 3,
    pos: 'adjective',
    correctDef: 'unclear or open to more than one interpretation',
    distractors: [
      { def: 'written in unusually tiny print', trap: 'Literal physical detail not implied by context.' },
      { def: 'painfully direct and unmistakable', trap: 'Opposite meaning — ambiguous means vague, not crystal clear.' },
      { def: 'filled with eager excitement', trap: 'Confused with "ambitious"!' }
    ],
    frames: [
      'Because the lab prompt was _____, half the pairs measured temperature in Celsius while the rest recorded Fahrenheit.',
      'Her _____ text message—"See you at the usual spot later"—left everyone wondering whether she meant the library or the park.'
    ]
  },
  {
    word: 'meticulous',
    difficulty: 3,
    pos: 'adjective',
    correctDef: 'showing extreme care and precision about tiny details',
    distractors: [
      { def: 'rushed and careless in order to finish early', trap: 'Opposite meaning — careless vs careful.' },
      { def: 'loudly boasting about achievements', trap: 'Tone mismatch — meticulous focuses on thoroughness.' },
      { def: 'reluctant to spend any money', trap: 'Confused care with stinginess.' }
    ],
    frames: [
      'Restoring an antique pocket watch requires _____ hands; even a speck of dust on a tiny gear can throw off the timing.',
      'Unlike his hasty first draft, Leo’s final science report was _____, with labeled axes, exact units, and zero typos.'
    ]
  },
  {
    word: 'mitigate',
    difficulty: 4,
    pos: 'verb',
    correctDef: 'make something harmful or severe less intense or damaging',
    distractors: [
      { def: 'deliberately worsen an existing conflict', trap: 'Opposite meaning (antonym trap — aggravate vs mitigate).' },
      { def: 'move permanently from one region to another', trap: 'Sound-alike trap with "migrate"!' },
      { def: 'measure the exact temperature of', trap: 'No clue in the passage points to measurement.' }
    ],
    frames: [
      'To _____ flooding along the creek trail, engineers planted deep-rooted wetlands that absorb excess rainwater.',
      'Wearing reflective strips and a bright helmet helps _____ the risk of riding a bicycle at dusk.'
    ]
  },
  {
    word: 'skeptical',
    difficulty: 2,
    pos: 'adjective',
    correctDef: 'having doubts or questioning whether a claim is truly valid',
    distractors: [
      { def: 'instantly convinced without checking facts', trap: 'Opposite meaning (gullible vs skeptical).' },
      { def: 'thrilled about an upcoming trip', trap: 'Emotional mismatch with the doubt clues.' },
      { def: 'exhausted from working late', trap: 'Unrelated to evaluating evidence.' }
    ],
    frames: [
      'When the advertisement claimed a wristband could double anyone’s vertical jump overnight, Priya remained _____ until she checked independent tests.',
      'Good journalists stay _____ of dramatic rumors until multiple reliable sources confirm the details.'
    ]
  },
  {
    word: 'pragmatic',
    difficulty: 4,
    pos: 'adjective',
    correctDef: 'dealing with situations sensibly and practically rather than only idealistically',
    distractors: [
      { def: 'dreamy and disconnected from real limits', trap: 'Opposite meaning — pragmatic focuses on practical reality.' },
      { def: 'angry about small everyday delays', trap: 'Emotional tone mismatch.' },
      { def: 'repetitive and predictable', trap: 'Confused practical problem-solving with boring routine.' }
    ],
    frames: [
      'Rather than wishing for a million-dollar robotics budget, the _____ club captain reused spare motors from last year’s build.',
      'With only two days left before the showcase, Maya made the _____ choice to polish three strong slides instead of starting ten new ones.'
    ]
  },
  {
    word: 'ephemeral',
    difficulty: 4,
    pos: 'adjective',
    correctDef: 'lasting for only a very brief period of time',
    distractors: [
      { def: 'permanent and unchanged for centuries', trap: 'Opposite meaning (enduring vs ephemeral).' },
      { def: 'brightly illuminated at night', trap: 'Focused on light instead of short duration.' },
      { def: 'heavy and difficult to transport', trap: 'Physical weight is unrelated.' }
    ],
    frames: [
      'Desert wildflowers are famously _____; after a rare spring rainstorm, they bloom brilliantly for just a few days before vanishing.',
      'Unlike carved stone monuments, chalk murals on the sidewalk are _____ works of art meant to fade with the next rain.'
    ]
  },
  {
    word: 'plausible',
    difficulty: 3,
    pos: 'adjective',
    correctDef: 'seeming reasonable, believable, or likely to be true',
    distractors: [
      { def: 'completely absurd and impossible', trap: 'Opposite meaning — plausible means believable.' },
      { def: 'widely applauded by a large crowd', trap: 'Sound-alike trap with "applause"!' },
      { def: 'hidden strictly from public view', trap: 'Not supported by the reasoning clues.' }
    ],
    frames: [
      'Because footprints led straight toward the open window and muddy paw prints dotted the sill, the theory that a raccoon entered seemed entirely _____.',
      'Your hypothesis does not need to be proven yet, but it should offer a _____ explanation backed by basic science.'
    ]
  },
  {
    word: 'reluctant',
    difficulty: 1,
    pos: 'adjective',
    correctDef: 'hesitant or unwilling to do something',
    distractors: [
      { def: 'eager and enthusiastic to begin immediately', trap: 'Opposite meaning (eager vs reluctant).' },
      { def: 'confident in front of large audiences', trap: 'Mismatch with hesitation clue.' },
      { def: 'forgetful about daily responsibilities', trap: 'Hesitation is deliberate caution, not forgetfulness.' }
    ],
    frames: [
      'At first, Caleb was _____ to audition for the school play, worried he might freeze under the stage lights.',
      'Even though the water looked icy, the dogs were only _____ for a second before splashing in after the tennis ball.'
    ]
  },
  {
    word: 'abundant',
    difficulty: 1,
    pos: 'adjective',
    correctDef: 'existing in large, plentiful quantities',
    distractors: [
      { def: 'dangerously scarce and rare', trap: 'Opposite meaning (scarce vs abundant).' },
      { def: 'carefully locked in storage', trap: 'No context clue supports storage.' },
      { def: 'completely abandoned by residents', trap: 'Sound-alike trap with "abandoned"!' }
    ],
    frames: [
      'Thanks to steady spring rainfall and warm sunshine, strawberries were so _____ at the farmers’ market that prices dropped in half.',
      'Sunlight is an _____ energy source across the desert Southwest, shining more than 300 days each year.'
    ]
  },
  {
    word: 'exacerbate',
    difficulty: 4,
    pos: 'verb',
    correctDef: 'make an already bad problem or situation worse',
    distractors: [
      { def: 'calm down and smoothly resolve', trap: 'Opposite meaning (alleviate vs exacerbate).' },
      { def: 'carefully dig up ancient artifacts', trap: 'Sound-alike trap with "excavate"!' },
      { def: 'exaggerate a funny story', trap: 'Close spelling trap — exacerbate means worsen, not overstate.' }
    ],
    frames: [
      'Shouting back at an angry classmate will only _____ the disagreement instead of helping you talk it out.',
      'Cutting down coastal mangroves can _____ storm damage because those trees naturally slow incoming waves.'
    ]
  },
  {
    word: 'diligent',
    difficulty: 2,
    pos: 'adjective',
    correctDef: 'showing steady, careful, and hardworking effort',
    distractors: [
      { def: 'distracted and frequently quitting halfway', trap: 'Opposite meaning — diligent means steady effort.' },
      { def: 'generous with expensive gifts', trap: 'Trait mismatch.' },
      { def: 'easily startled by sudden noises', trap: 'Unrelated to work ethic.' }
    ],
    frames: [
      'Through _____ preparation—reviewing one domain each evening—Sofia raised her practice percentile from 52nd to 91st.',
      'Beavers are _____ builders, tirelessly repairing leaks in their dams whenever water levels shift.'
    ]
  }
];

export const ANALOGY_POOLS = [
  {
    relation: 'Degree / Intensity (mild → extreme)',
    difficulty: 2,
    pairs: [
      ['breeze', 'gale'],
      ['warm', 'scorching'],
      ['drizzle', 'downpour'],
      ['annoyed', 'furious'],
      ['dislike', 'detest'],
      ['thrifty', 'miserly']
    ]
  },
  {
    relation: 'Part to Whole',
    difficulty: 1,
    pairs: [
      ['stanza', 'poem'],
      ['petal', 'blossom'],
      ['chapter', 'novel'],
      ['pixel', 'screen'],
      ['rung', 'ladder'],
      ['scene', 'act']
    ]
  },
  {
    relation: 'Antonyms (Opposite Meanings)',
    difficulty: 2,
    pairs: [
      ['scarce', 'abundant'],
      ['expand', 'contract'],
      ['cautious', 'reckless'],
      ['harmony', 'discord'],
      ['opaque', 'transparent'],
      ['amplify', 'muffle']
    ]
  },
  {
    relation: 'Tool to Function / Action',
    difficulty: 2,
    pairs: [
      ['compass', 'navigate'],
      ['microscope', 'magnify'],
      ['thermometer', 'measure'],
      ['anchor', 'stabilize'],
      ['filter', 'purify'],
      ['rudder', 'steer']
    ]
  },
  {
    relation: 'Cause to Effect / Purpose',
    difficulty: 3,
    pairs: [
      ['friction', 'heat'],
      ['drought', 'famine'],
      ['practice', 'proficiency'],
      ['insomnia', 'fatigue'],
      ['spark', 'ignition']
    ]
  }
];

export const CONNOTATION_ITEMS = [
  {
    difficulty: 2,
    sentence: 'Even on a strict allowance, Jordan was _____ with his money, always comparing unit prices before buying.',
    positive: 'thrifty',
    negative: 'stingy',
    neutral: 'careful',
    askTone: 'positive',
    explanation: '"Thrifty" praises smart budgeting (positive connotation), whereas "stingy" criticizes someone as ungenerous (negative).'
  },
  {
    difficulty: 3,
    sentence: 'During the group brainstorm, Nadia’s _____ questioning uncovered two major flaws in the rocket design.',
    positive: 'curious',
    negative: 'nosy',
    neutral: 'frequent',
    askTone: 'positive',
    explanation: '"Curious" frames questioning as eager learning (positive), while "nosy" implies unwanted prying (negative).'
  },
  {
    difficulty: 3,
    sentence: 'The critic wrote that the coach was too _____ during post-game interviews, refusing to listen to reporters’ valid questions.',
    positive: 'confident',
    negative: 'arrogant',
    neutral: 'firm',
    askTone: 'negative',
    explanation: 'Because the sentence criticizes him for refusing to listen, the negative word "arrogant" fits the disapproving tone better than "confident".'
  },
  {
    difficulty: 3,
    sentence: 'Unlike a messy pile of papers, Maya kept a _____ binder with color-coded dividers for every unit.',
    positive: 'meticulous',
    negative: 'nitpicky',
    neutral: 'organized',
    askTone: 'positive',
    explanation: '"Meticulous" admires precision and care (positive), while "nitpicky" complains about fussing over trivial details (negative).'
  },
  {
    difficulty: 4,
    sentence: 'The editorial warned that the city’s _____ rules could discourage new small businesses from opening downtown.',
    positive: 'thorough',
    negative: 'rigid',
    neutral: 'detailed',
    askTone: 'negative',
    explanation: 'The word "warned" signals criticism, making "rigid" (inflexible/negative) match the author’s warning tone.'
  }
];

export const FIGURATIVE_ITEMS = [
  {
    difficulty: 2,
    device: 'Personification',
    excerpt: 'The autumn wind rattled the classroom windows, impatiently demanding to be let inside from the cold.',
    question: 'What does the figurative language ("impatiently demanding to be let inside") emphasize?',
    correct: 'The fierce, persistent force of the cold gusting wind against the glass',
    distractors: [
      { text: 'That the wind literally had a voice and could speak to students', trap: 'Literal interpretation trap — figurative language is non-literal!' },
      { text: 'That the classroom was dangerously overheated', trap: 'Unrelated to the storm imagery.' },
      { text: 'That the students forgot to close the doors', trap: 'The sentence focuses on the power of the wind, not student behavior.' }
    ],
    rule: 'Personification gives human emotions/actions to non-human things to create vivid mood or emphasize intensity.'
  },
  {
    difficulty: 3,
    device: 'Extended Metaphor',
    excerpt: 'In the final two minutes of the championship match, the court became a chessboard, and every pass was a calculated move toward checkmate.',
    question: 'What effect does comparing the basketball court to a chessboard create?',
    correct: 'It highlights that winning depended on calm strategy and foresight rather than wild speed alone',
    distractors: [
      { text: 'It suggests the players paused the game to play a board game on the floor', trap: 'Literal reading trap!' },
      { text: 'It shows the crowd was bored and falling asleep', trap: 'Chessboard here conveys high-stakes tactical tension, not boredom.' },
      { text: 'It criticizes the referee for making unfair calls', trap: 'No mention of officiating.' }
    ],
    rule: 'When FastBridge asks about figurative language in grades 6-8, look beyond naming the device—identify WHY the author compared those two ideas!'
  },
  {
    difficulty: 3,
    device: 'Verbal Irony',
    excerpt: 'Stepping off the bus straight into a freezing puddle that soaked both sneakers, Devon muttered, "Well, my morning is off to a glamorous start."',
    question: 'Why does Devon describe stepping in a freezing puddle as "glamorous"?',
    correct: 'He uses verbal irony—saying the opposite of what he means—to humorously show how miserable his morning began',
    distractors: [
      { text: 'He genuinely enjoys cold water in his sneakers', trap: 'Missed the sarcasm/verbal irony!' },
      { text: 'He thinks his wet shoes look fashionable', trap: 'Literal reading of "glamorous".' },
      { text: 'He is praising the bus driver for stopping near the curb', trap: 'The remark expresses frustration at his soaked feet.' }
    ],
    rule: 'Verbal irony occurs when a speaker intentionally says the opposite of their real feeling, often for humor or emphasis.'
  },
  {
    difficulty: 4,
    device: 'Allusion',
    excerpt: 'Organizing 400 volunteers, six supply trucks, and three live stage schedules in a single weekend felt like an Odyssey just to reach opening night.',
    question: 'What does the allusion to "an Odyssey" suggest about preparing the event?',
    correct: 'The preparation felt like a long, exhausting journey packed with difficult obstacles',
    distractors: [
      { text: 'The volunteers traveled exclusively by ancient wooden ships', trap: 'Literal trap — an allusion borrows the idea, not the literal boats.' },
      { text: 'The event took ten minutes to assemble effortlessly', trap: 'Opposite of what "Odyssey" implies!' },
      { text: 'The concert featured only ancient Greek music', trap: 'Missed the figurative meaning of Odysseus’s epic struggle.' }
    ],
    rule: 'An allusion references a famous story, myth, or historical event to pack a huge idea into one memorable phrase.'
  }
];

export const GRAMMAR_CONVENTIONS_ITEMS = [
  {
    difficulty: 2,
    skill: 'Semicolon & Conjunctive Adverb Punctuation',
    correct: 'The robotics team tested three wheel designs; however, only the treaded wheels climbed the ramp.',
    distractors: [
      {
        text: 'The robotics team tested three wheel designs, however, only the treaded wheels climbed the ramp.',
        whyWrong: 'Comma splice! Two complete sentences joined by "however" need a SEMICOLON (;) before "however", not just a comma.'
      },
      {
        text: 'The robotics team tested three wheel designs; however only the treaded wheels climbed the ramp.',
        whyWrong: 'You need a comma AFTER conjunctive adverbs like "however," when joining two complete clauses.'
      },
      {
        text: 'The robotics team tested three wheel designs: however, only the treaded wheels climbed the ramp.',
        whyWrong: 'A colon introduces an explanation or list, whereas "; however," links two contrasting independent clauses.'
      }
    ],
    rule: 'Pattern to memorize: [Independent Clause]; however, [Independent Clause].'
  },
  {
    difficulty: 3,
    skill: 'Fixing Dangling / Misplaced Modifiers',
    correct: 'Walking briskly past the observatory, Maya spotted a bright meteor streaking overhead.',
    distractors: [
      {
        text: 'Walking briskly past the observatory, a bright meteor streaked above Maya’s head.',
        whyWrong: 'Dangling modifier! This sentence accidentally says the METEOR was "walking briskly past the observatory"!'
      },
      {
        text: 'Maya spotted a bright meteor walking briskly past the observatory streaking overhead.',
        whyWrong: 'Misplaced modifier makes it sound like the meteor was walking past the observatory.'
      },
      {
        text: 'Walking briskly past the observatory, the sky lit up with a bright meteor for Maya.',
        whyWrong: '"The sky" cannot walk briskly! The doer of the "-ing" action must appear right after the comma.'
      }
    ],
    rule: 'An introductory "-ing" phrase MUST be followed immediately after the comma by the person or thing doing that action!'
  },
  {
    difficulty: 2,
    skill: 'Subject-Verb Agreement with Intervening Phrases',
    correct: 'Each of the science fair prototypes requires a waterproof protective case.',
    distractors: [
      {
        text: 'Each of the science fair prototypes require a waterproof protective case.',
        whyWrong: 'Trap! Ignore "of the science fair prototypes" — the true subject is singular "Each", so use singular "requires".'
      },
      {
        text: 'Neither of the two backup batteries are holding a full charge today.',
        whyWrong: '"Neither" (one or the other) is singular and pairs with "is", not "are".'
      },
      {
        text: 'The collection of rare fossils from three continents were displayed in the hall.',
        whyWrong: 'The true subject is singular "collection" (not "fossils" or "continents"), so it takes "was displayed".'
      }
    ],
    rule: 'Cross out prepositional phrases ("of the ___") between the subject and verb. "Each", "everyone", and "neither" are singular!'
  },
  {
    difficulty: 3,
    skill: 'Nonrestrictive Elements (Commas & Dashes)',
    correct: 'Dr. Alvarez, who led the deep-ocean mapping expedition, shared sonar maps with our class.',
    distractors: [
      {
        text: 'Dr. Alvarez who led the deep-ocean mapping expedition, shared sonar maps with our class.',
        whyWrong: 'A nonrestrictive clause needs commas on BOTH sides (missing opening comma after "Alvarez").'
      },
      {
        text: 'Dr. Alvarez, who led the deep-ocean mapping expedition shared sonar maps with our class.',
        whyWrong: 'Missing the closing comma after "expedition" to bracket the extra description.'
      },
      {
        text: 'Dr. Alvarez, who led the deep-ocean mapping expedition; shared sonar maps with our class.',
        whyWrong: 'Never put a semicolon between a subject ("Dr. Alvarez") and its main verb ("shared").'
      }
    ],
    rule: 'Extra information in the middle of a sentence (nonrestrictive clause) needs matching punctuation—two commas or two dashes—on BOTH ends!'
  },
  {
    difficulty: 4,
    skill: 'Active Voice & Concise Formal Style',
    correct: 'After reviewing twenty soil samples, the seventh-grade researchers published their findings.',
    distractors: [
      {
        text: 'After twenty soil samples were reviewed by them, their findings were published by the seventh-grade researchers.',
        whyWrong: 'Wordy double passive voice obscures who did the work.'
      },
      {
        text: 'Due to the fact that twenty soil samples got looked at, the findings ended up being published by the kids.',
        whyWrong: 'Wordy filler ("Due to the fact that") and overly informal phrasing ("got looked at", "kids").'
      },
      {
        text: 'Having reviewed twenty soil samples, the findings were published promptly.',
        whyWrong: 'Dangling modifier! The "findings" did not review the soil samples.'
      }
    ],
    rule: 'Prefer clear, concise active voice (Actor → Action → Object) over wordy passive constructions.'
  }
];
