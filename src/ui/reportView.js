import { DOMAINS, SEASON_LABELS, SUBJECTS } from '../data/benchmarks.js';
import { generateMathQuestion } from '../generators/mathGenerator.js';
import { generateElaQuestion } from '../generators/elaGenerator.js';
import { markSkillFixed } from '../engine/accounts.js';
import { esc, formatRichText, formatDuration, showToast, toggleTheme } from './components.js';

function buildBenchmarkGaugeSvg(report) {
  const b = report.benchmarks;
  const minVal = report.subject === 'ela' ? 465 : 195;
  const maxVal = report.subject === 'ela' ? 580 : 258;
  const w = 520;
  const h = 84;
  const pad = 24;
  const barY = 34;
  const toX = (v) => {
    const clamped = Math.max(minVal, Math.min(maxVal, v));
    return pad + ((clamped - minVal) / (maxVal - minVal)) * (w - 2 * pad);
  };

  const x15 = toX(b.p15);
  const x40 = toX(b.p40);
  const x71 = toX(b.p71);
  const x90 = toX(b.p90);
  const xUser = toX(report.scaleScore);

  return `
    <svg viewBox="0 0 ${w} ${h}" class="gauge-svg" role="img" aria-label="Benchmark gauge">
      <rect x="${pad}" y="${barY}" width="${x15 - pad}" height="14" rx="4" fill="#fecaca" />
      <rect x="${x15}" y="${barY}" width="${x40 - x15}" height="14" fill="#fde68a" />
      <rect x="${x40}" y="${barY}" width="${x71 - x40}" height="14" fill="#bfdbfe" />
      <rect x="${x71}" y="${barY}" width="${x90 - x71}" height="14" fill="#a7f3d0" />
      <rect x="${x90}" y="${barY}" width="${w - pad - x90}" height="14" rx="4" fill="#6ee7b7" />

      ${[
        [x15, b.p15, '15th'],
        [x40, b.p40, '40th (Goal)'],
        [x71, b.p71, '71st'],
        [x90, b.p90, '90th (Honors)']
      ].map(([x, val, lbl]) => `
        <line x1="${x}" y1="${barY - 4}" x2="${x}" y2="${barY + 18}" class="svg-axis" stroke-width="1.5" />
        <text x="${x}" y="${barY + 32}" text-anchor="middle" class="svg-label" font-size="9.5" font-weight="700">${val}</text>
        <text x="${x}" y="${barY + 44}" text-anchor="middle" class="svg-label" font-size="8.5">${lbl}</text>
      `).join('')}

      <polygon points="${xUser},${barY - 2} ${xUser - 7},${barY - 14} ${xUser + 7},${barY - 14}" class="svg-accent-fill" />
      <text x="${xUser}" y="${barY - 18}" text-anchor="middle" class="svg-accent-text" font-size="11" font-weight="800">YOU (${report.scaleScore})</text>
    </svg>
  `;
}

function buildTrajectorySvg(thetaHistory) {
  if (!thetaHistory || thetaHistory.length < 2) return '';
  const w = 360;
  const h = 110;
  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const minT = -1.6;
  const maxT = 2.1;

  const toX = (i) => padL + (i / (thetaHistory.length - 1)) * (w - padL - padR);
  const toY = (t) => h - padB - ((t - minT) / (maxT - minT)) * (h - padT - padB);

  const pts = thetaHistory.map((t, i) => `${toX(i)},${toY(t)}`).join(' ');
  const yZero = toY(0.2);

  return `
    <svg viewBox="0 0 ${w} ${h}" class="trajectory-svg" role="img" aria-label="Adaptive difficulty trajectory">
      <line x1="${padL}" y1="${yZero}" x2="${w - padR}" y2="${yZero}" class="svg-grid" stroke-dasharray="3,3" stroke-width="1.2" />
      <text x="${padL - 4}" y="${padT + 4}" text-anchor="end" class="svg-label" font-size="9">Hard</text>
      <text x="${padL - 4}" y="${h - padB}" text-anchor="end" class="svg-label" font-size="9">Base</text>
      <polyline fill="none" class="svg-accent" stroke-width="2.2" points="${pts}" />
      ${thetaHistory.map((t, i) => i > 0 ? `<circle cx="${toX(i)}" cy="${toY(t)}" r="2.6" class="svg-accent-fill" />` : '').join('')}
      <text x="${(padL + w - padR) / 2}" y="${h - 4}" text-anchor="middle" class="svg-label" font-size="9">Questions 1 → ${thetaHistory.length - 1}</text>
    </svg>
  `;
}

