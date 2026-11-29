import test from 'node:test';
import assert from 'node:assert/strict';

import { MATH_TEMPLATES, generateMathQuestion } from '../src/generators/mathGenerator.js';
import { ELA_TEMPLATES, generateElaQuestion } from '../src/generators/elaGenerator.js';
import { PASSAGE_BLUEPRINTS } from '../src/generators/elaPassages.js';
import { BENCHMARKS, DOMAINS, estimatePercentile } from '../src/data/benchmarks.js';
import { getInitialTheta, updateTheta, thetaToScaleScore } from '../src/engine/adaptive.js';
import { TestSession } from '../src/engine/session.js';
import {
  createAccount,
  verifyAndSwitchAccount,
  recordTestCompletion,
  markSkillFixed,
  exportAccountJson,
  importAccountJson
} from '../src/engine/accounts.js';

function assertValidQuestion(q, label) {
  assert.ok(q.prompt && q.prompt.length > 5, `${label}: prompt missing`);
  assert.ok(!q.prompt.includes('NaN') && !q.prompt.includes('undefined'), `${label}: malformed prompt ${q.prompt}`);
  assert.equal(q.choices.length, 4, `${label}: expected 4 choices`);

  const unique = new Set(q.choices.map((c) => c.trim()));
  assert.equal(unique.size, 4, `${label}: duplicate choices found: ${JSON.stringify(q.choices)}`);

  for (const c of q.choices) {
    assert.ok(c.length > 0 && !c.includes('NaN') && !c.includes('undefined'), `${label}: malformed choice ${c}`);
  }

  assert.ok(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 4, `${label}: invalid answerIndex`);
  assert.equal(q.distractorReasons.length, 4, `${label}: distractorReasons length mismatch`);
  assert.equal(q.distractorReasons[q.answerIndex], null, `${label}: correct choice should have null distractorReason`);
  assert.ok(Array.isArray(q.steps) && q.steps.length >= 1, `${label}: missing steps`);
  assert.ok(q.rule && q.rule.length > 5, `${label}: missing rule`);
  if (q.visualHtml) {
    assert.ok(!q.visualHtml.includes('NaN') && !q.visualHtml.includes('undefined'), `${label}: malformed SVG/table HTML`);
  }
}

test('Every procedural Math template generates valid randomized items without duplicates or NaN', () => {
  for (const tpl of MATH_TEMPLATES) {
    assert.ok(DOMAINS.math[tpl.domain], `Invalid math domain ${tpl.domain}`);
    for (let i = 0; i < 40; i++) {
      const q = generateMathQuestion({ forceTemplateId: tpl.id });
      assertValidQuestion(q, `Math[${tpl.id}]#${i}`);
    }
  }
});

test('Every procedural ELA template and passage blueprint generates valid items', () => {
  for (const tpl of ELA_TEMPLATES) {
    assert.ok(DOMAINS.ela[tpl.domain], `Invalid ELA domain ${tpl.domain}`);
    for (let i = 0; i < 40; i++) {
      const q = generateElaQuestion({ forceTemplateId: tpl.id });
      assertValidQuestion(q, `ELA[${tpl.id}]#${i}`);
      if (tpl.domain === 'COMP') {
        assert.ok(q.passage && q.passage.title && q.passage.paragraphs.length >= 2, 'COMP missing passage');
      }
    }
  }

  for (const bp of PASSAGE_BLUEPRINTS) {
    for (let i = 0; i < 12; i++) {
      const built = bp.build();
      assert.ok(built.title && built.paragraphs.length >= 2);
      assert.equal(new Set(built.choices).size, 4, `Passage ${bp.id} duplicate choices`);
    }
  }
});

