import { pick, buildChoiceSet } from './rng.js';

/**
 * Dynamic multi-variant reading passage blueprints for FastBridge aReading (Grades 6-8).
 * Each blueprint procedurally generates a complete passage + one of several comprehension questions
 * (Central Idea, Inference/Evidence, Text Structure, Author's Purpose/Tone, Argument/Counterclaim, Theme).
 */
export const PASSAGE_BLUEPRINTS = [
  {
    id: 'comp_urban_trees',
    genre: 'Informational · Environmental Science',
    difficulty: 2,
    build() {
      const cityGain = pick(['6°F to 9°F', '5°F to 8°F', '7°F to 10°F']);
      const costSaving = pick(['$180', '$210', '$240']);
      const treeSpecies = pick(['bur oak and red maple', 'white oak and river birch', 'hackberry and sugar maple']);

      const title = 'Why Asphalt Cities Need Leafy Canopies';
      const paragraphs = [
        `On clear July afternoons, city neighborhoods paved with dark asphalt and concrete roofs can register surface temperatures ${cityGain} warmer than nearby wooded parks. Scientists call this pattern the Urban Heat Island effect: dark, hard surfaces absorb solar radiation throughout the morning and release stored heat slowly long after sunset.`,
        `To counter rising summer heat, urban foresters recommend planting drought-tolerant native species such as ${treeSpecies} along sidewalks and schoolyards. Unlike bare pavement, broad tree canopies block direct sunlight before it strikes streets, while leaves cool surrounding air through transpiration—releasing fine water vapor as they photosynthesize. One neighborhood study found that mature shade trees along western walls cut household air-conditioning bills by up to ${costSaving} per summer.`,
        `Yet planting saplings is only half the solution. Newly planted city trees face compacted soil, road salt, and cramped root spaces beneath concrete curbs. Without three years of deep watering and protective soil mulch, nearly one in three street saplings fails to survive its first decade. Consequently, many cities now pair tree-planting drives with "citizen forester" volunteer teams who adopt young trees on their own block.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Planting native shade trees reduces urban heat islands, but young street trees require ongoing community care to survive.' },
            [
              {
                text: 'Dark asphalt absorbs less solar energy than grass and cool forests.',
                whyWrong: 'Contradicts paragraph 1: dark asphalt absorbs MORE solar radiation, creating hotter temperatures.'
              },
              {
                text: 'Citizen forester programs cost cities more than installing household air conditioners.',
                whyWrong: 'Not stated anywhere in the passage — avoid assuming facts not supported by the text.'
              },
              {
                text: 'Every city tree dies within three years unless planted exclusively in wooded parks.',
                whyWrong: 'Too extreme! Paragraph 3 says nearly one in three fails without early watering/mulch, not every tree.'
              }
            ]
          );
          return {
            skillName: 'Central Idea & Objective Summary',
            prompt: 'Which statement BEST expresses the central idea of the passage?',
            ...choiceData,
            steps: [
              'Check what ALL three paragraphs build together: P1 introduces the Urban Heat Island problem, P2 explains how trees cool cities, and P3 adds that saplings need ongoing care to survive.',
              'Only the correct option covers both the cooling benefit AND the survival challenge without distorting facts.'
            ],
            rule: 'A strong central idea covers the WHOLE passage—never pick a single tiny detail or an extreme "all/never" statement!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Problem and solution: it introduces urban overheating, explains how trees help, and addresses obstacles to keeping saplings alive.' },
            [
              {
                text: 'Purely chronological biography: it traces a single forester’s career from childhood to retirement.',
                whyWrong: 'There is no biography or time-ordered life story in this passage.'
              },
              {
                text: 'Compare and contrast between two rival tree species.',
                whyWrong: 'Paragraph 2 lists native species as examples, not a head-to-head comparison.'
              },
              {
                text: 'Fictional dialogue designed to entertain readers with humor.',
                whyWrong: 'This is factual informational science prose, not fictional dialogue.'
              }
            ]
          );
          return {
            skillName: 'Informational Text Structure',
            prompt: 'How does the author organize the passage as a whole?',
            ...choiceData,
            steps: [
              'Paragraph 1 defines the problem (Urban Heat Island effect).',
              'Paragraph 2 presents a solution (native shade trees cooling air and cutting AC costs).',
              'Paragraph 3 identifies a challenge within that solution (sapling survival) and its practical fix (volunteer teams).'
            ],
            rule: 'Notice transition signals ("To counter...", "Yet...", "Consequently...") to spot Problem-Solution structure!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Without community maintenance during their first few years, costly tree-planting initiatives may fail to deliver long-term cooling.' },
            [
              {
                text: 'Road salt and concrete curbs help young street trees grow faster than park trees.',
                whyWrong: 'Paragraph 3 lists road salt and cramped roots as hazards that harm saplings.'
              },
              {
                text: 'Transpiration works only when air-conditioning units are turned off.',
                whyWrong: 'Transpiration is a natural biological process in leaves, independent of indoor AC.'
              },
              {
                text: 'Volunteering to water trees reduces summer temperatures immediately on day one.',
                whyWrong: 'Paragraph 2 notes MATURE shade trees provide significant bill savings after surviving early years.'
              }
            ]
          );
          return {
            skillName: 'Inference & Supporting Evidence',
            prompt: 'Based on Paragraph 3, what can a reader reasonably infer about city tree-planting programs?',
            ...choiceData,
            steps: [
              'Read the evidence in Paragraph 3: "nearly one in three street saplings fails... Without three years of deep watering..."',
              'Infer why cities create volunteer teams: simply planting saplings without maintenance wastes effort because dead saplings cannot mature into cooling canopies.'
            ],
            rule: 'A valid inference connects two stated clues directly—never pick an answer that flips a negative clue into a positive!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_lunar_rovers_argument',
    genre: 'Argumentative · Space Exploration',
    difficulty: 3,
    build() {
      const roverCost = pick(['one-twentieth', 'less than a tenth', 'roughly a fifteenth']);
      const title = 'Send Robots Before Astronauts';
      const paragraphs = [
        `Whenever space agencies announce ambitious goals to build permanent lunar research stations, debate flares over whether funding should prioritize human missions or robotic explorers first. While watching astronauts step onto dusty craters captures headlines, robotic rovers and autonomous drills should always lead the way before crews depart.`,
        `First, uncrewed landers operate at ${roverCost} of the cost of human missions because robots require no pressurized cabins, breathable oxygen, radiation shielding, or return-flight fuel. If an unexpected boulder punctures a robotic wheel, engineers lose hardware—not human lives. In contrast, a single equipment failure aboard a crewed spacecraft turns immediately into a life-threatening emergency.`,
        `Critics argue that human geologists make split-second discoveries on site that slow, remote-controlled rovers miss. That objection had force thirty years ago, when every rover command waited for manual uploads from Earth. Today’s onboard artificial intelligence lets rovers scan rock chemistry, dodge craters independently, and flag unusual minerals in minutes—while human scientists safely analyze the data from laboratories on Earth. Investing in smart robotics first makes eventual human expeditions both safer and far better informed.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'The author acknowledges that critics value human split-second judgment, then refutes it by pointing out modern AI rovers can now analyze rocks and navigate independently.' },
            [
              {
                text: 'The author completely agrees with critics and concludes human crews should replace rovers immediately.',
                whyWrong: 'The author uses the counterclaim only to dismantle it and reinforce sending robots FIRST.'
              },
              {
                text: 'The author ignores the criticism entirely and talks only about astronaut food supplies.',
                whyWrong: 'Paragraph 3 explicitly states the critics’ argument ("Critics argue that...") and directly answers it.'
              },
              {
                text: 'The author claims robots from thirty years ago were faster and smarter than modern AI rovers.',
                whyWrong: 'Paragraph 3 says thirty years ago rovers were SLOW and waited for manual uploads, unlike today’s AI.'
              }
            ]
          );
          return {
            skillName: 'Analyze Counterclaims & Argument Structure',
            prompt: 'How does the author handle the opposing viewpoint in Paragraph 3?',
            ...choiceData,
            steps: [
              'Spot the counterclaim signal: "Critics argue that human geologists make split-second discoveries..."',
              'Read the rebuttal: "That objection had force thirty years ago... Today’s onboard AI lets rovers scan rock chemistry..."',
              'The author grants it was once true, then weakens it with modern technological evidence.'
            ],
            rule: 'Strong arguments acknowledge a fair counterclaim ("Critics argue...") and refute it with up-to-date evidence!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Measured and persuasive, appealing to safety, cost efficiency, and modern technology rather than mocking opponents.' },
            [
              {
                text: 'Hostile and sarcastic toward anyone interested in space exploration.',
                whyWrong: 'The author supports human expeditions eventually ("makes eventual human expeditions both safer and better informed")—just robots first!'
              },
              {
                text: 'Indifferent and unsure whether space missions matter at all.',
                whyWrong: 'The author takes a clear, confident stance ("should always lead the way").'
              },
              {
                text: 'Playful and fictional, written like a comic strip.',
                whyWrong: 'The passage uses formal persuasive evidence and logical transitions.'
              }
            ]
          );
          return {
            skillName: 'Author’s Tone & Purpose',
            prompt: 'Which description BEST captures the author’s tone in this editorial?',
            ...choiceData,
            steps: [
              'Notice word choices: "ambitious goals", "hardware—not human lives", "That objection had force..."',
              'The tone is respectful, analytical, and persuasive—focused on safety and evidence.'
            ],
            rule: 'Watch for extreme tone words like "hostile", "sarcastic", or "indifferent" — most informational/editorial passages take a measured, reasoned tone.'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_lantern_rehearsal',
    genre: 'Literary Fiction · Character & Theme',
    difficulty: 2,
    build() {
      const name = pick(['Tessa', 'Amara', 'Nolan', 'Kieran']);
      const instrument = pick(['cello', 'clarinet', 'violin', 'trumpet']);
      const title = 'One Measure at a Time';
      const paragraphs = [
        `${name} stared at the glossy printed program until the ink blurred. Two rows ahead, the eighth-grade first-chair players tuned effortlessly, their bows or reeds gliding through warm-up scales as if nerves didn’t exist. ${name}’s fingers felt wooden against the ${instrument}, still stinging from yesterday’s rehearsal when measure 24 had collapsed into squeaks and missed beats.`,
        `"Look at your stand, not the front row," whispered Mr. Delgado, tapping the edge of ${name}’s music folder with a pencil. "You fixed measure 24 three times after school. Trust the work you already put in. Nobody in that auditorium hears your speed—they hear your steadiness."`,
        `When the stage lights dimmed and the red velvet curtain parted, ${name} exhaled slowly and planted both feet flat on the floorboards. As the ensemble launched into the opening chords, the familiar fear tried to rush the tempo. Instead of racing to keep up with an imagined clock, ${name} counted each beat cleanly—one, two, three, four. Measure 24 arrived, and ${name}’s ${instrument} sang clear and resonant across the hall. When the final note faded into applause, ${name} realized the front row hadn’t been fearless at all; they had simply learned how to breathe through the count.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Steady focus and trusting careful preparation help overcome performance anxiety.' },
            [
              {
                text: 'Natural talent makes practicing after school completely unnecessary.',
                whyWrong: 'Mr. Delgado explicitly reminds the character to "Trust the work you already put in" after school.'
              },
              {
                text: 'Playing as fast as possible impresses judges more than playing accurately.',
                whyWrong: 'Mr. Delgado says "Nobody hears your speed—they hear your steadiness," and rushing was the trap!'
              },
              {
                text: 'Older students never experience nervousness on stage.',
                whyWrong: 'The final sentence realizes the front row "hadn’t been fearless at all"!'
              }
            ]
          );
          return {
            skillName: 'Theme in Literary Fiction',
            prompt: 'Which theme is BEST developed through the events of the story?',
            ...choiceData,
            steps: [
              'Track how the main character changes from beginning to end: paralyzed by comparing to others → focuses on breathing, counting steadily, and trusting after-school practice.',
              'The final realization ties it together: steadiness and preparation conquer nerves.'
            ],
            rule: 'To find a story’s theme, look at what mistake or fear the character overcomes and what insight they realize at the end.'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'It shows a shift from rigid self-doubt ("fingers felt wooden") to calm confidence ("sang clear and resonant").' },
            [
              {
                text: 'It proves the instrument itself was physically broken and repaired mid-concert.',
                whyWrong: 'Literal misreading! "Wooden" describes stiff, nervous fingers, not a broken instrument.'
              },
              {
                text: 'It reveals that Mr. Delgado stepped onto stage to play the solo himself.',
                whyWrong: 'Mr. Delgado only gave quiet coaching advice before the curtain opened.'
              },
              {
                text: 'It explains that the auditorium acoustics amplified every mistake.',
                whyWrong: 'Measure 24 succeeded cleanly without squeaks or missed beats.'
              }
            ]
          );
          return {
            skillName: 'Word Choice & Character Development',
            prompt: 'How does the contrast between "fingers felt wooden" in Paragraph 1 and the instrument "sang clear and resonant" in Paragraph 3 contribute to the story?',
            ...choiceData,
            steps: [
              '"Fingers felt wooden" uses figurative imagery to show frozen anxiety at the start.',
              'By Paragraph 3, counting calmly releases that tension so the music rings out clearly.'
            ],
            rule: 'Notice contrasting sensory details between the opening and closing paragraphs—they reveal internal character growth!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_octopuses_cognition',
    genre: 'Informational · Marine Biology',
    difficulty: 4,
    build() {
      const neuronCount = pick(['over 500 million', 'roughly half a billion']);
      const title = 'Nine Brains, Endless Curiosity';
      const paragraphs = [
        `For centuries, biologists assumed complex problem-solving belonged strictly to animals with backbones—mammals, birds, and a few reptiles. Yet the common octopus, an invertebrate with zero bones and a lifespan barely reaching two years, repeatedly overturns that rule. In laboratory tanks, octopuses unscrew childproof pill jars from the inside to reach shrimp, dismantle filter valves just to watch water swirl, and recognize individual human keepers—squirting icy water at technicians they dislike while gently greeting favorite caretakers.`,
        `What makes this soft-bodied mollusk so remarkably agile mentally? Neuroscientists point to an unusual nervous system unlike anything in vertebrates. Rather than concentrating nearly all neurons inside a single skull, an octopus distributes ${neuronCount} neurons throughout its body: roughly two-thirds reside inside its eight flexible arms rather than its central brain. Each arm operates almost like an independent scout, tasting surfaces, adjusting grip strength, and solving local obstacles while the central brain focuses on broader strategy—such as spotting predators or planning escape routes.`,
        `This decentralized design offers engineers a compelling blueprint for "soft robotics." Traditional factory robots rely on rigid metal joints governed by one central processor, making them clumsy around fragile fruit or cramped disaster rubble. By mimicking octopus nerve clusters, experimental soft robots allow flexible silicone limbs to sense pressure locally and adapt instantly without waiting for top-down commands.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'spread out across multiple centers rather than controlled from one single headquarters' },
            [
              {
                text: 'completely broken and incapable of transmitting signals',
                whyWrong: 'Paragraph 2 shows the nervous system works brilliantly; "decentralized" describes WHERE control lives.'
              },
              {
                text: 'encased inside rigid metal armor for protection',
                whyWrong: 'Paragraph 3 contrasts rigid metal robots WITH soft octopus-inspired limbs.'
              },
              {
                text: 'identical to the single-skull brain structure of mammals',
                whyWrong: 'Paragraph 2 explicitly says it is "unlike anything in vertebrates"!'
              }
            ]
          );
          return {
            skillName: 'Academic Vocabulary in Passage Context',
            prompt: 'In Paragraph 3, what does the phrase "decentralized design" mean?',
            ...choiceData,
            steps: [
              'Look back at Paragraph 2: two-thirds of neurons sit inside the arms ("independent scout") rather than "inside a single skull".',
              'Break down morphology: de- (away from) + central (center) → distributed out away from one central headquarters.'
            ],
            rule: 'Combine context clues from the previous paragraph with morpheme clues (de- + central) to lock in tough academic words!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Paragraph 1 establishes surprising behavioral evidence of octopus intelligence, and Paragraph 2 explains the biological anatomy behind it.' },
            [
              {
                text: 'Paragraph 1 argues octopuses cannot solve problems, and Paragraph 2 proves they lack neurons.',
                whyWrong: 'Both paragraphs emphasize the opposite—remarkable intelligence backed by 500 million neurons.'
              },
              {
                text: 'Paragraph 1 focuses on factory robotics, while Paragraph 2 describes vertebrate skeletons.',
                whyWrong: 'Factory robotics appears in Paragraph 3, not Paragraph 1.'
              },
              {
                text: 'Paragraph 2 contradicts the examples given in Paragraph 1.',
                whyWrong: 'Paragraph 2 explains the scientific mechanism ("What makes this mollusk so agile mentally?") supporting Paragraph 1.'
              }
            ]
          );
          return {
            skillName: 'Analyze Relationship Between Paragraphs',
            prompt: 'How do Paragraphs 1 and 2 work together to develop the author’s ideas?',
            ...choiceData,
            steps: [
              'Paragraph 1 gives vivid behavioral examples (unscrewing jars, recognizing keepers).',
              'Paragraph 2 opens with a bridging question ("What makes this mollusk so agile mentally?") and supplies the neurological explanation.'
            ],
            rule: 'Read the opening sentence of the next paragraph—authors use transition questions to link examples (what) to causes (why).'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_prairie_fire_ecology',
    genre: 'Informational · Earth & Life Science',
    difficulty: 3,
    build() {
      const rootDepth = pick(['12 to 15 feet', '10 to 14 feet']);
      const title = 'How Fire Keeps the Prairie Alive';
      const paragraphs = [
        `At first glance, watching flames sweep across a tallgrass prairie looks purely destructive. Charred grass stems collapse into black ash within minutes. Yet ecologists working across North American grasslands know a surprising truth: without periodic controlled fires, true tallgrass prairie slowly vanishes into shady woodland.`,
        `The secret lies underground. While invasive woody shrubs store most of their living buds on exposed branches above the soil, native prairie plants like big bluestem and purple coneflower invest up to eighty percent of their biomass below the surface, extending dense root networks ${rootDepth} deep into rich soil. A fast-moving prairie fire burns away dead thatch on top without heating the damp earth more than an inch down. Within days, darkened soil absorbs extra spring sunlight, and deep prairie roots push up vigorous green shoots—while fire-sensitive shrubs are eliminated.`,
        `Historically, both lightning storms and deliberate seasonal burns practiced for centuries by Indigenous land stewards maintained these open, sun-drenched grasslands. Modern conservationists now use carefully timed prescribed burns under calm wind conditions to mimic that natural cycle, protecting habitat for meadowlarks, monarch butterflies, and native pollinators.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Native prairie plants keep most of their living biomass safely insulated deep underground, whereas competing woody shrubs keep buds exposed above ground.' },
            [
              {
                text: 'Tallgrass flames burn too slowly to affect woody shrubs above ground.',
                whyWrong: 'Paragraph 2 states fast-moving fires DO eliminate fire-sensitive shrubs.'
              },
              {
                text: 'Prairie plants rely on deep shade from tall trees to sprout new stems.',
                whyWrong: 'Paragraphs 1 and 2 emphasize that tallgrass prairie needs OPEN sunlight, not shade.'
              },
              {
                text: 'Controlled burns heat the earth several feet deep to sterilize all roots.',
                whyWrong: 'Paragraph 2 explicitly notes the fire does NOT heat damp earth more than an inch down.'
              }
            ]
          );
          return {
            skillName: 'Cause & Effect in Scientific Text',
            prompt: 'Why do native prairie plants rebound rapidly after a fire while invasive woody shrubs decline?',
            ...choiceData,
            steps: [
              'Compare both plants in Paragraph 2: shrubs have exposed buds above ground; prairie plants store 80% of biomass in roots ' + rootDepth + ' underground.',
              'Fire only clears surface thatch without harming deep insulated roots.'
            ],
            rule: 'On cause-and-effect contrast questions ("while X does A, Y does B"), match both sides of the comparison accurately.'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'To overturn a common misconception—showing that carefully managed fire regenerates grasslands rather than destroying them.' },
            [
              {
                text: 'To warn campers never to visit tallgrass nature preserves in springtime.',
                whyWrong: 'The passage explains ecological benefits and controlled management, not camper bans.'
              },
              {
                text: 'To argue that all trees everywhere should be cut down immediately.',
                whyWrong: 'The focus is strictly on preserving native tallgrass prairie ecosystems.'
              },
              {
                text: 'To compare soil temperatures in deserts versus tropical rainforests.',
                whyWrong: 'Neither deserts nor rainforests are mentioned.'
              }
            ]
          );
          return {
            skillName: 'Author’s Purpose',
            prompt: 'What is the author’s primary purpose in writing this passage?',
            ...choiceData,
            steps: [
              'Notice the opening contrast: "looks purely destructive... Yet ecologists know a surprising truth."',
              'The entire passage corrects the myth that all fire harms prairies and explains how prescribed fire sustains biodiversity.'
            ],
            rule: 'Phrases like "At first glance... Yet a surprising truth" signal an author’s purpose of correcting a common misconception!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_tool_libraries',
    genre: 'Informational · Community & Economics',
    difficulty: 2,
    build() {
      const drillCost = pick(['$120', '$140', '$165']);
      const title = 'Borrowing More Than Books';
      const paragraphs = [
        `The average household power drill runs for only thirteen minutes over its entire lifetime, yet millions of families still spend ${drillCost} or more to buy one that sits gathering dust in a basement drawer. Rather than letting useful equipment sit idle, hundreds of public libraries now operate "Libraries of Things"—inventories where patrons check out sewing machines, thermal leak cameras, baking pans, and telescopes with the exact same library card they use for mystery novels.`,
        `Beyond saving residents money and closet space, shared equipment counters throwaway consumer culture. When one neighbor borrows a pressure washer for a single weekend patio cleanup instead of purchasing a cheap plastic machine that breaks after two uses, fewer broken appliances wind up in local landfills. In fact, many tool libraries pair checkouts with weekend repair cafés, where volunteers teach residents how to mend a torn backpack zipper or solder a loose lamp cord.`,
        `Managing physical gear does pose hurdles that book lending never faced: missing drill bits, tangled cords, and high replacement budgets. Libraries tackle these challenges by requiring quick safety checklists for heavy tools and asking community members to donate sturdy equipment sitting unused in their garages.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Most expensive household tools are used rarely enough that sharing them saves money while cutting landfill waste.' },
            [
              {
                text: 'Public libraries are stopping book checkouts completely in order to sell hardware.',
                whyWrong: 'Paragraph 1 says patrons borrow tools "with the exact same library card they use for mystery novels," not replacing books or selling hardware.'
              },
              {
                text: 'Borrowers must pay $140 per weekend just to check out a sewing machine.',
                whyWrong: 'The passage gives the purchase price of buying a drill, whereas library checkouts save residents money.'
              },
              {
                text: 'Cheap plastic tools never break when owned individually.',
                whyWrong: 'Paragraph 2 states cheap machines break after two uses and fill landfills.'
              }
            ]
          );
          return {
            skillName: 'Identify Supporting Details & Key Idea',
            prompt: 'Why does the author mention that a household power drill runs for only thirteen minutes over its lifetime?',
            ...choiceData,
            steps: [
              'Look at how the first sentence sets up the argument: spending over ' + drillCost + ' for 13 minutes of lifetime use is inefficient.',
              'The statistic proves why sharing expensive, rarely used items through a library makes economic and environmental sense.'
            ],
            rule: 'When asked "Why does the author include [detail/statistic]?", look at the claim in that SAME paragraph that the statistic proves!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'By emphasizing two distinct community benefits (saving money and reducing waste) while honestly addressing practical management obstacles.' },
            [
              {
                text: 'By listing fictional stories about teenagers losing library books.',
                whyWrong: 'No fictional narrative appears here; it is an informational feature.'
              },
              {
                text: 'By claiming Libraries of Things face zero challenges or lost parts.',
                whyWrong: 'Paragraph 3 openly names hurdles: missing drill bits, tangled cords, and replacement budgets.'
              },
              {
                text: 'By insisting every library buy only mystery novels.',
                whyWrong: 'Mystery novels are mentioned only as a familiar contrast to tools.'
              }
            ]
          );
          return {
            skillName: 'Evaluate Author’s Craft & Reasoning',
            prompt: 'How does the author build a balanced, convincing overview of Libraries of Things?',
            ...choiceData,
            steps: [
              'Paragraph 1 & 2 highlight economic + environmental benefits ("Beyond saving residents money...").',
              'Paragraph 3 adds realism by acknowledging downsides ("missing drill bits...") and showing practical solutions.'
            ],
            rule: 'Balanced informational writing presents benefits AND real-world limitations/solutions.'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_ada_algorithm',
    genre: 'Historical Biography · STEM Pioneer',
    difficulty: 3,
    build() {
      const year = '1843';
      const title = 'Seeing Music in a Brass Machine';
      const paragraphs = [
        `Long before glowing glass screens or silicon microchips existed, mathematician Ada Lovelace recognized that mechanical calculating gears could compose music and weave patterns—not merely crunch tax tables. In ${year}, Lovelace translated an Italian engineer’s lecture describing Charles Babbage’s proposed Analytical Engine, a massive brass-and-steam machine that had not even been built yet.`,
        `Rather than settling for a word-for-word translation, Lovelace appended a set of original technical notes nearly three times longer than the article itself. Inside "Note G," she wrote out step-by-step instructions directing the theoretical engine to compute a complex sequence of Bernoulli numbers—widely recognized today as the first published computer algorithm.`,
        `What truly set Lovelace apart from Babbage himself, however, was her leap of imagination. While Babbage viewed his engine almost exclusively as a fast arithmetic calculator, Lovelace realized that if numbers could represent musical pitch, letters, or colors, a programmable machine could manipulate any symbol following logical rules. More than a century before modern laptops, she foresaw the leap from "number cruncher" to general-purpose computer.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Lovelace recognized that machines could manipulate symbols like music and letters—not only numbers—and she wrote the first published algorithm.' },
            [
              {
                text: 'Lovelace personally built a silicon laptop in her London workshop in 1843.',
                whyWrong: 'Paragraph 1 notes silicon chips did not exist yet and the Analytical Engine had not even been built.'
              },
              {
                text: 'Babbage disagreed with Lovelace because he wanted the machine to play music instead of doing math.',
                whyWrong: 'Paragraph 3 states the reverse: BABBAGE viewed it mostly as an arithmetic calculator, while LOVELACE saw symbolic potential.'
              },
              {
                text: 'Lovelace’s translation contained only minor corrections to grammar and no original mathematics.',
                whyWrong: 'Paragraph 2 stresses her original notes were nearly three times longer and contained the first published algorithm.'
              }
            ]
          );
          return {
            skillName: 'Compare Historical Perspectives',
            prompt: 'According to Paragraph 3, how did Ada Lovelace’s vision differ from Charles Babbage’s?',
            ...choiceData,
            steps: [
              'Find the explicit contrast signal in Paragraph 3: "While Babbage viewed his engine almost exclusively as a fast arithmetic calculator, Lovelace realized..."',
              'She saw that symbols beyond pure math—music, letters, graphics—could be programmed.'
            ],
            rule: 'Words like "While X..., Y..." signal an explicit contrast question on FastBridge comprehension items!'
          };
        },
        () => {
          const choiceData = buildChoiceSet(
            { text: 'appended means "added on at the end as a supplement".' },
            [
              {
                text: 'appended means "erased permanently from memory".',
                whyWrong: 'Her notes became nearly three times longer than the article—she added, not erased!'
              },
              {
                text: 'appended means "argued loudly in public".',
                whyWrong: 'Context shows she attached written technical notes to her translation.'
              },
              {
                text: 'appended means "constructed out of metal gears".',
                whyWrong: 'Gears describe the engine, whereas "appended" describes what she did with her notes.'
              }
            ]
          );
          return {
            skillName: 'Vocabulary in Historical Context',
            prompt: 'In Paragraph 2, what does the word "appended" mean ("Lovelace appended a set of original technical notes")?',
            ...choiceData,
            steps: [
              'Clue 1: Instead of only translating, she added notes "three times longer than the article itself."',
              'Root clue: ad- (to) + pend (hang/attach) → attached or added onto the end.'
            ],
            rule: 'Combine sentence context + root knowledge (pend = hang/attach) to unlock tough verbs!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_debate_homework',
    genre: 'Argumentative · School Policy',
    difficulty: 2,
    build() {
      const minutes = pick(['45 minutes', '60 minutes']);
      const title = 'Quality Over Quantity in Evening Practice';
      const paragraphs = [
        `Every afternoon, middle schoolers zip backpacks bursting with textbooks and worksheets—yet educational researchers question whether piling on hours of evening assignments actually improves learning. Studies across multiple districts suggest that after roughly ${minutes} of focused study per night, additional repetitive worksheets produce diminishing returns while cutting into sleep that growing brains desperately need.`,
        `Instead of banning all take-home practice—an extreme step that ignores skills like independent reading and math fluency—schools should adopt "purposeful practice" guidelines. Ten carefully chosen math problems that require explaining a mistake teach far more than forty identical drill equations copied mindlessly at 10:00 p.m.`,
        `Opponents worry that assigning fewer problems will lower academic rigor. In truth, rigor comes from thoughtful complexity, not sheer page count. When teachers assign concise, high-value tasks and leave time for rest, students arrive alert and ready to tackle challenging classwork the next morning.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'True academic rigor depends on assigning thoughtful, focused problems rather than overwhelming students with sheer volume.' },
            [
              {
                text: 'All homework of every kind should be permanently outlawed in middle school.',
                whyWrong: 'Paragraph 2 explicitly rejects banning all practice as "an extreme step".'
              },
              {
                text: 'Doing forty identical equations late at night boosts sleep quality.',
                whyWrong: 'Paragraph 1 & 2 state repetitive drills at 10 p.m. cut into essential sleep.'
              },
              {
                text: 'Independent reading does not help middle school students learn.',
                whyWrong: 'Paragraph 2 explicitly calls independent reading an important skill worth keeping.'
              }
            ]
          );
          return {
            skillName: 'Trace Author’s Claim & Reasoning',
            prompt: 'Which claim BEST represents the author’s main argument?',
            ...choiceData,
            steps: [
              'Watch out for the middle-ground nuance: the author does NOT say "zero homework", nor "tons of worksheets".',
              'Paragraphs 2–3 state the exact thesis: concise, purposeful tasks + adequate rest beat mindless page count.'
            ],
            rule: 'Beware of "extreme" distractors ("ban all", "never") when an author argues for a balanced, nuanced reform!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_microplastics_filter',
    genre: 'Informational · Engineering Design',
    difficulty: 4,
    build() {
      const rate = pick(['94%', '92%', '96%']);
      const title = 'Borrowing a Filter from Manta Rays';
      const paragraphs = [
        `Conventional wire-mesh water filters face a stubborn engineering flaw: the finer the mesh openings become to trap microscopic plastic fibers, the faster trapped debris clogs the screen, choking water flow. Biomimicry researchers recently bypassed this bottleneck by studying manta rays—ocean giants that sweep gallons of seawater across curved gill plates without ever getting plugged.`,
        `Instead of forcing water straight through dead-end pores like a kitchen strainer, manta ray gill plates feature rows of tiny leaf-like lobes angled parallel to the current. As seawater glides swiftly over the lobes, swirling micro-vortices deflect tiny plankton—or, in an engineer’s laboratory tank, microplastic particles—into a side collection channel while clean water sweeps smoothly past. In prototype tests, a 3D-printed filter modeled on manta gill geometry captured up to ${rate} of microplastic beads while maintaining steady water speed.`,
        `Even better, because particles bounce away from the ridges instead of jamming inside narrow holes, washing-machine manufacturers could eventually integrate self-cleaning manta filters that rarely require scrubbing. Nature spent millions of years debugging fluid dynamics; engineers are simply learning how to read the blueprints.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Water glides across angled lobes creating swirling vortices that deflect particles sideways rather than trapping them inside dead-end holes.' },
            [
              {
                text: 'Manta ray gills use ultra-tight metal screens that deliberately trap debris until flow stops.',
                whyWrong: 'That describes the FLAWED conventional wire-mesh filter in Paragraph 1, not the manta ray design!'
              },
              {
                text: 'Manta rays swallow washing-machine debris in laboratory tanks.',
                whyWrong: 'Confused the natural inspiration with the 3D-printed laboratory prototype.'
              },
              {
                text: 'The prototype works only when water stops moving completely.',
                whyWrong: 'Micro-vortices rely on water gliding swiftly over angled lobes.'
              }
            ]
          );
          return {
            skillName: 'Synthesize Scientific Mechanism',
            prompt: 'How does the manta-inspired filter avoid the clogging flaw of traditional wire-mesh strainers?',
            ...choiceData,
            steps: [
              'Locate the contrast in Paragraph 2: "Instead of forcing water straight through dead-end pores... swirling micro-vortices deflect particles into a side collection channel."',
              'Because particles deflect sideways instead of jamming in pores, water keeps flowing cleanly.'
            ],
            rule: 'On "Instead of X, it does Y" technical explanations, make sure you don’t accidentally pick X (the old problem) instead of Y (the new mechanism)!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_bridge_engineering',
    genre: 'Historical Engineering · Problem & Solution',
    difficulty: 3,
    build() {
      const span = pick(['1,595 feet', 'nearly sixteen hundred feet']);
      const title = 'Spinning Steel Across the River';
      const paragraphs = [
        `In 1869, builders faced a daunting barrier separating two bustling cities: a wide tidal river packed with ferryboats and tall-masted cargo ships. Any bridge spanning the channel had to soar high enough for ships to glide beneath yet stretch ${span} without intermediate stone towers cluttering the busy shipping lane. Traditional cast-iron beams would snap under their own immense weight across that distance.`,
        `Master engineer John Roebling and later his son Washington—along with Washington’s sharp mathematician wife Emily Warren Roebling—turned to high-tensile steel wire cables instead of brittle iron. Rather than hoisting solid beams, crews spun thousands of thin galvanized steel wires back and forth across the river above massive stone anchorages, bundling them into four giant main cables that suspended the roadway below.`,
        `When Emily Roebling rode the first horse-drawn carriage across the completed span in 1883, carrying a rooster as a symbol of triumph, skeptical critics marveled that delicate-looking steel threads held steady through Atlantic gales. The suspension design reshaped modern bridge architecture worldwide.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'Cast iron was too brittle and heavy across such a wide span, whereas bundled steel wire cables combined lightness with immense tensile strength.' },
            [
              {
                text: 'Steel wire could be easily snapped whenever tall ships bumped into the roadway.',
                whyWrong: 'Paragraph 2 explains steel was chosen because it had HIGH tensile strength, unlike brittle cast iron.'
              },
              {
                text: 'Builders wanted to place dozens of stone towers directly inside the main shipping lane.',
                whyWrong: 'Paragraph 1 states the bridge could NOT clutter the shipping lane with intermediate towers.'
              },
              {
                text: 'Emily Roebling replaced all steel cables with wooden ropes in 1883.',
                whyWrong: 'She helped oversee the steel suspension bridge completion and crossed it in triumph.'
              }
            ]
          );
          return {
            skillName: 'Analyze Engineering Cause & Solution',
            prompt: 'Why did the bridge engineers replace traditional cast-iron beams with spun steel wire cables?',
            ...choiceData,
            steps: [
              'Paragraph 1 states cast-iron beams "would snap under their own immense weight" across ' + span + '.',
              'Paragraph 2 explains the solution: "high-tensile steel wire cables" bundled together to hold the long span without blocking ships.'
            ],
            rule: 'Connect constraints in Paragraph 1 (why old methods fail) with material properties in Paragraph 2 (why the new method works)!'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_bird_navigation',
    genre: 'Informational · Animal Behavior',
    difficulty: 2,
    build() {
      const miles = pick(['over 4,000 miles', 'nearly 5,000 miles']);
      const title = 'A Built-In Compass Inside a Songbird';
      const paragraphs = [
        `Each autumn, tiny warblers weighing less than a single nickel launch into the night sky and fly ${miles} from northern spruce forests to tropical wintering grounds—often landing in the exact same grove of trees year after year. Because many songbirds migrate after dark to dodge daytime hawks and overheating, they cannot simply follow highways or mountain ridges below.`,
        `How do birds steer through pitch-black skies? Biologists have discovered birds carry not one compass, but a triple backup system. At dusk, songbirds calibrate direction using the position of the setting sun and polarized skylight bands. Once stars emerge, birds orient around constellations rotating near the North Star. Most remarkably, specialized light-sensitive proteins inside their retinas let birds literally perceive Earth’s invisible magnetic field lines like subtle shading across their vision.`,
        `Unfortunately, bright city floodlights and illuminated glass skyscrapers can dazzle these delicate night navigators, pulling birds off course during cloudy nights when stars vanish. Turning off decorative exterior tower lights during peak spring and fall migration weeks measurably cuts collisions and keeps night flyers safely on track.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'If clouds obscure the stars or sunset, songbirds can still rely on detecting Earth’s magnetic field through specialized proteins in their eyes.' },
            [
              {
                text: 'Songbirds migrate mostly during bright midday hours so they can read highway signs.',
                whyWrong: 'Paragraph 1 explicitly states they migrate AFTER DARK to avoid hawks and overheating.'
              },
              {
                text: 'Bright skyscraper floodlights sharpen a warbler’s ability to see constellations.',
                whyWrong: 'Paragraph 3 states bright city lights "dazzle" navigators and pull them off course!'
              },
              {
                text: 'Warblers lose their sense of direction permanently after one year of migrating.',
                whyWrong: 'Paragraph 1 notes they return to the exact same grove year after year.'
              }
            ]
          );
          return {
            skillName: 'Draw Supported Inferences',
            prompt: 'Why is having a "triple backup system" (sun, stars, and magnetic sense) valuable to migrating warblers?',
            ...choiceData,
            steps: [
              'Paragraph 2 explains three distinct navigation tools: sunset/polarized light, stars, and magnetic-field proteins.',
              'Paragraph 3 mentions cloudy nights when stars vanish—a backup magnetic compass keeps them flying when visual cues disappear!'
            ],
            rule: 'Connect ideas across paragraphs: "triple backup system" in P2 prevents failure when "stars vanish" on cloudy nights in P3.'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  },

  {
    id: 'comp_lighthouse_mystery',
    genre: 'Literary Narrative · Mood & Foreshadowing',
    difficulty: 3,
    build() {
      const hero = pick(['Elena', 'Marcus', 'Iris', 'Sam']);
      const title = 'Fog Signal at Breakwater Point';
      const paragraphs = [
        `By four o’clock, slate-gray fog swallowed the harbor pier until even the red channel buoy vanished into cottony silence. ${hero} squinted up at the stone lighthouse tower, gripping a canvas satchel packed with spare logbooks and a brass flashlight. Normally, Grandpa answered the heavy iron door before ${hero} climbed the second stair. Today, only the slow metallic groan of an unlatched storm shutter broke the quiet.`,
        `Inside the spiral stairwell, the air smelled sharply of wet wool and burnt candle wax. Halfway up, ${hero} spotted a single muddy boot print beside a dropped box of fuses—pointing not downward toward the dock, but upward toward the lantern room. Heart drumming against ribs, ${hero} took the iron steps two at a time.`,
        `"Thank goodness you have young legs!" Grandpa’s voice echoed warmly from behind the giant Fresnel glass lens, where he sat cross-legged beside an open toolbox. "Main relay tripped just as the fog rolled in, and my flashlight rolled under the catwalk. Hand me that spare thirty-amp fuse from the box on the stairs, will you?" ${hero} exhaled a long laugh into the glowing lantern room as the foghorn boomed steadily across the bay.`
      ];

      const qTypes = [
        () => {
          const choiceData = buildChoiceSet(
            { text: 'To build suspense and make the reader wonder if Grandpa is in danger before revealing an ordinary electrical repair.' },
            [
              {
                text: 'To prove that the lighthouse has been abandoned for fifty years.',
                whyWrong: 'Grandpa lives/works there right now and was repairing a tripped relay.'
              },
              {
                text: 'To explain the scientific history of how Fresnel lenses bend light waves.',
                whyWrong: 'The lens is a setting detail, not a scientific history lesson.'
              },
              {
                text: 'To show that the main character is angry about having to walk up the stairs.',
                whyWrong: 'The main character rushes up out of worry ("Heart drumming") and laughs in relief at the end.'
              }
            ]
          );
          return {
            skillName: 'Analyze Plot Tension & Mood',
            prompt: 'Why does the author include details like "cottony silence," an "unlatched storm shutter," and "a dropped box of fuses" in Paragraphs 1–2?',
            ...choiceData,
            steps: [
              'Notice the eerie clues in P1–P2: nobody answers, door unlatched, burnt candle wax, dropped fuses, heart drumming.',
              'P3 flips the tense mystery into warm relief: Grandpa merely lost his flashlight while fixing a fuse!'
            ],
            rule: 'Authors stack eerie sensory clues early in narrative fiction to build suspense before a surprise or relief reveal.'
          };
        }
      ];

      return { title, paragraphs, ...pick(qTypes)() };
    }
  }
];
