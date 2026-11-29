import {
  randInt,
  randNonZero,
  pick,
  shuffle,
  gcd,
  lcm,
  simplifyFrac,
  formatFrac,
  formatSignedTerm,
  roundTo,
  formatMoney,
  buildChoiceSet,
  NAMES,
  ITEMS
} from './rng.js';
import {
  svgNumberLine,
  svgCoordinatePlane,
  svgCircle,
  svgRightTriangle,
  svgAnglesDiagram,
  svgRectangularPrism,
  svgCylinder,
  svgSpinner,
  svgBoxPlot,
  svgTable
} from './mathSvg.js';

/**
 * Difficulty scale:
 *   1 (theta ~ -0.75): Grade 6 core / foundational
 *   2 (theta ~ -0.10): Grade 6 stretch / Grade 7 core
 *   3 (theta ~ +0.55): Grade 7 stretch / Grade 8 core
 *   4 (theta ~ +1.25): Grade 8 stretch / Honors Algebra-Geometry
 */
export const MATH_TEMPLATES = [
  // =========================================================
  // RP — RATIOS & PROPORTIONAL RELATIONSHIPS
  // =========================================================
  {
    id: 'rp_unit_rate_fractions',
    domain: 'RP',
    skillName: 'Unit Rates with Complex Fractions',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const name = pick(NAMES);
      const scenarios = [
        { verb: 'walks', unitA: 'mile', unitB: 'hour', rateUnit: 'miles per hour' },
        { verb: 'paints', unitA: 'wall', unitB: 'hour', rateUnit: 'walls per hour' },
        { verb: 'reads', unitA: 'chapter', unitB: 'hour', rateUnit: 'chapters per hour' }
      ];
      const sc = pick(scenarios);
      // Choose clean simplified fractions (n1/d1) and (n2/d2)
      const d1 = pick([2, 3, 4, 5]);
      const n1 = randInt(1, d1 - 1);
      const d2 = pick([3, 4, 5, 6]);
      let n2 = randInt(1, Math.min(2, d2 - 1));
      if (gcd(n2, d2) !== 1) n2 = 1;

      // Rate = (n1/d1) / (n2/d2) = (n1*d2)/(d1*n2)
      const ans = simplifyFrac(n1 * d2, d1 * n2);
      const multTrap = simplifyFrac(n1 * n2, d1 * d2);
      const flipTrap = simplifyFrac(d1 * n2, n1 * d2);
      const addTrap = simplifyFrac(n1 * d2 + n2 * d1, d1 * d2);

      const ansStr = formatFrac(ans.num, ans.den);
      const choiceData = buildChoiceSet(
        { text: `${ansStr} ${sc.rateUnit}` },
        [
          {
            text: `${formatFrac(multTrap.num, multTrap.den)} ${sc.rateUnit}`,
            whyWrong: 'You multiplied the two fractions instead of dividing (distance ÷ time). Keep-Change-Flip the second fraction!'
          },
          {
            text: `${formatFrac(flipTrap.num, flipTrap.den)} ${sc.rateUnit}`,
            whyWrong: 'You divided time by distance instead of distance by time, flipping the unit rate upside down.'
          },
          {
            text: `${formatFrac(addTrap.num, addTrap.den)} ${sc.rateUnit}`,
            whyWrong: 'Unit rate requires dividing the two quantities, not adding them.'
          }
        ],
        (k) => `${formatFrac(ans.num + k, ans.den)} ${sc.rateUnit}`
      );

      return {
        prompt: `${name} ${sc.verb} ${n1}/${d1} of a ${sc.unitA} in ${n2}/${d2} of an ${sc.unitB}. At this constant rate, what is ${name}'s speed in ${sc.rateUnit}?`,
        ...choiceData,
        steps: [
          `Unit rate means "how many ${sc.unitA}s in 1 whole ${sc.unitB}". Divide: (${n1}/${d1}) ÷ (${n2}/${d2}).`,
          `Use Keep-Change-Flip: (${n1}/${d1}) × (${d2}/${n2}) = ${n1 * d2}/${d1 * n2}.`,
          `Simplify ${n1 * d2}/${d1 * n2} to ${ansStr} ${sc.rateUnit}.`
        ],
        rule: 'To find unit rate "A per B", always divide A ÷ B. Divide fractions with Keep-Change-Flip.'
      };
    }
  },

  {
    id: 'rp_proportional_table',
    domain: 'RP',
    skillName: 'Constant of Proportionality (y = kx)',
    difficulty: 2,
    calculatorAllowed: true,
    generate() {
      const kNum = pick([1.5, 2.5, 3, 4, 6, 7, 1.25]);
      const xs = [2, 4, 6, 10];
      const ys = xs.map((x) => roundTo(kNum * x, 2));
      const targetX = pick([8, 12, 14, 15]);
      const ans = roundTo(kNum * targetX, 2);
      const item = pick(['tickets', 'pounds of apples', 'notebooks', 'gallons of paint']);

      const choiceData = buildChoiceSet(
        { text: `$${ans.toFixed(2)}` },
        [
          {
            text: `$${roundTo(targetX / kNum, 2).toFixed(2)}`,
            whyWrong: 'You computed x ÷ y instead of y ÷ x when finding the unit price k.'
          },
          {
            text: `$${roundTo(ys[1] + (targetX - xs[1]), 2).toFixed(2)}`,
            whyWrong: 'You added a fixed difference instead of multiplying by the constant ratio y/x.'
          },
          {
            text: `$${roundTo(kNum * (targetX + 2), 2).toFixed(2)}`,
            whyWrong: 'Check your multiplication with the target quantity — you evaluated for the wrong x value.'
          }
        ],
        (k) => `$${roundTo(ans + k * 2.5, 2).toFixed(2)}`
      );

      return {
        prompt: `The table shows a proportional relationship between the number of ${item} (x) and the total cost in dollars (y). What is the cost of ${targetX} ${item}?`,
        visualHtml: svgTable(
          [`Number (${item}), x`, 'Total Cost ($), y'],
          xs.slice(0, 3).map((x, i) => [String(x), `$${ys[i].toFixed(2)}`])
        ),
        ...choiceData,
        steps: [
          `Find the constant of proportionality k = y ÷ x using any row: ${ys[0].toFixed(2)} ÷ ${xs[0]} = ${kNum}.`,
          `Write the equation: y = ${kNum}x.`,
          `Substitute x = ${targetX}: y = ${kNum} × ${targetX} = $${ans.toFixed(2)}.`
        ],
        rule: 'In a proportional relationship, k = y ÷ x is identical in every row, and y = kx.'
      };
    }
  },

  {
    id: 'rp_proportional_graph',
    domain: 'RP',
    skillName: 'Interpret Proportional Graphs',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const m = pick([0.5, 1.5, 2, 2.5, 3]);
      const x1 = m === 0.5 || m === 1.5 || m === 2.5 ? 2 : pick([2, 3]);
      const y1 = m * x1;
      const askX = pick([4, 5, 6]);
      const ans = m * askX;

      const choiceData = buildChoiceSet(
        { text: `y = ${m}x; when x = ${askX}, y = ${ans}` },
        [
          {
            text: `y = ${roundTo(x1 / y1, 2)}x; when x = ${askX}, y = ${roundTo((x1 / y1) * askX, 2)}`,
            whyWrong: 'You flipped rise over run (used x/y instead of y/x) for the constant of proportionality.'
          },
          {
            text: `y = ${m}x + ${x1}; when x = ${askX}, y = ${ans + x1}`,
            whyWrong: 'Because the line starts at the origin (0, 0), the y-intercept is 0, not ' + x1 + '.'
          },
          {
            text: `y = ${y1}x; when x = ${askX}, y = ${y1 * askX}`,
            whyWrong: 'You used the y-coordinate ' + y1 + ' as the unit rate instead of dividing y by x.'
          }
        ],
        (k) => `y = ${m + k}x; when x = ${askX}, y = ${(m + k) * askX}`
      );

      return {
        prompt: `The graph shows a proportional relationship passing through (0, 0) and (${x1}, ${y1}). Which equation matches the graph, and what is y when x = ${askX}?`,
        visualHtml: svgCoordinatePlane({
          min: 0,
          max: Math.max(8, Math.ceil(y1 + 2)),
          firstQuadrantOnly: true,
          lines: [{ m, b: 0 }],
          points: [{ x: 0, y: 0 }, { x: x1, y: y1, label: `(${x1}, ${y1})` }]
        }),
        ...choiceData,
        steps: [
          `A line through (0, 0) is proportional with equation y = kx.`,
          `Find k = y/x at (${x1}, ${y1}): k = ${y1} ÷ ${x1} = ${m}.`,
          `Plug x = ${askX} into y = ${m}x: y = ${m}(${askX}) = ${ans}.`
        ],
        rule: 'On a proportional graph passing through (0,0), the unit rate is k = y/x (rise ÷ run).'
      };
    }
  },

  {
    id: 'rp_discount_and_tax',
    domain: 'RP',
    skillName: 'Multi-Step Discount & Sales Tax',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const price = pick([40, 50, 60, 80, 120]);
      const disc = pick([15, 20, 25, 30]);
      const tax = pick([5, 6, 8, 10]);
      const item = pick(['jacket', 'pair of sneakers', 'backpack', 'skateboard']);

      const salePrice = price * (1 - disc / 100);
      const finalPrice = roundTo(salePrice * (1 + tax / 100), 2);
      const netPctTrap = roundTo(price * (1 - (disc - tax) / 100), 2);
      const onlyDisc = roundTo(salePrice, 2);
      const wrongOrderAdd = roundTo(price - disc + tax, 2);

      const choiceData = buildChoiceSet(
        { text: formatMoney(finalPrice) },
        [
          {
            text: formatMoney(netPctTrap),
            whyWrong: `You subtracted ${tax}% from ${disc}% and took ${disc - tax}% off the original price! Tax is charged on the SALE price, not the original price.`
          },
          {
            text: formatMoney(onlyDisc),
            whyWrong: `You found the sale price after the ${disc}% discount, but forgot to add the ${tax}% sales tax.`
          },
          {
            text: formatMoney(wrongOrderAdd),
            whyWrong: 'You subtracted/added the percent numbers directly as dollars instead of multiplying by decimal percentages.'
          }
        ],
        (k) => formatMoney(finalPrice + k * 3.25)
      );

      return {
        prompt: `A ${item} regularly costs ${formatMoney(price)}. It is on sale for ${disc}% off, and then a ${tax}% sales tax is added to the sale price. What is the final total cost?`,
        ...choiceData,
        steps: [
          `Find the sale price after ${disc}% off: ${formatMoney(price)} × ${(1 - disc / 100).toFixed(2)} = ${formatMoney(salePrice)}.`,
          `Apply ${tax}% sales tax to the sale price: ${formatMoney(salePrice)} × ${(1 + tax / 100).toFixed(2)} = ${formatMoney(finalPrice)}.`
        ],
        rule: 'Apply discounts and taxes sequentially by multiplying! Never just subtract tax% from discount%.'
      };
    }
  },

  {
    id: 'rp_percent_change',
    domain: 'RP',
    skillName: 'Percent Increase & Decrease',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const orig = pick([40, 50, 80, 120, 160, 200]);
      const pct = pick([15, 20, 25, 30, 35]);
      const isIncrease = Math.random() < 0.5;
      const newVal = isIncrease ? roundTo(orig * (1 + pct / 100), 2) : roundTo(orig * (1 - pct / 100), 2);
      const diff = Math.abs(newVal - orig);
      const trapNewBase = roundTo((diff / newVal) * 100, 1);

      const choiceData = buildChoiceSet(
        { text: `${pct}%` },
        [
          {
            text: `${trapNewBase}%`,
            whyWrong: `Classic percent trap! You divided the change (${diff}) by the NEW value (${newVal}) instead of the ORIGINAL value (${orig}).`
          },
          {
            text: `${diff}%`,
            whyWrong: `You found the raw change (${diff}) and put a % sign on it without dividing by the original amount ${orig}.`
          },
          {
            text: `${roundTo((newVal / orig) * 100, 1)}%`,
            whyWrong: 'You divided the new value by the original value instead of dividing the AMOUNT OF CHANGE by the original value.'
          }
        ],
        (k) => `${pct + k * 7}%`
      );

      const dir = isIncrease ? 'increased' : 'decreased';
      return {
        prompt: `Membership in a middle school coding club ${dir} from ${orig} students last year to ${newVal} students this year. What was the percent ${isIncrease ? 'increase' : 'decrease'}?`,
        ...choiceData,
        steps: [
          `Find the amount of change: |${newVal} − ${orig}| = ${diff}.`,
          `Divide the change by the ORIGINAL value (${orig}): ${diff} ÷ ${orig} = ${diff / orig}.`,
          `Convert to a percent: ${diff / orig} × 100% = ${pct}%.`
        ],
        rule: 'Percent Change = (|New − Original| ÷ Original) × 100%. Always divide by the ORIGINAL starting value!'
      };
    }
  },

  {
    id: 'rp_scale_drawing_area',
    domain: 'RP',
    skillName: 'Scale Drawings & Scaled Area',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const scale = pick([3, 4, 5, 6]); // 1 cm = scale ft
      const wCm = randInt(3, 7);
      const lCm = randInt(wCm + 1, 10);
      const realW = wCm * scale;
      const realL = lCm * scale;
      const realArea = realW * realL;
      const linearTrap = wCm * lCm * scale; // forgot to square scale factor!

      const choiceData = buildChoiceSet(
        { text: `${realArea} sq ft` },
        [
          {
            text: `${linearTrap} sq ft`,
            whyWrong: `Huge FastBridge trap! You found the drawing area (${wCm * lCm} cm²) and multiplied by ${scale} once instead of scaling BOTH length and width (× ${scale}² = × ${scale * scale}).`
          },
          {
            text: `${2 * (realW + realL)} sq ft`,
            whyWrong: 'You found the actual perimeter instead of the actual area (length × width).'
          },
          {
            text: `${wCm * lCm} sq ft`,
            whyWrong: 'You multiplied the drawing dimensions without applying the scale factor.'
          }
        ],
        (k) => `${realArea + k * 25} sq ft`
      );

      return {
        prompt: `On a scale blueprint of a community garden, 1 cm represents ${scale} feet. A rectangular garden bed measures ${lCm} cm by ${wCm} cm on the blueprint. What is the actual area of the garden bed?`,
        ...choiceData,
        steps: [
          `Convert BOTH dimensions to actual feet first: Length = ${lCm} × ${scale} = ${realL} ft, Width = ${wCm} × ${scale} = ${realW} ft.`,
          `Multiply actual length × actual width: ${realL} × ${realW} = ${realArea} sq ft.`,
          `Shortcut check: drawing area (${lCm * wCm}) × scale² (${scale * scale}) = ${realArea} sq ft.`
        ],
        rule: 'When scaling a 2D figure, convert BOTH length and width before finding area (or multiply area by scale factor squared)!'
      };
    }
  },

  // =========================================================
  // NS — THE NUMBER SYSTEM
  // =========================================================
  {
    id: 'ns_integer_number_line',
    domain: 'NS',
    skillName: 'Integer Operations & Number Lines',
    difficulty: 1,
    calculatorAllowed: false,
    generate() {
      const start = randInt(-7, -2);
      const move = randInt(5, 11);
      const end = start + move;
      const negMoveTrap = start - move;

      const choiceData = buildChoiceSet(
        { text: `${start} + ${move} = ${end}` },
        [
          {
            text: `${start} − ${move} = ${negMoveTrap}`,
            whyWrong: 'Moving right on a number line adds a positive number, not subtracts.'
          },
          {
            text: `${Math.abs(start)} + ${move} = ${Math.abs(start) + move}`,
            whyWrong: `Check the starting dot: it is at negative ${start}, not positive ${Math.abs(start)}.`
          },
          {
            text: `${start} + ${end} = ${start + end}`,
            whyWrong: 'You added the ending position instead of the jump distance of ' + move + ' units.'
          }
        ],
        (k) => `${start} + ${move + k} = ${end + k}`
      );

      return {
        prompt: `Which equation is represented by the jump shown on the number line?`,
        visualHtml: svgNumberLine({
          min: -10,
          max: 10,
          highlightPoints: [{ value: start, label: 'Start' }],
          jumpArrow: { from: start, to: end, label: `+${move}` }
        }),
        ...choiceData,
        steps: [
          `Identify the starting point: ${start}.`,
          `Count the arrow movement: ${move} units to the right (+${move}).`,
          `Read where the arrow lands: ${start} + ${move} = ${end}.`
        ],
        rule: 'On a number line, moving right adds (+) and moving left subtracts (−).'
      };
    }
  },

  {
    id: 'ns_subtract_negatives_context',
    domain: 'NS',
    skillName: 'Distance & Subtracting Rational Numbers',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const high = randInt(12, 34);
      const low = -randInt(6, 22);
      const ans = high - low;
      const subTrap = high + low; // added instead of subtracting negative

      const choiceData = buildChoiceSet(
        { text: `${ans}°F` },
        [
          {
            text: `${subTrap}°F`,
            whyWrong: `You computed ${high} + (${low}) instead of ${high} − (${low}). Finding distance between positive and negative values requires adding their distances from 0!`
          },
          {
            text: `${-ans}°F`,
            whyWrong: 'Difference / temperature range between a high and low is positive (or high − low).'
          },
          {
            text: `${Math.abs(low)}°F`,
            whyWrong: 'You only measured from 0 down to the low temperature instead of all the way from the high to the low.'
          }
        ],
        (k) => `${ans + k * 4}°F`
      );

      return {
        prompt: `At noon, the temperature in a mountain town was ${high}°F. Overnight, the temperature dropped to ${low}°F. What is the difference between the noon temperature and the overnight temperature?`,
        ...choiceData,
        steps: [
          `Find the difference: High − Low = ${high} − (${low}).`,
          `Subtracting a negative is the same as adding a positive: ${high} + ${Math.abs(low)} = ${ans}°F.`
        ],
        rule: 'Distance between a and b is |a − b|. Subtracting a negative turns into addition: a − (−b) = a + b.'
      };
    }
  },

  {
    id: 'ns_signed_fraction_mult_div',
    domain: 'NS',
    skillName: 'Multiply & Divide Signed Rational Numbers',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const d1 = pick([3, 5, 7]);
      let n1 = -randInt(1, d1 - 1);
      while (gcd(Math.abs(n1), d1) !== 1) n1 = -randInt(1, d1 - 1);
      const d2 = pick([4, 6, 8]);
      let n2 = randInt(1, d2 - 1);
      while (gcd(n2, d2) !== 1) n2 = randInt(1, d2 - 1);
      // (-n1/d1) ÷ (n2/d2) or (-n1/d1) × (-n2/d2)
      const isDiv = Math.random() < 0.5;
      let ans;
      let expr;
      let signTrap;
      let opTrap;

      if (isDiv) {
        ans = simplifyFrac(n1 * d2, d1 * (-n2)); // dividing by negative => positive!
        signTrap = simplifyFrac(-Math.abs(n1 * d2), d1 * n2);
        opTrap = simplifyFrac(Math.abs(n1 * n2), d1 * d2);
        expr = `(${n1}/${d1}) ÷ (−${n2}/${d2})`;
      } else {
        ans = simplifyFrac(n1 * n2, d1 * d2); // negative × positive => negative!
        signTrap = simplifyFrac(Math.abs(n1 * n2), d1 * d2);
        opTrap = simplifyFrac(n1 * d2, d1 * n2);
        expr = `(${n1}/${d1}) × (${n2}/${d2})`;
      }

      const ansStr = formatFrac(ans.num, ans.den);
      const choiceData = buildChoiceSet(
        { text: ansStr },
        [
          {
            text: formatFrac(signTrap.num, signTrap.den),
            whyWrong: isDiv
              ? 'Watch the signs! A negative divided by a negative equals a POSITIVE number.'
              : 'Watch the signs! A negative times a positive equals a NEGATIVE number.'
          },
          {
            text: formatFrac(opTrap.num, opTrap.den),
            whyWrong: isDiv
              ? 'You multiplied straight across instead of using Keep-Change-Flip for division.'
              : 'You flipped the second fraction as if dividing instead of multiplying straight across.'
          },
          {
            text: formatFrac(ans.den, ans.num === 0 ? 1 : ans.num),
            whyWrong: 'You inverted numerator and denominator in the final answer.'
          }
        ],
        (k) => formatFrac(ans.num + k, ans.den + 1)
      );

      return {
        prompt: `Evaluate the expression in simplest form:\n${expr}`,
        ...choiceData,
        steps: isDiv
          ? [
              `Determine the sign first: negative ÷ negative = POSITIVE.`,
              `Keep-Change-Flip: (${Math.abs(n1)}/${d1}) × (${d2}/${n2}) = ${Math.abs(n1) * d2}/${d1 * n2}.`,
              `Simplify to ${ansStr}.`
            ]
          : [
              `Determine the sign first: negative × positive = NEGATIVE.`,
              `Multiply numerators and denominators: −(${Math.abs(n1)} × ${n2}) / (${d1} × ${d2}) = −${Math.abs(n1) * n2}/${d1 * d2}.`,
              `Simplify to ${ansStr}.`
            ],
        rule: 'Same signs (+/+ or −/−) give POSITIVE; different signs (+/−) give NEGATIVE.'
      };
    }
  },

  {
    id: 'ns_exponents_sign_trap',
    domain: 'NS',
    skillName: 'Exponents, Negatives & Order of Operations',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const a = randInt(2, 4);
      const b = randInt(2, 5);
      const c = randInt(1, 6);
      // Evaluate (-a)^2 - b * (-c)  OR  -a^2 + b * c
      const mode = pick(['paren', 'noParen']);
      let expr, ans, trap1, trap2;

      if (mode === 'paren') {
        ans = a * a - b * (-c);
        trap1 = -(a * a) - b * (-c); // treated (-a)^2 as -a^2
        trap2 = a * a - b * c; // sign slip on -b*(-c)
        expr = `(−${a})² − ${b}(−${c})`;
      } else {
        ans = -(a * a) + b * c;
        trap1 = a * a + b * c; // treated -a^2 as (-a)^2
        trap2 = -(a * 2) + b * c; // a^2 computed as a*2
        expr = `−${a}² + ${b} × ${c}`;
      }

      const choiceData = buildChoiceSet(
        { text: String(ans) },
        [
          {
            text: String(trap1),
            whyWrong: mode === 'paren'
              ? `With parentheses, (−${a})² = (−${a})(−${a}) = +${a * a}, NOT −${a * a}!`
              : `Without parentheses, −${a}² means −(${a}²) = −${a * a}, NOT +${a * a}!`
          },
          {
            text: String(trap2),
            whyWrong: mode === 'paren'
              ? `Subtracting ${b}(−${c}) adds +${b * c}, rather than subtracting ${b * c}.`
              : `${a}² means ${a} × ${a} = ${a * a}, not ${a} × 2 = ${a * 2}.`
          },
          {
            text: String(ans + 2 * a),
            whyWrong: 'Double-check your order of operations (Exponents before Multiply/Divide, then Add/Subtract).'
          }
        ],
        (k) => String(ans + k * 3)
      );

      return {
        prompt: `What is the value of the expression?\n${expr}`,
        ...choiceData,
        steps: mode === 'paren'
          ? [
              `Exponent first: (−${a})² = (−${a}) × (−${a}) = ${a * a}.`,
              `Multiply: −${b} × (−${c}) = +${b * c}.`,
              `Add: ${a * a} + ${b * c} = ${ans}.`
            ]
          : [
              `Apply exponent before the negative sign: −${a}² = −(${a} × ${a}) = −${a * a}.`,
              `Multiply: ${b} × ${c} = ${b * c}.`,
              `Add: −${a * a} + ${b * c} = ${ans}.`
            ],
        rule: '(−a)² is positive because the negative is inside parentheses; −a² is negative because the exponent applies only to a.'
      };
    }
  },

  {
    id: 'ns_irrational_approx',
    domain: 'NS',
    skillName: 'Estimating Square Roots & Irrational Numbers',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const low = randInt(4, 11);
      const lowSq = low * low;
      const highSq = (low + 1) * (low + 1);
      const n = randInt(lowSq + 1, highSq - 1);
      const closerTo = (n - lowSq) < (highSq - n) ? low : low + 1;

      const choiceData = buildChoiceSet(
        { text: `Between ${low} and ${low + 1}, closer to ${closerTo}` },
        [
          {
            text: `Between ${low} and ${low + 1}, closer to ${closerTo === low ? low + 1 : low}`,
            whyWrong: `Check which perfect square (${lowSq} or ${highSq}) is closer to ${n}.`
          },
          {
            text: `Between ${low - 1} and ${low}, closer to ${low}`,
            whyWrong: `Since ${low}² = ${lowSq} and ${n} > ${lowSq}, √${n} must be greater than ${low}.`
          },
          {
            text: `Between ${Math.floor(n / 2)} and ${Math.ceil(n / 2) + 1}`,
            whyWrong: 'Square root does NOT mean dividing by 2! Find two consecutive numbers whose squares surround ' + n + '.'
          }
        ],
        (k) => `Between ${low + k} and ${low + k + 1}`
      );

      return {
        prompt: `Between which two consecutive whole numbers does √${n} lie, and which whole number is it closer to?`,
        ...choiceData,
        steps: [
          `Find perfect squares around ${n}: ${low}² = ${lowSq} and ${low + 1}² = ${highSq}.`,
          `Since ${lowSq} < ${n} < ${highSq}, √${n} is between ${low} and ${low + 1}.`,
          `${n} is ${n - lowSq} away from ${lowSq} and ${highSq - n} away from ${highSq}, so √${n} is closer to ${closerTo}.`
        ],
        rule: 'Sandwich a non-perfect square root √n between consecutive perfect squares k² and (k+1)².'
      };
    }
  },

  {
    id: 'ns_scientific_notation',
    domain: 'NS',
    skillName: 'Operations with Scientific Notation',
    difficulty: 4,
    calculatorAllowed: true,
    generate() {
      const a = pick([1.5, 2, 2.5, 3, 4]);
      const b = pick([2, 3, 4, 6]);
      const expA = randInt(4, 7);
      const expB = randInt(2, 5);
      let coef = roundTo(a * b, 2);
      let exp = expA + expB;
      if (coef >= 10) {
        coef = roundTo(coef / 10, 2);
        exp += 1;
      }

      const choiceData = buildChoiceSet(
        { text: `${coef} × 10^${exp}` },
        [
          {
            text: `${roundTo(a * b, 2)} × 10^${expA * expB}`,
            whyWrong: 'When multiplying powers of 10, ADD the exponents rather than multiplying them!'
          },
          {
            text: `${coef * 10} × 10^${exp - 1}`,
            whyWrong: 'Scientific notation requires the leading coefficient to be at least 1 and strictly less than 10.'
          },
          {
            text: `${coef} × 10^${exp - 2}`,
            whyWrong: 'Check your exponent sum (and remember shifting the decimal left increases the exponent by 1).'
          }
        ],
        (k) => `${coef} × 10^${exp + k}`
      );

      return {
        prompt: `Multiply and express the result in standard scientific notation:\n(${a} × 10^${expA}) × (${b} × 10^${expB})`,
        ...choiceData,
        steps: [
          `Multiply the decimal parts: ${a} × ${b} = ${roundTo(a * b, 2)}.`,
          `Add the exponents of 10: 10^(${expA} + ${expB}) = 10^${expA + expB}.`,
          a * b >= 10
            ? `Adjust into scientific notation (1 ≤ c < 10): ${roundTo(a * b, 2)} × 10^${expA + expB} = ${coef} × 10^${exp}.`
            : `Result is already in scientific notation: ${coef} × 10^${exp}.`
        ],
        rule: 'Multiply the coefficients, add the exponents on 10, and adjust so 1 ≤ coefficient < 10.'
      };
    }
  },

  // =========================================================
  // EE — EXPRESSIONS, EQUATIONS & INEQUALITIES
  // =========================================================
  {
    id: 'ee_distribute_negative',
    domain: 'EE',
    skillName: 'Equivalent Expressions & Negative Distribution',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const k = -randInt(2, 5);
      const a = randInt(2, 5);
      const b = -randInt(2, 7);
      const extra = randInt(2, 8);
      const coefX = k * a + extra;
      const constTerm = k * b; // positive!

      const ansExpr = `${formatSignedTerm(coefX, 'x', true)}${formatSignedTerm(constTerm, '', false)}`;
      const signTrapConst = -constTerm;
      const forgotK = k * a + extra;
      const forgotExtra = k * a;

      const choiceData = buildChoiceSet(
        { text: ansExpr },
        [
          {
            text: `${formatSignedTerm(coefX, 'x', true)}${formatSignedTerm(signTrapConst, '', false)}`,
            whyWrong: `#1 7th-Grade Trap! You multiplied ${k} by ${a}x, but forgot that ${k} × (${b}) makes POSITIVE +${constTerm}!`
          },
          {
            text: `${formatSignedTerm(forgotK, 'x', true)}${formatSignedTerm(b, '', false)}`,
            whyWrong: `You forgot to multiply the second term (${b}) inside the parentheses by ${k}.`
          },
          {
            text: `${formatSignedTerm(forgotExtra, 'x', true)}${formatSignedTerm(constTerm, '', false)}`,
            whyWrong: `You distributed ${k} correctly, then forgot to combine the like term +${extra}x.`
          }
        ],
        (j) => `${formatSignedTerm(coefX + j, 'x', true)}${formatSignedTerm(constTerm, '', false)}`
      );

      const inner = `${a}x − ${Math.abs(b)}`;
      return {
        prompt: `Which expression is equivalent to:\n${k}(${inner}) + ${extra}x`,
        ...choiceData,
        steps: [
          `Distribute ${k} to BOTH terms inside parentheses: ${k}(${a}x) = ${k * a}x, and ${k}(−${Math.abs(b)}) = +${constTerm}.`,
          `Combine like x-terms: ${k * a}x + ${extra}x = ${coefX}x.`,
          `Final simplified expression: ${ansExpr}.`
        ],
        rule: 'A negative outside parentheses flips the sign of EVERY term inside!'
      };
    }
  },

  {
    id: 'ee_two_step_equation',
    domain: 'EE',
    skillName: 'Solve Two-Step Linear Equations',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const a = pick([2, 3, 4, 5, -2, -3]);
      const xAns = randNonZero(-8, 9);
      const b = randNonZero(-12, 14);
      const c = a * xAns + b;

      const signErr = Math.round((c + b) / a);
      const divFirstErr = c - b;

      const eqStr = `${formatSignedTerm(a, 'x', true)}${formatSignedTerm(b, '', false)} = ${c}`;
      const choiceData = buildChoiceSet(
        { text: `x = ${xAns}` },
        [
          {
            text: `x = ${-xAns}`,
            whyWrong: 'Check your negative sign when dividing by ' + a + ' or moving ' + b + ' to the other side.'
          },
          {
            text: `x = ${signErr}`,
            whyWrong: `You applied the same operation instead of the inverse operation to undo ${formatSignedTerm(b, '', false)}.`
          },
          {
            text: `x = ${divFirstErr}`,
            whyWrong: `You isolated ${a}x = ${divFirstErr}, then forgot the final division step (÷ ${a}).`
          }
        ],
        (k) => `x = ${xAns + k * 2}`
      );

      return {
        prompt: `Solve for x:\n${eqStr}`,
        ...choiceData,
        steps: [
          `Undo the constant term (${b > 0 ? `subtract ${b}` : `add ${Math.abs(b)}`} on both sides): ${a}x = ${c - b}.`,
          `Divide both sides by ${a}: x = ${c - b} ÷ (${a}) = ${xAns}.`,
          `Check: ${a}(${xAns}) + (${b}) = ${c} ✓.`
        ],
        rule: 'Undo addition/subtraction first, then undo multiplication/division — and always plug x back in to check!'
      };
    }
  },

  {
    id: 'ee_word_problem_equation',
    domain: 'EE',
    skillName: 'Model & Solve Real-World Equations',
    difficulty: 2,
    calculatorAllowed: true,
    generate() {
      const name = pick(NAMES);
      const perUnit = randInt(4, 15);
      const flatFee = randInt(8, 25);
      const count = randInt(3, 9);
      const total = perUnit * count + flatFee;

      const choiceData = buildChoiceSet(
        { text: `${count}` },
        [
          {
            text: `${Math.round((total + flatFee) / perUnit)}`,
            whyWrong: `You added the flat fee ${flatFee} instead of subtracting it from the total ${total}.`
          },
          {
            text: `${Math.floor(total / perUnit)}`,
            whyWrong: 'You forgot to subtract the one-time fee before dividing by the per-item cost.'
          },
          {
            text: `${count + 2}`,
            whyWrong: 'Set up the equation carefully: (cost per item) × x + flat fee = total.'
          }
        ],
        (k) => `${count + k * 3}`
      );

      return {
        prompt: `${name} joins a bowling league that charges a one-time shoe & locker fee of $${flatFee} plus $${perUnit} per game. If ${name} spends a total of $${total}, how many games did ${name} bowl?`,
        ...choiceData,
        steps: [
          `Let g = number of games. Write the equation: ${perUnit}g + ${flatFee} = ${total}.`,
          `Subtract ${flatFee} from both sides: ${perUnit}g = ${total - flatFee}.`,
          `Divide by ${perUnit}: g = ${count} games.`
        ],
        rule: 'Identify the fixed starting fee (constant) and the repeating rate (coefficient × x).'
      };
    }
  },

  {
    id: 'ee_inequality_negative_flip',
    domain: 'EE',
    skillName: 'Solve & Graph Inequalities (Negative Coefficient)',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const a = -randInt(2, 5);
      const bound = randInt(-4, 4);
      const b = randInt(2, 10);
      // a*x + b <= c  => a*x <= c - b  => x >= bound (FLIPPED!)
      const isInclusive = Math.random() < 0.5;
      const origSym = pick(['<', '>']);
      const symDisplay = isInclusive ? (origSym === '<' ? '≤' : '≥') : origSym;
      const flippedSym = isInclusive ? (origSym === '<' ? '≥' : '≤') : (origSym === '<' ? '>' : '<');
      const c = a * bound + b;

      const correctDir = flippedSym.includes('>') ? 'right' : 'left';
      const unflippedSym = symDisplay;

      const choiceData = buildChoiceSet(
        { text: `x ${flippedSym} ${bound}` },
        [
          {
            text: `x ${unflippedSym} ${bound}`,
            whyWrong: `Critical FastBridge Trap! When you divide both sides by negative ${a}, you MUST flip the inequality sign (${symDisplay} becomes ${flippedSym})!`
          },
          {
            text: `x ${flippedSym} ${-bound}`,
            whyWrong: 'Sign mistake when subtracting ' + b + ' or dividing by ' + a + '.'
          },
          {
            text: `x ${unflippedSym} ${Math.round((c + b) / a)}`,
            whyWrong: 'You added instead of subtracting ' + b + ', AND forgot to flip the sign.'
          }
        ],
        (k) => `x ${flippedSym} ${bound + k * 2}`
      );

      return {
        prompt: `Solve the inequality:\n${a}x + ${b} ${symDisplay} ${c}`,
        visualHtml: svgNumberLine({
          min: -8,
          max: 8,
          inequality: { boundary: bound, dir: correctDir, inclusive: isInclusive }
        }),
        ...choiceData,
        steps: [
          `Subtract ${b} from both sides: ${a}x ${symDisplay} ${c - b}.`,
          `Divide both sides by ${a}. Because you divided by a NEGATIVE number, FLIP the sign from ${symDisplay} to ${flippedSym}!`,
          `Result: x ${flippedSym} ${bound} (matches the ${isInclusive ? 'closed' : 'open'} circle shading ${correctDir}).`
        ],
        rule: 'Multiply or divide an inequality by a NEGATIVE number → ALWAYS FLIP the inequality symbol!'
      };
    }
  },

  {
    id: 'ee_slope_two_points',
    domain: 'EE',
    skillName: 'Find Slope from Two Points / Graph',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const x1 = randInt(-3, 1);
      const y1 = randInt(-3, 2);
      const run = randInt(2, 4);
      const rise = randNonZero(-4, 4);
      const x2 = x1 + run;
      const y2 = y1 + rise;
      const slope = simplifyFrac(rise, run);
      const invSlope = simplifyFrac(run, rise);
      const signFlip = simplifyFrac(-slope.num, slope.den);

      const ansStr = formatFrac(slope.num, slope.den);

      const choiceData = buildChoiceSet(
        { text: ansStr },
        [
          {
            text: formatFrac(invSlope.num, invSlope.den),
            whyWrong: 'You computed run ÷ rise (Δx / Δy) instead of rise ÷ run (Δy / Δx)!'
          },
          {
            text: formatFrac(signFlip.num, signFlip.den),
            whyWrong: 'Watch the order of subtraction: make sure you do (y₂ − y₁) and (x₂ − x₁) in the SAME point order.'
          },
          {
            text: formatFrac(y2 + y1, x2 + x1 === 0 ? 1 : x2 + x1),
            whyWrong: 'Slope is the difference (y₂ − y₁) ÷ (x₂ − x₁), not the sum of coordinates.'
          }
        ],
        (k) => formatFrac(slope.num + k, slope.den)
      );

      return {
        prompt: `What is the slope of the line passing through the points (${x1}, ${y1}) and (${x2}, ${y2})?`,
        visualHtml: svgCoordinatePlane({
          min: -6,
          max: 6,
          lines: [{ m: rise / run, b: y1 - (rise / run) * x1 }],
          points: [
            { x: x1, y: y1, label: `(${x1}, ${y1})` },
            { x: x2, y: y2, label: `(${x2}, ${y2})` }
          ]
        }),
        ...choiceData,
        steps: [
          `Use the slope formula: m = (y₂ − y₁) / (x₂ − x₁).`,
          `Substitute: m = (${y2} − (${y1})) / (${x2} − (${x1})) = ${rise} / ${run}.`,
          `Simplify: m = ${ansStr}.`
        ],
        rule: 'Slope m = Rise / Run = (y₂ − y₁) / (x₂ − x₁). Always keep y on top!'
      };
    }
  },

  {
    id: 'ee_exponent_laws',
    domain: 'EE',
    skillName: 'Laws of Integer Exponents',
    difficulty: 4,
    calculatorAllowed: false,
    generate() {
      const e1 = randInt(3, 6);
      const e2 = randInt(2, 4);
      const e3 = randInt(2, 5);
      // (x^e1)^e2 / x^e3 = x^(e1*e2 - e3)
      const top = e1 * e2;
      const ansExp = top - e3;

      const addTrap = e1 + e2 - e3;
      const divTrap = Math.round(top / e3);
      const addBottomTrap = top + e3;

      const choiceData = buildChoiceSet(
        { text: `x^${ansExp}` },
        [
          {
            text: `x^${addTrap}`,
            whyWrong: `For power-to-a-power (x^${e1})^${e2}, MULTIPLY the exponents (${e1}×${e2} = ${top}), don't add them!`
          },
          {
            text: `x^${addBottomTrap}`,
            whyWrong: `When dividing powers with the same base, SUBTRACT the denominator exponent (${top} − ${e3}), don't add.`
          },
          {
            text: `x^${divTrap}`,
            whyWrong: 'Do not divide the exponents when dividing bases — subtract them!'
          }
        ],
        (k) => `x^${ansExp + k}`
      );

      return {
        prompt: `Simplify the expression for x ≠ 0:\n((x^${e1})^${e2}) / x^${e3}`,
        ...choiceData,
        steps: [
          `Power of a power rule: (x^${e1})^${e2} = x^(${e1} × ${e2}) = x^${top}.`,
          `Quotient rule: x^${top} ÷ x^${e3} = x^(${top} − ${e3}) = x^${ansExp}.`
        ],
        rule: 'Power-to-a-power → MULTIPLY exponents. Multiply same base → ADD exponents. Divide same base → SUBTRACT exponents.'
      };
    }
  },

  {
    id: 'ee_variables_both_sides',
    domain: 'EE',
    skillName: 'Equations with Variables on Both Sides',
    difficulty: 4,
    calculatorAllowed: false,
    generate() {
      const a = randInt(4, 8);
      const c = randInt(2, a - 1);
      const xAns = randNonZero(-6, 7);
      const b = randInt(-8, 8);
      const d = (a - c) * xAns + b;

      const addCoefsTrap = Math.round((d - b) / (a + c));
      const sameSideTrap = d - b;

      const left = `${a}x${formatSignedTerm(b, '', false)}`;
      const right = `${c}x${formatSignedTerm(d, '', false)}`;

      const choiceData = buildChoiceSet(
        { text: `x = ${xAns}` },
        [
          {
            text: `x = ${-xAns}`,
            whyWrong: 'Watch your signs when moving terms across the equals sign!'
          },
          {
            text: `x = ${addCoefsTrap}`,
            whyWrong: `You added ${a}x + ${c}x instead of subtracting ${c}x from both sides.`
          },
          {
            text: `x = ${sameSideTrap}`,
            whyWrong: `You solved ${a - c}x = ${sameSideTrap}, then forgot to divide by ${a - c}.`
          }
        ],
        (k) => `x = ${xAns + k * 2}`
      );

      return {
        prompt: `Solve for x:\n${left} = ${right}`,
        ...choiceData,
        steps: [
          `Subtract ${c}x from both sides: ${a - c}x${formatSignedTerm(b, '', false)} = ${d}.`,
          `${b >= 0 ? `Subtract ${b}` : `Add ${Math.abs(b)}`} on both sides: ${a - c}x = ${d - b}.`,
          `Divide by ${a - c}: x = ${xAns}.`
        ],
        rule: 'Gather variable terms on one side and constants on the other by performing the exact opposite operation on both sides.'
      };
    }
  },

  // =========================================================
  // G — GEOMETRY
  // =========================================================
  {
    id: 'g_angle_algebra',
    domain: 'G',
    skillName: 'Supplementary, Complementary & Vertical Angles',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const mode = pick(['supplementary', 'complementary', 'vertical']);
      if (mode === 'vertical') {
        const a1 = randInt(3, 6);
        const a2 = randInt(1, a1 - 1);
        const xVal = randInt(8, 22);
        const b1 = randInt(-10, 10);
        const b2 = (a1 - a2) * xVal + b1;
        const angleMeasure = a1 * xVal + b1;
        const label1 = `(${a1}x${formatSignedTerm(b1, '', false)})°`;
        const label2 = `(${a2}x${formatSignedTerm(b2, '', false)})°`;

        const wrongSupX = Math.round((180 - b1 - b2) / (a1 + a2));
        const choiceData = buildChoiceSet(
          { text: `x = ${xVal}, angle = ${angleMeasure}°` },
          [
            {
              text: `x = ${wrongSupX}, angle = ${a1 * wrongSupX + b1}°`,
              whyWrong: 'Vertical angles across intersecting lines are EQUAL (congruent), not supplementary (180°)!'
            },
            {
              text: `x = ${xVal}, angle = ${180 - angleMeasure}°`,
              whyWrong: `You found x = ${xVal} correctly, then found the adjacent supplementary angle instead of ${label1}.`
            },
            {
              text: `x = ${xVal + 5}, angle = ${angleMeasure + 10}°`,
              whyWrong: 'Recheck your equation setup: vertical angles are equal, so set the two expressions equal.'
            }
          ],
          (k) => `x = ${xVal + k}, angle = ${angleMeasure + k}°`
        );

        return {
          prompt: `Two intersecting lines form the vertical angles shown. Find the value of x and the measure of each angle.`,
          visualHtml: svgAnglesDiagram({ type: 'vertical', label1, label2 }),
          ...choiceData,
          steps: [
            `Vertical angles are opposite each other and EQUAL: ${a1}x${formatSignedTerm(b1, '', false)} = ${a2}x${formatSignedTerm(b2, '', false)}.`,
            `Subtract ${a2}x: ${a1 - a2}x${formatSignedTerm(b1, '', false)} = ${b2} → ${a1 - a2}x = ${b2 - b1} → x = ${xVal}.`,
            `Plug x = ${xVal} back in: ${a1}(${xVal})${formatSignedTerm(b1, '', false)} = ${angleMeasure}°.`
          ],
          rule: 'Vertical angles are EQUAL. Linear pairs on a straight line add to 180°. Complementary angles add to 90°.'
        };
      }

      const targetSum = mode === 'supplementary' ? 180 : 90;
      const a1 = randInt(2, 4);
      const a2 = randInt(1, 3);
      const xVal = mode === 'supplementary' ? randInt(15, 32) : randInt(8, 16);
      const b1 = targetSum - (a1 + a2) * xVal;
      const label1 = `(${a1}x${formatSignedTerm(b1, '', false)})°`;
      const label2 = `(${a2}x)°`;

      const wrongSum = mode === 'supplementary' ? 90 : 180;
      const wrongX = roundTo((wrongSum - b1) / (a1 + a2), 1);

      const choiceData = buildChoiceSet(
        { text: `x = ${xVal}` },
        [
          {
            text: `x = ${wrongX}`,
            whyWrong: `${mode === 'supplementary' ? 'Supplementary angles on a straight line sum to 180°, not 90°!' : 'Complementary angles forming a right angle sum to 90°, not 180°!'}`
          },
          {
            text: `x = ${roundTo((targetSum + b1) / (a1 + a2), 1)}`,
            whyWrong: `Check the sign when moving ${b1} to the other side of the equation.`
          },
          {
            text: `x = ${a2 * xVal}`,
            whyWrong: `That is the angle measure (${a2 * xVal}°), not the value of x!`
          }
        ],
        (k) => `x = ${xVal + k * 3}`
      );

      return {
        prompt: `Use the angle diagram to solve for x.`,
        visualHtml: svgAnglesDiagram({ type: mode, label1, label2 }),
        ...choiceData,
        steps: [
          `These angles are ${mode}, so their sum is ${targetSum}°.`,
          `(${a1}x${formatSignedTerm(b1, '', false)}) + ${a2}x = ${targetSum} → ${a1 + a2}x${formatSignedTerm(b1, '', false)} = ${targetSum}.`,
          `Solve: ${a1 + a2}x = ${targetSum - b1} → x = ${xVal}.`
        ],
        rule: `${mode === 'supplementary' ? 'Supplementary (straight line) = 180°' : 'Complementary (right angle) = 90°'}.`
      };
    }
  },

  {
    id: 'g_circle_area_circumference',
    domain: 'G',
    skillName: 'Circle Area & Circumference (Radius vs Diameter Trap)',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const r = randInt(4, 12);
      const d = 2 * r;
      const giveDiameter = Math.random() < 0.6;
      const askArea = Math.random() < 0.65;

      let ans, trap1, trap2, trap3, questionText, steps;

      if (askArea) {
        ans = roundTo(3.14 * r * r, 2);
        trap1 = roundTo(3.14 * d * d, 2); // used diameter instead of radius!
        trap2 = roundTo(2 * 3.14 * r, 2); // found circumference instead of area!
        trap3 = roundTo(3.14 * r * 2, 2);
        questionText = `Find the AREA of the circle shown (use π ≈ 3.14).`;
        steps = [
          giveDiameter
            ? `First find the radius from the diameter: r = ${d} ÷ 2 = ${r} cm.`
            : `Identify the radius from the diagram: r = ${r} cm.`,
          `Use the area formula A = πr²: A ≈ 3.14 × ${r}² = 3.14 × ${r * r} = ${ans} cm².`
        ];
      } else {
        ans = roundTo(3.14 * d, 2);
        trap1 = roundTo(3.14 * r, 2); // forgot factor of 2
        trap2 = roundTo(3.14 * r * r, 2); // found area instead
        trap3 = roundTo(3.14 * d * 2, 2);
        questionText = `Find the CIRCUMFERENCE of the circle shown (use π ≈ 3.14).`;
        steps = [
          giveDiameter
            ? `Diameter d = ${d} cm. Use C = πd.`
            : `Radius r = ${r} cm, so diameter d = 2 × ${r} = ${d} cm.`,
          `C ≈ 3.14 × ${d} = ${ans} cm.`
        ];
      }

      const unit = askArea ? 'cm²' : 'cm';
      const choiceData = buildChoiceSet(
        { text: `${ans} ${unit}` },
        [
          {
            text: `${trap1} ${unit}`,
            whyWrong: askArea
              ? `Classic Diameter Trap! You squared the diameter (${d}²) instead of dividing by 2 to get the radius (${r}²) first!`
              : 'You multiplied π by the radius instead of the full diameter (C = 2πr = πd).'
          },
          {
            text: `${trap2} ${unit}`,
            whyWrong: askArea
              ? 'You calculated Circumference (2πr) instead of Area (πr²)!'
              : 'You calculated Area (πr²) instead of Circumference (πd)!'
          },
          {
            text: `${trap3} ${unit}`,
            whyWrong: askArea
              ? `r² means r × r (${r} × ${r} = ${r * r}), not r × 2!`
              : 'You doubled the diameter by mistake.'
          }
        ],
        (k) => `${roundTo(ans + k * 6.28, 2)} ${unit}`
      );

      return {
        prompt: questionText,
        visualHtml: svgCircle({
          radiusLabel: `r = ${r} cm`,
          diameterLabel: `d = ${d} cm`,
          showRadius: !giveDiameter
        }),
        ...choiceData,
        steps,
        rule: 'Circle Area = πr² (ALWAYS divide diameter by 2 first!). Circumference = πd = 2πr.'
      };
    }
  },

  {
    id: 'g_triangle_inequality',
    domain: 'G',
    skillName: 'Triangle Inequality Theorem',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const a = randInt(4, 9);
      const b = randInt(5, 11);
      const valid = [a, b, a + b - randInt(1, 3)];
      const invalidEqual = [a, b, a + b];
      const invalidShort = [a, b, a + b + randInt(2, 5)];
      const invalidSmall = [2, 3, randInt(6, 9)];

      const fmt = (t) => `${t[0]} cm, ${t[1]} cm, ${t[2]} cm`;
      const choiceData = buildChoiceSet(
        { text: fmt(valid) },
        [
          {
            text: fmt(invalidEqual),
            whyWrong: `Watch the equals trap! ${a} + ${b} = ${a + b}, which collapses into a flat line — the sum of the two shorter sides must be STRICTLY GREATER than the longest side.`
          },
          {
            text: fmt(invalidShort),
            whyWrong: `${a} + ${b} = ${a + b} is less than ${invalidShort[2]}, so the two short sides cannot reach to connect.`
          },
          {
            text: fmt(invalidSmall),
            whyWrong: `2 + 3 = 5 is less than ${invalidSmall[2]}, so no triangle can be formed.`
          }
        ],
        (k) => `${a + k} cm, ${b + k} cm, ${a + b + 3 * k} cm`
      );

      return {
        prompt: `Which set of three side lengths can form a valid triangle?`,
        ...choiceData,
        steps: [
          `Add the two SMALLER sides in each choice and compare to the longest side.`,
          `In ${fmt(valid)}: ${valid[0]} + ${valid[1]} = ${valid[0] + valid[1]} > ${valid[2]} ✓.`
        ],
        rule: 'Triangle Inequality: (short side 1) + (short side 2) must be STRICTLY GREATER than (longest side).'
      };
    }
  },

  {
    id: 'g_prism_surface_area_volume',
    domain: 'G',
    skillName: 'Volume & Surface Area of Prisms',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const l = randInt(5, 10);
      const w = randInt(3, l - 1);
      const h = randInt(3, 8);
      const askSA = Math.random() < 0.55;
      const vol = l * w * h;
      const sa = 2 * (l * w + l * h + w * h);
      const halfSa = l * w + l * h + w * h;

      const choiceData = askSA
        ? buildChoiceSet(
            { text: `${sa} in²` },
            [
              {
                text: `${halfSa} in²`,
                whyWrong: 'You added the areas of only 3 faces (front, top, side) and forgot to multiply by 2 for all 6 faces!'
              },
              {
                text: `${vol} in²`,
                whyWrong: 'You computed Volume (l × w × h) instead of Surface Area!'
              },
              {
                text: `${2 * (l + w + h)} in²`,
                whyWrong: 'Surface area sums the areas of all 6 rectangular faces, not the edge lengths.'
              }
            ],
            (k) => `${sa + k * 8} in²`
          )
        : buildChoiceSet(
            { text: `${vol} in³` },
            [
              {
                text: `${sa} in³`,
                whyWrong: 'You computed Surface Area instead of Volume (l × w × h)!'
              },
              {
                text: `${l * w + h} in³`,
                whyWrong: 'Volume multiplies length × width × height, rather than adding height.'
              },
              {
                text: `${2 * (l + w) * h} in³`,
                whyWrong: 'You found the lateral surface area (perimeter × height) instead of volume (base area × height).'
              }
            ],
            (k) => `${vol + k * 12} in³`
          );

      return {
        prompt: `What is the ${askSA ? 'TOTAL SURFACE AREA' : 'VOLUME'} of the rectangular prism shown?`,
        visualHtml: svgRectangularPrism({
          lLabel: `l = ${l} in`,
          wLabel: `w = ${w} in`,
          hLabel: `h = ${h} in`
        }),
        ...choiceData,
        steps: askSA
          ? [
              `Find the area of the three distinct face pairs: lw = ${l * w}, lh = ${l * h}, wh = ${w * h}.`,
              `Sum and double for all 6 faces: 2(${l * w} + ${l * h} + ${w * h}) = 2(${halfSa}) = ${sa} in².`
            ]
          : [
              `Use Volume = length × width × height.`,
              `V = ${l} × ${w} × ${h} = ${vol} in³.`
            ],
        rule: askSA
          ? 'Rectangular Prism Surface Area = 2(lw + lh + wh) — remember all 6 faces come in 3 matching pairs!'
          : 'Rectangular Prism Volume = Base Area × height = l × w × h.'
      };
    }
  },

  {
    id: 'g_pythagorean_theorem',
    domain: 'G',
    skillName: 'Pythagorean Theorem (Find Hypotenuse or Leg)',
    difficulty: 4,
    calculatorAllowed: true,
    generate() {
      const triples = [
        [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25]
      ];
      const [a, b, c] = pick(triples);
      const findLeg = Math.random() < 0.5;

      if (findLeg) {
        // Missing leg b given a and c
        const wrongAdd = roundTo(Math.sqrt(a * a + c * c), 1);
        const choiceData = buildChoiceSet(
          { text: `${b} ft` },
          [
            {
              text: `${c - a} ft`,
              whyWrong: 'You cannot just subtract c − a! Use a² + b² = c² and subtract the SQUARES: c² − a².'
            },
            {
              text: `${wrongAdd} ft`,
              whyWrong: `Watch which side is the hypotenuse! Since ${c} is already the longest side (c), you must SUBTRACT: b² = ${c}² − ${a}², not add.`
            },
            {
              text: `${c * c - a * a} ft`,
              whyWrong: `You found b² = ${b * b}, then forgot the final step: taking the square root √${b * b}!`
            }
          ],
          (k) => `${b + k * 2} ft`
        );

        return {
          prompt: `A right triangle has one leg of length ${a} ft and a hypotenuse of length ${c} ft. What is the length of the missing leg x?`,
          visualHtml: svgRightTriangle({ aLabel: `${a} ft`, bLabel: `x`, cLabel: `${c} ft` }),
          ...choiceData,
          steps: [
            `Set up a² + b² = c² with c = ${c} as the hypotenuse: ${a}² + x² = ${c}².`,
            `${a * a} + x² = ${c * c} → x² = ${c * c} − ${a * a} = ${b * b}.`,
            `Take the square root: x = √${b * b} = ${b} ft.`
          ],
          rule: 'In a² + b² = c², c is ALWAYS the hypotenuse across from the 90° angle. To find a missing leg, subtract!'
        };
      }

      const choiceData = buildChoiceSet(
        { text: `${c} ft` },
        [
          {
            text: `${a + b} ft`,
            whyWrong: 'A triangle side cannot equal a + b! Square both legs first: a² + b² = c².'
          },
          {
            text: `${c * c} ft`,
            whyWrong: `You found c² = ${c * c}, then forgot to take the square root √${c * c}!`
          },
          {
            text: `${b - a} ft`,
            whyWrong: 'The hypotenuse is always the LONGEST side of a right triangle.'
          }
        ],
        (k) => `${c + k * 2} ft`
      );

      return {
        prompt: `What is the length of the hypotenuse c of the right triangle shown?`,
        visualHtml: svgRightTriangle({ aLabel: `${a} ft`, bLabel: `${b} ft`, cLabel: `c` }),
        ...choiceData,
        steps: [
          `Apply a² + b² = c²: ${a}² + ${b}² = c².`,
          `${a * a} + ${b * b} = ${c * c} = c².`,
          `Take the square root: c = √${c * c} = ${c} ft.`
        ],
        rule: 'Pythagorean Theorem: a² + b² = c². Always remember to take the square root at the end!'
      };
    }
  },

  {
    id: 'g_cylinder_volume',
    domain: 'G',
    skillName: 'Volume of Cylinders (πr²h)',
    difficulty: 4,
    calculatorAllowed: true,
    generate() {
      const r = randInt(3, 7);
      const h = randInt(5, 11);
      const piCoef = r * r * h;
      const ans = `${piCoef}π cm³`;
      const doubleTrap = `${2 * r * h}π cm³`;
      const diamTrap = `${4 * r * r * h}π cm³`;
      const addTrap = `${r * r + h}π cm³`;

      const choiceData = buildChoiceSet(
        { text: ans },
        [
          {
            text: doubleTrap,
            whyWrong: `You used 2πrh (lateral surface area) instead of πr²h (volume)!`
          },
          {
            text: diamTrap,
            whyWrong: 'You doubled the radius into diameter before squaring.'
          },
          {
            text: addTrap,
            whyWrong: 'Multiply r² by h, do not add h.'
          }
        ],
        (k) => `${piCoef + k * 10}π cm³`
      );

      return {
        prompt: `What is the exact volume of the cylinder shown in terms of π?`,
        visualHtml: svgCylinder({ rLabel: `r = ${r} cm`, hLabel: `h = ${h} cm` }),
        ...choiceData,
        steps: [
          `Cylinder Volume = Area of circular base × height = πr²h.`,
          `Substitute r = ${r} and h = ${h}: π(${r}²)(${h}) = π(${r * r})(${h}) = ${piCoef}π cm³.`
        ],
        rule: 'Cylinder Volume = πr²h. Keep π symbolic when answers are written "in terms of π"!'
      };
    }
  },

  // =========================================================
  // SP — STATISTICS & PROBABILITY
  // =========================================================
  {
    id: 'sp_compound_probability',
    domain: 'SP',
    skillName: 'Compound Probability (Independent Events)',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const colors = ['Red', 'Blue', 'Green', 'Yellow'];
      const nSec = pick([4, 5, 6]);
      const sections = [];
      for (let i = 0; i < nSec; i++) {
        sections.push(colors[i % 3]);
      }
      const targetColor = sections[0];
      const countTarget = sections.filter((c) => c === targetColor).length;
      const pSpin = simplifyFrac(countTarget, nSec);
      // Event 2: flip a fair coin (Heads = 1/2) OR roll die even (1/2) or > 4 (1/3)
      const secondIsDie = Math.random() < 0.5;
      const p2 = secondIsDie ? { num: 1, den: 3, desc: 'rolling a number greater than 4 on a standard 6-sided number cube' }
                             : { num: 1, den: 2, desc: 'flipping Heads on a fair coin' };

      const ans = simplifyFrac(pSpin.num * p2.num, pSpin.den * p2.den);
      const addTrap = simplifyFrac(pSpin.num * p2.den + p2.num * pSpin.den, pSpin.den * p2.den);
      const singleTrap = pSpin;

      const choiceData = buildChoiceSet(
        { text: formatFrac(ans.num, ans.den) },
        [
          {
            text: formatFrac(addTrap.num, addTrap.den),
            whyWrong: 'For two independent events BOTH happening ("AND"), MULTIPLY the probabilities — do not add them!'
          },
          {
            text: formatFrac(singleTrap.num, singleTrap.den),
            whyWrong: 'That is only the probability of the spinner landing on ' + targetColor + ' by itself.'
          },
          {
            text: formatFrac(p2.num, p2.den),
            whyWrong: 'That is only the probability of the second event by itself.'
          }
        ],
        (k) => formatFrac(ans.num + k, ans.den + 3)
      );

      return {
        prompt: `You spin the equal-section spinner shown and then also perform the second action: ${p2.desc}. What is the probability of landing on ${targetColor} AND getting that result?`,
        visualHtml: svgSpinner({ sections }),
        ...choiceData,
        steps: [
          `Find P(${targetColor}) = ${countTarget} out of ${nSec} = ${formatFrac(pSpin.num, pSpin.den)}.`,
          `Find P(second event) = ${p2.num}/${p2.den}.`,
          `Multiply independent probabilities: (${formatFrac(pSpin.num, pSpin.den)}) × (${p2.num}/${p2.den}) = ${formatFrac(ans.num, ans.den)}.`
        ],
        rule: 'Compound probability of independent events A AND B = P(A) × P(B).'
      };
    }
  },

  {
    id: 'sp_sample_inference',
    domain: 'SP',
    skillName: 'Random Sampling & Population Inference',
    difficulty: 2,
    calculatorAllowed: true,
    generate() {
      const sampleSize = pick([40, 50, 60, 80]);
      const favor = Math.round(sampleSize * pick([0.35, 0.45, 0.55, 0.65, 0.75]));
      const pop = pick([400, 500, 600, 800]);
      const ans = Math.round((favor / sampleSize) * pop);

      const choiceData = buildChoiceSet(
        { text: `${ans} students` },
        [
          {
            text: `${favor} students`,
            whyWrong: `${favor} is just the count from the small sample of ${sampleSize} — scale it up to all ${pop} students!`
          },
          {
            text: `${pop - ans} students`,
            whyWrong: 'You calculated the students who did NOT choose that option.'
          },
          {
            text: `${Math.round((sampleSize / favor) * pop)} students`,
            whyWrong: 'Your ratio was flipped upside down (sample ÷ favored instead of favored ÷ sample).'
          }
        ],
        (k) => `${ans + k * 25} students`
      );

      return {
        prompt: `A student council randomly surveys ${sampleSize} seventh graders out of ${pop} total students in the grade, and ${favor} say they want an outdoor movie night. Based on this representative sample, about how many of all ${pop} students want an outdoor movie night?`,
        ...choiceData,
        steps: [
          `Set up a proportion: ${favor} / ${sampleSize} = x / ${pop}.`,
          `Find sample proportion: ${favor} ÷ ${sampleSize} = ${roundTo(favor / sampleSize, 4)}.`,
          `Multiply by total population: ${roundTo(favor / sampleSize, 4)} × ${pop} = ${ans} students.`
        ],
        rule: 'Estimated Population Count = (Sample Count ÷ Sample Size) × Total Population.'
      };
    }
  },

  {
    id: 'sp_boxplot_compare',
    domain: 'SP',
    skillName: 'Compare Box Plots (Median & IQR)',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const minA = 10;
      const q1A = randInt(14, 18);
      const medA = randInt(q1A + 3, 24);
      const q3A = randInt(medA + 3, 30);
      const maxA = randInt(q3A + 2, 36);

      const iqrA = q3A - q1A;
      const rangeA = maxA - minA;

      const minB = 12;
      const q1B = randInt(15, 19);
      const medB = Math.max(q1B + 2, medA + randInt(3, 6));
      const q3B = Math.max(medB + 3, q1B + iqrA + randInt(4, 7));
      const maxB = q3B + randInt(3, 5);
      const iqrB = q3B - q1B;
      const plotMax = Math.max(44, maxA + 3, maxB + 3);

      const askMedDiff = Math.random() < 0.5;
      if (askMedDiff) {
        const diff = medB - medA;
        const choiceData = buildChoiceSet(
          { text: `${diff}` },
          [
            {
              text: `${iqrB - iqrA}`,
              whyWrong: 'You compared the Interquartile Ranges (box widths) instead of the MEDIANS (the vertical lines inside the boxes).'
            },
            {
              text: `${maxB - maxA}`,
              whyWrong: 'You compared the maximum whisker endpoints instead of the medians.'
            },
            {
              text: `${q3B - q3A}`,
              whyWrong: 'You compared the upper quartiles (Q3) instead of the medians.'
            }
          ],
          (k) => `${diff + k * 2}`
        );

        return {
          prompt: `The box plots compare daily quiz scores for Team A and Team B. How much greater is Team B's MEDIAN score than Team A's MEDIAN score?`,
          visualHtml: svgBoxPlot({
            min: 8,
            max: plotMax,
            plots: [
              { label: 'Team A', minVal: minA, q1: q1A, med: medA, q3: q3A, maxVal: maxA },
              { label: 'Team B', minVal: minB, q1: q1B, med: medB, q3: q3B, maxVal: maxB }
            ]
          }),
          ...choiceData,
          steps: [
            `Read the median line inside each box: Team A median = ${medA}, Team B median = ${medB}.`,
            `Subtract: ${medB} − ${medA} = ${diff}.`
          ],
          rule: 'In a box plot, the center line inside the box is the MEDIAN; the left/right edges of the box are Q1 and Q3 (IQR = Q3 − Q1).'
        };
      }

      const choiceData = buildChoiceSet(
        { text: `Team A's IQR is ${iqrA}, which shows less spread in the middle 50% than Team B's IQR of ${iqrB}.` },
        [
          {
            text: `Team A's IQR is ${rangeA}, which is larger than Team B's IQR.`,
            whyWrong: `${rangeA} is the full RANGE (Max − Min), not the IQR (Q3 − Q1)!`
          },
          {
            text: `Team B has a smaller IQR because its median line is further right.`,
            whyWrong: 'Median position shows center, not spread. Spread of the middle 50% is the width of the box (Q3 − Q1).'
          },
          {
            text: `Both teams have identical variability because both boxes have 4 quartiles.`,
            whyWrong: 'Every box plot divides data into quartiles, but wider boxes mean greater variability (larger IQR).'
          }
        ],
        (k) => `Team A's IQR is ${iqrA + k * 3}.`
      );

      return {
        prompt: `Compare the Interquartile Ranges (IQR) of Team A and Team B in the box plots below.`,
        visualHtml: svgBoxPlot({
          min: 8,
          max: plotMax,
          plots: [
            { label: 'Team A', minVal: minA, q1: q1A, med: medA, q3: q3A, maxVal: maxA },
            { label: 'Team B', minVal: minB, q1: q1B, med: medB, q3: q3B, maxVal: maxB }
          ]
        }),
        ...choiceData,
        steps: [
          `Team A IQR = Q3 − Q1 = ${q3A} − ${q1A} = ${iqrA}.`,
          `Team B IQR = Q3 − Q1 = ${q3B} − ${q1B} = ${iqrB}.`,
          `Since ${iqrA} < ${iqrB}, Team A has less spread (more consistent scores) in the middle 50%.`
        ],
        rule: 'IQR = Q3 − Q1 (the width of the rectangle). Smaller IQR = more consistent middle 50%.'
      };
    }
  },

  {
    id: 'sp_mad_variability',
    domain: 'SP',
    skillName: 'Mean & Mean Absolute Deviation (MAD)',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      // Pick 5 numbers whose mean is an integer
      const mean = randInt(10, 20);
      const offsets = pick([
        [-4, -2, 0, 2, 4],
        [-5, -1, 0, 1, 5],
        [-6, -2, 0, 4, 4],
        [-3, -3, 0, 3, 3]
      ]);
      const data = shuffle(offsets.map((o) => mean + o));
      const mad = roundTo(offsets.reduce((s, o) => s + Math.abs(o), 0) / 5, 2);
      const range = Math.max(...data) - Math.min(...data);

      const choiceData = buildChoiceSet(
        { text: `${mad}` },
        [
          {
            text: `${mean}`,
            whyWrong: `${mean} is the MEAN (center), not the Mean Absolute Deviation (average distance from the mean)!`
          },
          {
            text: `${range}`,
            whyWrong: `${range} is the RANGE (Max − Min), not the MAD.`
          },
          {
            text: `0`,
            whyWrong: 'Deviations without absolute value sum to 0, which is why MAD uses ABSOLUTE distances from the mean.'
          }
        ],
        (k) => `${roundTo(mad + k * 0.8, 2)}`
      );

      return {
        prompt: `Find the Mean Absolute Deviation (MAD) of the data set:\n${data.join(', ')}`,
        ...choiceData,
        steps: [
          `Step 1 — Find the mean: (${data.join(' + ')}) ÷ 5 = ${mean * 5} ÷ 5 = ${mean}.`,
          `Step 2 — Find absolute distance of each value from ${mean}: ${data.map((d) => `|${d} − ${mean}| = ${Math.abs(d - mean)}`).join(', ')}.`,
          `Step 3 — Average those distances: (${offsets.map((o) => Math.abs(o)).join(' + ')}) ÷ 5 = ${mad}.`
        ],
        rule: 'MAD = Average of |each data point − mean|. Never forget the absolute value bars!'
      };
    }
  },

  // =========================================================
  // F — FUNCTIONS (Grades 7.5 - 8)
  // =========================================================
  {
    id: 'f_identify_linear_rate',
    domain: 'F',
    skillName: 'Linear Function Rate of Change & Initial Value',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const m = randInt(3, 9);
      const b = randInt(12, 35);
      const xs = [1, 2, 3, 4];
      const ys = xs.map((x) => m * x + b);
      const eq = `y = ${m}x + ${b}`;

      const choiceData = buildChoiceSet(
        { text: eq },
        [
          {
            text: `y = ${b}x + ${m}`,
            whyWrong: 'You swapped the rate of change (slope) and the starting y-intercept (x = 0)!'
          },
          {
            text: `y = ${ys[0]}x`,
            whyWrong: `Because the relationship does not pass through (0, 0), it is linear (y = mx + b) rather than proportional (y = kx).`
          },
          {
            text: `y = ${m}x + ${ys[0]}`,
            whyWrong: `At x = 1, y is ${ys[0]}, so the starting value at x = 0 is ${ys[0]} − ${m} = ${b}, not ${ys[0]}!`
          }
        ],
        (k) => `y = ${m + k}x + ${b}`
      );

      return {
        prompt: `Which linear function models the data in the table below?`,
        visualHtml: svgTable(['x', 'y'], xs.map((x, i) => [String(x), String(ys[i])])),
        ...choiceData,
        steps: [
          `Find the rate of change m: every time x increases by 1, y increases by ${ys[1] - ys[0]} = ${m}.`,
          `Work backward to x = 0 to find b: ${ys[0]} − ${m} = ${b}.`,
          `Write y = mx + b: ${eq}.`
        ],
        rule: 'In y = mx + b, b is the value of y when x = 0 (NOT when x = 1!), and m = Δy / Δx.'
      };
    }
  },

  {
    id: 'f_compare_functions',
    domain: 'F',
    skillName: 'Compare Rates of Change Across Representations',
    difficulty: 4,
    calculatorAllowed: false,
    generate() {
      const mA = randInt(3, 6);
      const bA = randInt(2, 10);
      const mB = mA + randInt(1, 3);
      const bB = randInt(1, bA - 1);
      const xs = [0, 2, 4];
      const ysB = xs.map((x) => mB * x + bB);

      const choiceData = buildChoiceSet(
        { text: `Function B has the greater rate of change (${mB} vs ${mA}), while Function A has the greater y-intercept (${bA} vs ${bB}).` },
        [
          {
            text: `Function A has the greater rate of change because its y-intercept (${bA}) is higher.`,
            whyWrong: 'A higher starting y-intercept does NOT mean a faster rate of change (slope)!'
          },
          {
            text: `Function B has a rate of change of ${ysB[1] - ysB[0]}, because y jumps by ${ysB[1] - ysB[0]} in the table.`,
            whyWrong: `Watch the x-column! x jumped by 2 (from 0 to 2), so divide Δy ÷ Δx = ${ysB[1] - ysB[0]} ÷ 2 = ${mB}!`
          },
          {
            text: `Both functions have the same y-intercept.`,
            whyWrong: `Function A's y-intercept is ${bA}, while Function B's value at x = 0 is ${bB}.`
          }
        ],
        (k) => `Function A has rate ${mA + k} and Function B has rate ${mB}.`
      );

      return {
        prompt: `Function A is defined by y = ${mA}x + ${bA}. Function B is shown in the table. Which statement accurately compares Function A and Function B?`,
        visualHtml: svgTable(['x', 'Function B (y)'], xs.map((x, i) => [String(x), String(ysB[i])])),
        ...choiceData,
        steps: [
          `Function A: slope m = ${mA}, y-intercept b = ${bA}.`,
          `Function B: slope m = (${ysB[1]} − ${ysB[0]}) ÷ (2 − 0) = ${mB}, y-intercept b = ${bB} (at x = 0).`,
          `Compare: ${mB} > ${mA} (B has faster rate) and ${bA} > ${bB} (A has higher y-intercept).`
        ],
        rule: 'Always compute Δy ÷ Δx when comparing tables — watch out when x skips by 2 or more!'
      };
    }
  },

  {
    id: 'f_linear_vs_nonlinear',
    domain: 'F',
    skillName: 'Linear vs Nonlinear Functions & Function Definition',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const m = randInt(2, 5);
      const b = randInt(1, 7);
      const linearEq = `y = ${m}x + ${b}`;
      const nonlin1 = `y = x² + ${b}`;
      const nonlin2 = `y = ${m}/x`;
      const nonlin3 = `y = ${m}x³ − 1`;

      const askNonlinear = Math.random() < 0.5;
      const choiceData = askNonlinear
        ? buildChoiceSet(
            { text: nonlin1 },
            [
              { text: linearEq, whyWrong: 'y = mx + b has x to the 1st power, so its graph is a straight line.' },
              { text: `y = −${m}x`, whyWrong: 'Proportional equations y = kx are linear functions through (0, 0).' },
              { text: `y = ${b}`, whyWrong: 'A constant function y = c graphs as a straight horizontal line, so it IS linear.' }
            ]
          )
        : buildChoiceSet(
            { text: linearEq },
            [
              { text: nonlin1, whyWrong: 'The x² term curves into a parabola, so it is nonlinear.' },
              { text: nonlin2, whyWrong: 'Dividing by x creates a curved hyperbola, so it is nonlinear.' },
              { text: nonlin3, whyWrong: 'An x³ exponent creates a curved cubic graph, not a straight line.' }
            ]
          );

      return {
        prompt: askNonlinear
          ? `Which equation represents a NONLINEAR function?`
          : `Which equation represents a LINEAR function?`,
        ...choiceData,
        steps: [
          `A linear function can be written in the form y = mx + b (where x has exponent 1 and is NOT in a denominator).`,
          askNonlinear
            ? `${nonlin1} has x², making its graph curve instead of forming a straight line.`
            : `${linearEq} fits y = mx + b with constant slope ${m} and y-intercept ${b}.`
        ],
        rule: 'Linear functions fit y = mx + b (x¹, never x², x³, or 1/x). Their rate of change is constant!'
      };
    }
  },

  // Additional Grade 6/7/8 breadth templates so 30-item tests stay super varied!
  {
    id: 'ns_gcf_lcm_word',
    domain: 'NS',
    skillName: 'GCF & LCM Problem Solving',
    difficulty: 1,
    calculatorAllowed: false,
    generate() {
      const pairs = [[12, 18], [16, 24], [15, 20], [18, 24], [12, 15], [14, 21]];
      const [a, b] = pick(pairs);
      const askLcm = Math.random() < 0.5;
      const g = gcd(a, b);
      const l = lcm(a, b);

      if (askLcm) {
        const choiceData = buildChoiceSet(
          { text: `${l} days` },
          [
            {
              text: `${g} days`,
              whyWrong: `${g} is the GCF (Greatest Common Factor), not the LCM (first future day both happen together)!`
            },
            {
              text: `${a * b} days`,
              whyWrong: `Multiplying ${a} × ${b} = ${a * b} gives a common multiple, but NOT the LEAST common multiple (${l}).`
            },
            {
              text: `${a + b} days`,
              whyWrong: 'Adding the intervals does not line up repeating schedules.'
            }
          ],
          (k) => `${l + k * 6} days`
        );

        return {
          prompt: `A school garden club waters the tomatoes every ${a} days and adds plant food every ${b} days. If they do both today, in how many days will they next do both on the same day?`,
          ...choiceData,
          steps: [
            `Repeating future events lining up asks for the Least Common Multiple (LCM) of ${a} and ${b}.`,
            `List multiples of ${Math.max(a, b)} until ${Math.min(a, b)} divides evenly → LCM(${a}, ${b}) = ${l} days.`
          ],
          rule: 'Events repeating on different cycles → LCM. Splitting items evenly into largest identical groups → GCF.'
        };
      }

      const choiceData = buildChoiceSet(
        { text: `${g} gift bags` },
        [
          {
            text: `${l} gift bags`,
            whyWrong: `${l} is the LCM! You cannot make more bags than the ${a} pencils you actually have.`
          },
          {
            text: `${Math.abs(a - b)} gift bags`,
            whyWrong: 'Make sure the number divides evenly into BOTH ' + a + ' and ' + b + '.'
          },
          {
            text: `${Math.min(a, b)} gift bags`,
            whyWrong: `${Math.min(a, b)} does not divide evenly into ${Math.max(a, b)}.`
          }
        ],
        (k) => `${g + k} gift bags`
      );

      return {
        prompt: `A teacher has ${a} markers and ${b} stickers to divide evenly into identical gift bags with nothing left over. What is the GREATEST number of identical gift bags that can be made?`,
        ...choiceData,
        steps: [
          `Splitting two quantities into the greatest number of identical groups asks for the Greatest Common Factor (GCF).`,
          `Factors of ${a} and ${b} share a greatest factor of GCF(${a}, ${b}) = ${g} gift bags.`
        ],
        rule: 'Greatest number of equal groups with zero leftovers → GCF.'
      };
    }
  },

  {
    id: 'rp_simple_interest',
    domain: 'RP',
    skillName: 'Simple Interest (I = Prt)',
    difficulty: 3,
    calculatorAllowed: true,
    generate() {
      const p = pick([500, 800, 1000, 1200, 1500]);
      const rPct = pick([3, 4, 5, 6]);
      const t = pick([2, 3, 4]);
      const interest = p * (rPct / 100) * t;
      const askTotal = Math.random() < 0.5;
      const ans = askTotal ? p + interest : interest;
      const pctTrap = p * rPct * t;

      const choiceData = buildChoiceSet(
        { text: formatMoney(ans) },
        [
          {
            text: formatMoney(askTotal ? interest : p + interest),
            whyWrong: askTotal
              ? `You found the interest (${formatMoney(interest)}), but the question asked for the TOTAL account balance (Principal + Interest)!`
              : `The question asked only for the INTEREST earned, not the total balance with the $${p} deposit.`
          },
          {
            text: formatMoney(pctTrap),
            whyWrong: `You multiplied by ${rPct} instead of the decimal ${rPct / 100}! Always convert ${rPct}% → ${rPct / 100}.`
          },
          {
            text: formatMoney(p * (rPct / 100)),
            whyWrong: `You found interest for 1 year only and forgot to multiply by ${t} years.`
          }
        ],
        (k) => formatMoney(ans + k * 45)
      );

      return {
        prompt: `You deposit ${formatMoney(p)} into a savings account that earns ${rPct}% simple interest per year. ${askTotal ? `What will the TOTAL balance be after ${t} years?` : `How much INTEREST will the account earn in ${t} years?`}`,
        ...choiceData,
        steps: [
          `Convert ${rPct}% to a decimal: r = ${rPct / 100}.`,
          `Use I = P · r · t: I = ${p} × ${rPct / 100} × ${t} = ${formatMoney(interest)}.`,
          askTotal ? `Add to principal: ${formatMoney(p)} + ${formatMoney(interest)} = ${formatMoney(ans)}.` : `Interest earned is ${formatMoney(interest)}.`
        ],
        rule: 'Simple Interest: I = P · r · t (rate as decimal!). Total balance = Principal + Interest.'
      };
    }
  },

  {
    id: 'ee_factor_expression',
    domain: 'EE',
    skillName: 'Factor Linear Expressions using GCF',
    difficulty: 2,
    calculatorAllowed: false,
    generate() {
      const g = pick([3, 4, 5, 6]);
      const coprimePairs = [[2, 1], [2, 3], [2, 5], [3, 2], [3, 4], [3, 5], [4, 3], [4, 5], [5, 2], [5, 3]];
      const [a, b] = pick(coprimePairs);
      const c1 = g * a;
      const c2 = g * b;
      const sign = Math.random() < 0.5 ? '−' : '+';

      const ans = `${g}(${a}x ${sign} ${b})`;
      const forgotSecond = `${g}(${a}x ${sign} ${c2})`;
      const partialGcf = `${g - 1}(${a}x ${sign} ${b})`;
      const wrongSign = `${g}(${a}x ${sign === '−' ? '+' : '−'} ${b})`;

      const choiceData = buildChoiceSet(
        { text: ans },
        [
          {
            text: forgotSecond,
            whyWrong: `You divided ${c1}x by ${g} to get ${a}x, but forgot to also divide ${c2} by ${g}!`
          },
          {
            text: wrongSign,
            whyWrong: 'You flipped the sign inside the parentheses.'
          },
          {
            text: partialGcf,
            whyWrong: `Multiply back out to check: ${g - 1}(${a}x) ≠ ${c1}x!`
          }
        ],
        (k) => `${g}(${a + k}x ${sign} ${b})`
      );

      return {
        prompt: `Factor the expression completely using the Greatest Common Factor:\n${c1}x ${sign} ${c2}`,
        ...choiceData,
        steps: [
          `Find GCF(${c1}, ${c2}) = ${g}.`,
          `Divide BOTH terms by ${g}: ${c1}x ÷ ${g} = ${a}x, and ${c2} ÷ ${g} = ${b}.`,
          `Factored form: ${ans}.`
        ],
        rule: 'When factoring out a GCF, divide EVERY term by the GCF — then mentally distribute back to verify!'
      };
    }
  },

  {
    id: 'g_scale_triangles_transversal',
    domain: 'G',
    skillName: 'Parallel Lines & Triangle Angle Sum',
    difficulty: 3,
    calculatorAllowed: false,
    generate() {
      const a1 = randInt(42, 74);
      const a2 = randInt(35, 68);
      const a3 = 180 - a1 - a2;
      const extAngle = a1 + a2;
      const askExterior = Math.random() < 0.5;

      if (askExterior) {
        const choiceData = buildChoiceSet(
          { text: `${extAngle}°` },
          [
            {
              text: `${a3}°`,
              whyWrong: `${a3}° is the missing INTERIOR angle inside the triangle — the exterior angle forms a straight line (180°) with ${a3}°!`
            },
            {
              text: `${180 - a1}°`,
              whyWrong: 'Exterior angle equals the sum of the two remote interior angles (' + a1 + '° + ' + a2 + '°).'
            },
            {
              text: `${90 - a3}°`,
              whyWrong: 'A straight line sums to 180°, not 90°.'
            }
          ],
          (k) => `${extAngle + k * 5}°`
        );

        return {
          prompt: `Two interior angles of a triangle measure ${a1}° and ${a2}°. What is the measure of the exterior angle adjacent to the third interior angle?`,
          ...choiceData,
          steps: [
            `Method 1 (Exterior Angle Theorem): Exterior angle = sum of the two remote interior angles = ${a1}° + ${a2}° = ${extAngle}°.`,
            `Method 2: Third interior angle = 180° − (${a1}° + ${a2}°) = ${a3}°, then 180° − ${a3}° = ${extAngle}°.`
          ],
          rule: 'Triangle interior angles sum to 180°. An exterior angle equals the sum of the two remote interior angles!'
        };
      }

      const choiceData = buildChoiceSet(
        { text: `${a3}°` },
        [
          {
            text: `${extAngle}°`,
            whyWrong: `You added ${a1}° + ${a2}° = ${extAngle}°, then forgot to subtract from 180°!`
          },
          {
            text: `${360 - a1 - a2}°`,
            whyWrong: 'Angles inside a triangle sum to 180°, not 360° (360° is for quadrilaterals).'
          },
          {
            text: `${Math.abs(90 - a1)}°`,
            whyWrong: 'Triangle interior angles sum to 180°, not 90°.'
          }
        ],
        (k) => `${a3 + k * 4}°`
      );

      return {
        prompt: `In a triangle, two angles measure ${a1}° and ${a2}°. What is the measure of the third angle?`,
        ...choiceData,
        steps: [
          `Interior angles of any triangle add up to 180°.`,
          `Add the known angles: ${a1}° + ${a2}° = ${a1 + a2}°.`,
          `Subtract from 180°: 180° − ${a1 + a2}° = ${a3}°.`
        ],
        rule: 'The three interior angles of ANY triangle always sum to 180°.'
      };
    }
  },

  {
    id: 'g_transformations',
    domain: 'G',
    skillName: 'Coordinate Transformations (Reflections & Rotations)',
    difficulty: 4,
    calculatorAllowed: false,
    generate() {
      const x = randNonZero(-5, 5);
      const y = randNonZero(-5, 5);
      const op = pick(['reflectX', 'reflectY', 'rotate180', 'rotate90CW']);
      let nx, ny, desc, ruleStr;

      if (op === 'reflectX') {
        nx = x; ny = -y;
        desc = 'reflected across the x-axis';
        ruleStr = '(x, y) → (x, −y)';
      } else if (op === 'reflectY') {
        nx = -x; ny = y;
        desc = 'reflected across the y-axis';
        ruleStr = '(x, y) → (−x, y)';
      } else if (op === 'rotate180') {
        nx = -x; ny = -y;
        desc = 'rotated 180° about the origin';
        ruleStr = '(x, y) → (−x, −y)';
      } else {
        nx = y; ny = -x;
        desc = 'rotated 90° clockwise about the origin';
        ruleStr = '(x, y) → (y, −x)';
      }

      const choiceData = buildChoiceSet(
        { text: `(${nx}, ${ny})` },
        [
          {
            text: `(${-nx}, ${-ny})`,
            whyWrong: `Sign error! For ${desc}, use the coordinate rule ${ruleStr}.`
          },
          {
            text: `(${y}, ${x})`,
            whyWrong: 'Swapping (x, y) → (y, x) is reflection across y = x, not ' + desc + '.'
          },
          {
            text: `(${-y}, ${x})`,
            whyWrong: 'Check the direction of rotation or axis of reflection carefully.'
          }
        ],
        (k) => `(${nx + k}, ${ny})`
      );

      return {
        prompt: `Point P is at (${x}, ${y}) on a coordinate plane. If Point P is ${desc}, what are the coordinates of P′?`,
        visualHtml: svgCoordinatePlane({
          min: -6,
          max: 6,
          points: [{ x, y, label: `P(${x}, ${y})` }]
        }),
        ...choiceData,
        steps: [
          `Apply the coordinate transformation rule for "${desc}": ${ruleStr}.`,
          `Start with (${x}, ${y}) → (${nx}, ${ny}).`
        ],
        rule: 'Reflect x-axis: (x, −y) | Reflect y-axis: (−x, y) | Rotate 180°: (−x, −y) | Rotate 90° CW: (y, −x).'
      };
    }
  },

  {
    id: 'ns_fraction_division_word',
    domain: 'NS',
    skillName: 'Divide Fractions & Mixed Numbers',
    difficulty: 1,
    calculatorAllowed: false,
    generate() {
      const total = pick([3, 4, 5, 6]);
      const num = pick([2, 3]);
      const den = pick([4, 5, 8]);
      // How many servings of size (num/den) fit in total? (avoid num == den)
      const servingFrac = simplifyFrac(num === den ? num - 1 : num, den);
      const exact = (total * servingFrac.den) / servingFrac.num;
      const wholeAns = Math.floor(exact);
      const multTrap = Math.floor((total * servingFrac.num) / servingFrac.den);

      const choiceData = buildChoiceSet(
        { text: `${wholeAns} full servings` },
        [
          {
            text: `${multTrap} full servings`,
            whyWrong: `You multiplied ${total} × ${servingFrac.num}/${servingFrac.den} instead of dividing ${total} ÷ ${servingFrac.num}/${servingFrac.den}!`
          },
          {
            text: `${wholeAns + 3} full servings`,
            whyWrong: 'Recheck your Keep-Change-Flip multiplication and round DOWN to whole full servings.'
          },
          {
            text: `${total * servingFrac.den} full servings`,
            whyWrong: `You multiplied by the denominator ${servingFrac.den} but forgot to divide by the numerator ${servingFrac.num}.`
          }
        ],
        (k) => `${wholeAns + k * 2} full servings`
      );

      return {
        prompt: `A baker has ${total} cups of rolled oats. Each batch of granola bars requires ${servingFrac.num}/${servingFrac.den} cup of oats. How many FULL batches can the baker make?`,
        ...choiceData,
        steps: [
          `Divide total oats by batch size: ${total} ÷ (${servingFrac.num}/${servingFrac.den}).`,
          `Keep-Change-Flip: ${total} × (${servingFrac.den}/${servingFrac.num}) = ${total * servingFrac.den}/${servingFrac.num} = ${roundTo(exact, 2)}.`,
          `Round down to complete full batches: ${wholeAns} full servings.`
        ],
        rule: 'When asking "how many full batches fit?", divide Total ÷ Batch Size and round down to a whole number.'
      };
    }
  }
];