test('Adaptive scoring & percentiles accurately differentiate high vs struggling 7th grade runs', () => {
  for (const subject of ['ela', 'math']) {
    for (const grade of [6, 7, 8]) {
      for (const season of ['fall', 'winter', 'spring']) {
        const b = BENCHMARKS[subject][grade][season];
        assert.ok(b.p15 < b.p40 && b.p40 < b.p50 && b.p50 < b.p71 && b.p71 < b.p90);
        const pct40 = estimatePercentile(subject, grade, season, b.p40);
        assert.equal(pct40, 40);
      }
    }
  }

  // Simulate 30-question high-scoring Math run vs low-scoring Math run
  const highSess = new TestSession({ subject: 'math', grade: 7, season: 'winter', mode: 'cat', totalItems: 30 });
  while (!highSess.isComplete) {
    const q = highSess.currentQuestion;
    highSess.submitAnswer(q.answerIndex);
    if (!highSess.isComplete) highSess.nextQuestion();
  }
  const highReport = highSess.buildFinalReport();
  assert.ok(highReport.percentile >= 90, `Expected 90th+ percentile on perfect run, got ${highReport.percentile}`);
  assert.equal(highReport.accuracy, 100);

  const lowSess = new TestSession({ subject: 'ela', grade: 7, season: 'winter', mode: 'cat', totalItems: 30 });
  while (!lowSess.isComplete) {
    const q = lowSess.currentQuestion;
    const wrongIdx = (q.answerIndex + 1) % 4;
    lowSess.submitAnswer(wrongIdx);
    if (!lowSess.isComplete) lowSess.nextQuestion();
  }
  const lowReport = lowSess.buildFinalReport();
  assert.ok(lowReport.percentile < 20, `Expected <20th percentile on all-wrong run, got ${lowReport.percentile}`);
  assert.equal(lowReport.accuracy, 0);

  // Check theta monotonicity
  const startTheta = getInitialTheta('math', 7, 'winter');
  const upTheta = updateTheta(startTheta, 2, true, 0);
  const downTheta = updateTheta(startTheta, 2, false, 0);
  assert.ok(thetaToScaleScore('math', 7, 'winter', upTheta) > thetaToScaleScore('math', 7, 'winter', downTheta));
});

test('Local student accounts, PIN verification, Fix-It queue, and JSON backup round-trip work cleanly', async () => {
  const mem = {};
  globalThis.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; }
  };

  const acc = await createAccount({ displayName: 'Jordan', grade: 7, season: 'winter', goal: 'honors', pin: '1234' });
  assert.equal(acc.grade, 7);
  assert.ok(acc.pinHash);

  const badLogin = await verifyAndSwitchAccount(acc.id, '0000');
  assert.equal(badLogin.ok, false);
  const goodLogin = await verifyAndSwitchAccount(acc.id, '1234');
  assert.equal(goodLogin.ok, true);

  // Run a short 6-question session with 2 deliberate misses
  const sess = new TestSession({ subject: 'math', grade: 7, season: 'winter', mode: 'sprint', totalItems: 6 });
  let misses = 0;
  while (!sess.isComplete) {
    const q = sess.currentQuestion;
    if (misses < 2) {
      sess.submitAnswer((q.answerIndex + 1) % 4);
      misses++;
    } else {
      sess.submitAnswer(q.answerIndex);
    }
    if (!sess.isComplete) sess.nextQuestion();
  }

  const report = sess.buildFinalReport();
  const updated = recordTestCompletion(acc, report);
  assert.equal(updated.history.length, 1);
  assert.ok(updated.fixQueue.length >= 1, 'Missed skills should be added to Fix-It queue');

  const targetSkill = updated.fixQueue[0];
  markSkillFixed(updated, targetSkill.subject, targetSkill.templateId);
  const afterTwo = markSkillFixed(updated, targetSkill.subject, targetSkill.templateId);
  assert.ok(!afterTwo.fixQueue.some((x) => x.templateId === targetSkill.templateId), 'Skill should clear after 2 fixes');

  const json = exportAccountJson(afterTwo);
  delete mem['fb_prep_accounts_v1'];
  const restored = importAccountJson(json);
  assert.equal(restored.displayName, 'Jordan');
  assert.equal(restored.history.length, 1);
});