export function renderReportView(root, {
  report,
  account,
  onReturnDashboard,
  onStartFixItDrill,
  onPracticeDomain,
  onRetakeFull,
  onAccountUpdated
}) {
  const letters = ['A', 'B', 'C', 'D'];
  const missedResponses = report.responses.filter((r) => !r.isCorrect);
  const uniqueMissedSkills = [];
  const seenTpl = new Set();
  for (const r of missedResponses) {
    if (!seenTpl.has(r.question.templateId)) {
      seenTpl.add(r.question.templateId);
      uniqueMissedSkills.push({
        templateId: r.question.templateId,
        domain: r.question.domain,
        skillName: r.question.skillName
      });
    }
  }

  let filterMode = missedResponses.length > 0 ? 'missed' : 'all';

  const render = () => {
    const shownResponses = filterMode === 'missed' ? missedResponses : report.responses;
    const subInfo = SUBJECTS[report.subject];

    root.innerHTML = `
      <div class="report-shell">
        <header class="dash-topbar no-print">
          <div class="brand-lockup">
            <div class="brand-badge">FB</div>
            <div>
              <div class="brand-title">Score Report & Mistake Fix Coach</div>
              <div class="brand-sub">${esc(subInfo.name)} · Grade ${report.grade} (${esc(SEASON_LABELS[report.season])})</div>
            </div>
          </div>
          <div class="topbar-controls">
            <button type="button" class="btn btn-ghost btn-sm" id="print-report-btn">🖨 Print / PDF</button>
            <button type="button" class="btn btn-ghost btn-sm" id="theme-toggle-btn">◐ Theme</button>
            <button type="button" class="btn btn-secondary btn-sm" id="back-dash-btn">← Dashboard</button>
          </div>
        </header>

        <main class="report-main">
          <!-- Score Summary Card -->
          <section class="card report-hero">
            <div class="report-score-grid">
              <div class="score-big-box">
                <span class="tier-pill ${report.tier.colorClass}">${esc(report.tier.label)}</span>
                <div class="score-readout">
                  <div class="scale-number">${report.scaleScore}</div>
                  <div class="scale-meta">
                    <div><strong>${report.percentile}th Percentile</strong> (Est. National)</div>
                    <div class="muted-sm">${report.correctCount} / ${report.total} correct (${report.accuracy}%) · Time: ${formatDuration(report.durationSec)}</div>
                  </div>
                </div>
                <p class="muted-sm">${esc(report.tier.summary)}</p>
                <div class="goal-callouts">
                  ${report.pointsToBenchmark > 0
                    ? `<span class="goal-chip chip-warn">↑ ${report.pointsToBenchmark} pts away from On-Track Benchmark (${report.benchmarks.p40})</span>`
                    : `<span class="goal-chip chip-ok">✓ ${report.scaleScore - report.benchmarks.p40} pts ABOVE Benchmark (${report.benchmarks.p40})</span>`
                  }
                  ${report.pointsToHonors > 0
                    ? `<span class="goal-chip chip-info">★ ${report.pointsToHonors} pts away from 90th%ile Honors (${report.benchmarks.p90})</span>`
                    : `<span class="goal-chip chip-honors">★ Hit 90th+ Honors Target (${report.benchmarks.p90}+)!</span>`
                  }
                </div>
              </div>

              <div class="score-visuals-box">
                <div class="gauge-wrap">
                  <div class="muted-xs">Where You Stand on Grade ${report.grade} Norms</div>
                  ${buildBenchmarkGaugeSvg(report)}
                </div>
                <div class="traj-wrap">
                  <div class="muted-xs">Adaptive Ability Progression</div>
                  ${buildTrajectorySvg(report.thetaHistory)}
                </div>
              </div>
            </div>

            <div class="report-cta-bar no-print">
              ${uniqueMissedSkills.length > 0 ? `
                <button type="button" class="btn btn-primary" id="launch-fixit-btn">
                  🎯 Launch Fix-It Drill on ${uniqueMissedSkills.length} Missed Skill${uniqueMissedSkills.length > 1 ? 's' : ''}
                </button>
              ` : `
                <span class="pill pill-honors">Zero missed items — incredible mastery! Try the next grade up or another full adaptive run.</span>
              `}
              <button type="button" class="btn btn-secondary" id="retake-full-btn">↻ Take Another Fresh ${report.subject === 'ela' ? 'ELA' : 'Math'} Test</button>
            </div>
          </section>

          <!-- Domain Diagnostic Grid -->
          <section class="card">
            <div class="card-title-row">
              <h3>📊 Domain-by-Domain Diagnostic</h3>
              <span class="muted-xs">Click "Drill Domain" on any weak area to practice specifically that topic</span>
            </div>
            <div class="domain-diag-grid">
              ${report.domainBreakdown.map((d) => `
                <div class="domain-diag-card">
                  <div class="domain-diag-head">
                    <strong>${esc(d.name)}</strong>
                    <span class="status-tag ${d.pct >= 80 ? 'st-ok' : d.pct >= 60 ? 'st-mid' : 'st-low'}">${d.pct}% (${d.correct}/${d.total})</span>
                  </div>
                  <div class="domain-bar-track">
                    <div class="domain-bar-fill ${d.pct >= 80 ? 'fill-ok' : d.pct >= 60 ? 'fill-mid' : 'fill-low'}" style="width:${d.pct}%"></div>
                  </div>
                  <div class="domain-diag-foot">
                    <span class="muted-xs">${d.status}</span>
                    <button type="button" class="btn btn-ghost btn-xs no-print domain-drill-btn" data-domain="${esc(d.id)}">Drill ${esc(d.shortName)} →</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Missed Questions & How to Fix It -->
          <section class="card">
            <div class="card-title-row">
              <h3>🛠️ What You Got Wrong & How to Fix It</h3>
              <div class="tab-bar no-print">
                <button type="button" class="tab-btn ${filterMode === 'missed' ? 'active' : ''}" data-filter="missed">Missed Only (${missedResponses.length})</button>
                <button type="button" class="tab-btn ${filterMode === 'all' ? 'active' : ''}" data-filter="all">All Questions (${report.responses.length})</button>
              </div>
            </div>

            ${shownResponses.length === 0 ? `
              <div class="empty-celebration">
                <strong>100% Accuracy! You didn’t miss a single question!</strong>
                <p class="muted-sm">Switch to "All Questions" to review your full question trail or launch a fresh test for new challenges.</p>
              </div>
            ` : `
              <div class="review-list">
                ${shownResponses.map((r) => {
                  const q = r.question;
                  const dMeta = DOMAINS[q.subject]?.[q.domain];
                  const whyWrong = !r.isCorrect ? q.distractorReasons?.[r.selectedIndex] : null;
                  return `
                    <article class="review-card ${r.isCorrect ? 'rev-correct' : 'rev-missed'}" id="rev-item-${r.index}">
                      <div class="review-head">
                        <div>
                          <span class="q-num-pill">Q${r.index + 1}</span>
                          <span class="muted-xs">${esc(dMeta ? dMeta.shortName : q.domain)} · ${esc(q.skillName)}</span>
                        </div>
                        <span class="rev-badge ${r.isCorrect ? 'badge-ok' : 'badge-err'}">
                          ${r.isCorrect ? '✓ Correct' : '✕ Needs Fix'}
                        </span>
                      </div>

                      ${q.passage ? `
                        <details class="passage-collapse">
                          <summary>Passage: ${esc(q.passage.title)} (click to read)</summary>
                          <div class="passage-mini">
                            ${q.passage.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
                          </div>
                        </details>
                      ` : ''}

                      ${q.visualHtml ? `<div class="review-visual">${q.visualHtml}</div>` : ''}

                      <div class="review-prompt">${formatRichText(q.prompt)}</div>

                      <div class="review-answers">
                        <div class="ans-box ${r.isCorrect ? 'ans-right' : 'ans-wrong'}">
                          <span class="ans-tag">Your Answer (${letters[r.selectedIndex]})</span>
                          <div>${formatRichText(q.choices[r.selectedIndex])}</div>
                        </div>
                        ${!r.isCorrect ? `
                          <div class="ans-box ans-right">
                            <span class="ans-tag">Correct Answer (${letters[q.answerIndex]})</span>
                            <div>${formatRichText(q.choices[q.answerIndex])}</div>
                          </div>
                        ` : ''}
                      </div>

                      ${whyWrong ? `
                        <div class="trap-alert">
                          <strong>Why You Likely Missed This:</strong> ${formatRichText(whyWrong)}
                        </div>
                      ` : ''}

                      <div class="fix-walkthrough">
                        <strong>How to Fix It (Step-by-Step):</strong>
                        <ol>${q.steps.map((s) => `<li>${formatRichText(s)}</li>`).join('')}</ol>
                        <div class="rule-box"><strong>Rule to Lock In:</strong> ${formatRichText(q.rule)}</div>
                      </div>

                      ${!r.isCorrect ? `
                        <div class="inline-retest-area no-print" id="retest-box-${r.index}">
                          <button type="button" class="btn btn-secondary btn-sm try-similar-btn" data-rev-idx="${r.index}" data-subj="${esc(q.subject)}" data-tpl="${esc(q.templateId)}">
                            ↻ Try a Similar Question Right Now
                          </button>
                        </div>
                      ` : ''}
                    </article>
                  `;
                }).join('')}
              </div>
            `}
          </section>
        </main>
      </div>
    `;

    // Wire events
    root.querySelector('#theme-toggle-btn')?.addEventListener('click', toggleTheme);
    root.querySelector('#print-report-btn')?.addEventListener('click', () => window.print());
    root.querySelector('#back-dash-btn')?.addEventListener('click', onReturnDashboard);
    root.querySelector('#retake-full-btn')?.addEventListener('click', onRetakeFull);
    root.querySelector('#launch-fixit-btn')?.addEventListener('click', () => onStartFixItDrill(uniqueMissedSkills));

    root.querySelectorAll('.domain-drill-btn').forEach((btn) => {
      btn.addEventListener('click', () => onPracticeDomain(btn.dataset.domain));
    });

    root.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterMode = btn.dataset.filter;
        render();
      });
    });

    // Inline "Try Similar Question Right Now" mini-practice widget!
    root.querySelectorAll('.try-similar-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const revIdx = btn.dataset.revIdx;
        const subj = btn.dataset.subj;
        const tplId = btn.dataset.tpl;
        const container = root.querySelector(`#retest-box-${revIdx}`);
        if (!container) return;

        const spawnMiniQuestion = () => {
          const simQ = subj === 'math'
            ? generateMathQuestion({ forceTemplateId: tplId })
            : generateElaQuestion({ forceTemplateId: tplId });

          container.innerHTML = `
            <div class="mini-retest-card">
              <div class="mini-retest-head">
                <strong>⚡ Quick Redemption Check (${esc(simQ.skillName)})</strong>
                <button type="button" class="btn btn-ghost btn-xs mini-new-btn">↻ New Numbers</button>
              </div>
              ${simQ.passage ? `
                <details class="passage-collapse">
                  <summary>Passage: ${esc(simQ.passage.title)}</summary>
                  <div class="passage-mini">${simQ.passage.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
                </details>
              ` : ''}
              ${simQ.visualHtml ? `<div class="review-visual">${simQ.visualHtml}</div>` : ''}
              <div class="mini-retest-prompt">${formatRichText(simQ.prompt)}</div>
              <div class="mini-choices">
                ${simQ.choices.map((c, idx) => `
                  <button type="button" class="choice-btn mini-choice-btn" data-idx="${idx}">
                    <span class="choice-letter">${letters[idx]}</span>
                    <span class="choice-text">${formatRichText(c)}</span>
                  </button>
                `).join('')}
              </div>
              <div class="mini-result hidden"></div>
            </div>
          `;

          container.querySelector('.mini-new-btn')?.addEventListener('click', spawnMiniQuestion);
          container.querySelectorAll('.mini-choice-btn').forEach((cBtn) => {
            cBtn.addEventListener('click', () => {
              const chosen = Number(cBtn.dataset.idx);
              const ok = chosen === simQ.answerIndex;
              container.querySelectorAll('.mini-choice-btn').forEach((b) => {
                b.disabled = true;
                const i = Number(b.dataset.idx);
                if (i === simQ.answerIndex) b.classList.add('choice-correct');
                else if (i === chosen) b.classList.add('choice-wrong');
              });

              const resDiv = container.querySelector('.mini-result');
              resDiv.classList.remove('hidden');
              if (ok) {
                if (account && !account.isGuest) {
                  const updated = markSkillFixed(account, subj, tplId);
                  onAccountUpdated?.(updated);
                }
                resDiv.innerHTML = `<div class="feedback-ok-line">✓ Nailed it! You fixed that mistake. <button type="button" class="btn btn-ghost btn-xs mini-again-btn">Practice 1 more →</button></div>`;
                showToast('Skill mastered! Fix-It progress updated.', 'success');
              } else {
                const reason = simQ.distractorReasons?.[chosen];
                resDiv.innerHTML = `
                  <div class="feedback-err-line">
                    ✕ Close! Correct answer: <strong>${letters[simQ.answerIndex]}</strong>.
                    ${reason ? `<div>${formatRichText(reason)}</div>` : ''}
                    <div><em>Step 1:</em> ${formatRichText(simQ.steps[0] || simQ.rule)}</div>
                    <button type="button" class="btn btn-secondary btn-xs mini-again-btn">Try Another Variation →</button>
                  </div>
                `;
              }
              resDiv.querySelector('.mini-again-btn')?.addEventListener('click', spawnMiniQuestion);
            });
          });
        };

        spawnMiniQuestion();
      });
    });
  };

  render();
}