/**
 * Generates a single procedural math question matching targetDifficulty (1..4)
 * and optionally restricted to allowedDomains or specific skillIds.
 */
export function generateMathQuestion({
  targetDifficulty = 2,
  allowedDomains = null,
  excludeTemplateIds = [],
  forceTemplateId = null
} = {}) {
  let pool = MATH_TEMPLATES;
  if (forceTemplateId) {
    const found = pool.find((t) => t.id === forceTemplateId);
    if (found) pool = [found];
  } else {
    if (allowedDomains && allowedDomains.length > 0) {
      const domainFiltered = pool.filter((t) => allowedDomains.includes(t.domain));
      if (domainFiltered.length > 0) pool = domainFiltered;
    }

    // Prefer unused templates first, then closest difficulty
    const fresh = pool.filter((t) => !excludeTemplateIds.includes(t.id));
    if (fresh.length > 0) pool = fresh;

    // Sort by closeness to targetDifficulty and sample from best band
    const scored = pool.map((t) => ({
      t,
      dist: Math.abs(t.difficulty - targetDifficulty) + Math.random() * 0.65
    }));
    scored.sort((a, b) => a.dist - b.dist);
    pool = scored.slice(0, Math.max(2, Math.min(4, scored.length))).map((s) => s.t);
  }

  const chosen = pick(pool);
  const built = chosen.generate();

  return {
    id: `m_${chosen.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    subject: 'math',
    templateId: chosen.id,
    domain: chosen.domain,
    skillName: chosen.skillName,
    difficulty: chosen.difficulty,
    calculatorAllowed: chosen.calculatorAllowed,
    passage: null,
    ...built
  };
}
