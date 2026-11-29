import { generateMathQuestion } from '../generators/mathGenerator.js';
import { generateElaQuestion } from '../generators/elaGenerator.js';
import {
  getInitialTheta,
  thetaToTargetDifficulty,
  updateTheta,
  chooseNextDomain,
  buildScoreReport
} from './adaptive.js';

/**
 * Manages an interactive adaptive or targeted practice session.
 */
export class TestSession {
  constructor({
    subject = 'math',
    grade = 7,
    season = 'winter',
    mode = 'cat', // 'cat' (30q adaptive) | 'sprint' (12q adaptive) | 'domain' | 'fixit'
    totalItems = 30,
    allowedDomains = null,
    focusSkills = [], // Array<{ templateId, domain, skillName }>
    coachMode = false // If true, allows instant step feedback after each answer
  }) {
    this.id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    this.subject = subject;
    this.grade = grade;
    this.season = season;
    this.mode = mode;
    this.totalItems = totalItems;
    this.allowedDomains = allowedDomains;
    this.focusSkills = focusSkills;
    this.coachMode = coachMode;

    this.theta = getInitialTheta(subject, grade, season);
    this.thetaHistory = [this.theta];
    this.responses = [];
    this.askedDomainCounts = {};
    this.usedTemplates = [];
    this.usedPassageIds = [];
    this.startedAt = Date.now();
    this.finishedAt = null;
    this.currentItemStartedAt = Date.now();
    this.currentQuestion = null;

    this.nextQuestion();
  }

  get currentIndex() {
    return this.responses.length;
  }

  get isComplete() {
    return this.responses.length >= this.totalItems;
  }

  nextQuestion() {
    if (this.isComplete) {
      this.currentQuestion = null;
      return null;
    }

    const targetDiff = thetaToTargetDifficulty(this.theta);
    let forceTemplateId = null;
    let domain = null;

    if (this.mode === 'fixit' && this.focusSkills.length > 0) {
      const skill = this.focusSkills[this.responses.length % this.focusSkills.length];
      forceTemplateId = skill.templateId;
      domain = skill.domain;
    } else {
      domain = chooseNextDomain(
        this.subject,
        this.grade,
        this.askedDomainCounts,
        this.allowedDomains
      );
    }

    const generator = this.subject === 'math' ? generateMathQuestion : generateElaQuestion;
    const q = generator({
      targetDifficulty: targetDiff,
      allowedDomains: domain ? [domain] : this.allowedDomains,
      excludeTemplateIds: this.usedTemplates,
      usedPassageIds: this.usedPassageIds,
      forceTemplateId
    });

    this.askedDomainCounts[q.domain] = (this.askedDomainCounts[q.domain] || 0) + 1;
    this.usedTemplates.push(q.templateId);
    if (q.passageId) this.usedPassageIds.push(q.passageId);

    this.currentQuestion = q;
    this.currentItemStartedAt = Date.now();
    return q;
  }

  submitAnswer(selectedIndex) {
    if (!this.currentQuestion) return null;
    const q = this.currentQuestion;
    const isCorrect = selectedIndex === q.answerIndex;
    const timeMs = Math.max(500, Date.now() - this.currentItemStartedAt);

    const prevTheta = this.theta;
    this.theta = updateTheta(this.theta, q.difficulty, isCorrect, this.responses.length);
    this.thetaHistory.push(this.theta);

    const record = {
      index: this.responses.length,
      question: q,
      selectedIndex,
      isCorrect,
      timeMs,
      thetaBefore: prevTheta,
      thetaAfter: this.theta
    };
    this.responses.push(record);

    if (this.isComplete) {
      this.finishedAt = Date.now();
      this.currentQuestion = null;
    }

    return record;
  }

  buildFinalReport() {
    if (!this.finishedAt) this.finishedAt = Date.now();
    const report = buildScoreReport({
      subject: this.subject,
      grade: this.grade,
      season: this.season,
      theta: this.theta,
      responses: this.responses
    });

    return {
      ...report,
      sessionId: this.id,
      mode: this.mode,
      coachMode: this.coachMode,
      durationSec: Math.round((this.finishedAt - this.startedAt) / 1000),
      completedAt: new Date(this.finishedAt).toISOString(),
      thetaHistory: [...this.thetaHistory],
      responses: this.responses
    };
  }
}
