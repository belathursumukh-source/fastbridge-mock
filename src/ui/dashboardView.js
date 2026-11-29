import {
  BENCHMARKS,
  DOMAINS,
  GRADES,
  SEASONS,
  SEASON_LABELS
} from '../data/benchmarks.js';
import { STRATEGY_SECTIONS } from '../data/strategyGuide.js';
import { updateAccountSettings, exportAccountJson } from '../engine/accounts.js';
import { esc, showToast, toggleTheme, formatDuration } from './components.js';

function buildHistoryChartSvg(history, subject, benchmarks) {
  const items = history
    .filter((h) => h.subject === subject)
    .slice(0, 10)
    .reverse();

  if (items.length === 0) return '';

  const w = 440;
  const h = 150;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 26;

  const scores = items.map((i) => i.scaleScore);
  const minY = Math.min(...scores, benchmarks.p15) - 6;
  const maxY = Math.max(...scores, benchmarks.p90) + 6;
  const toX = (idx) =>
    items.length === 1
      ? (padL + w - padR) / 2
      : padL + (idx / (items.length - 1)) * (w - padL - padR);
  const toY = (val) => h - padB - ((val - minY) / Math.max(1, maxY - minY)) * (h - padT - padB);

  const y40 = toY(benchmarks.p40);
  const y90 = toY(benchmarks.p90);

  const pts = items.map((item, idx) => `${toX(idx)},${toY(item.scaleScore)}`).join(' ');
  const dots = items
    .map((item, idx) => {
      const cx = toX(idx);
      const cy = toY(item.scaleScore);
      return `
        <circle cx="${cx}" cy="${cy}" r="4.5" class="svg-accent-fill" />
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" class="svg-label" font-size="10" font-weight="700">${item.scaleScore}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="history-svg" role="img" aria-label="${subject} score history chart">
      <line x1="${padL}" y1="${y40}" x2="${w - padR}" y2="${y40}" stroke="#d97706" stroke-dasharray="4,4" stroke-width="1.5" />
      <text x="${padL - 5}" y="${y40 + 3}" text-anchor="end" fill="#d97706" font-size="9.5" font-weight="700">${benchmarks.p40}</text>
      <line x1="${padL}" y1="${y90}" x2="${w - padR}" y2="${y90}" stroke="#059669" stroke-dasharray="4,4" stroke-width="1.5" />
      <text x="${padL - 5}" y="${y90 + 3}" text-anchor="end" fill="#059669" font-size="9.5" font-weight="700">${benchmarks.p90}</text>
      ${items.length > 1 ? `<polyline fill="none" class="svg-accent" stroke-width="2.5" points="${pts}" />` : ''}
      ${dots}
      <text x="${w - padR}" y="${y90 - 4}" text-anchor="end" fill="#059669" font-size="9">90th %ile</text>
      <text x="${w - padR}" y="${y40 - 4}" text-anchor="end" fill="#d97706" font-size="9">Benchmark</text>
    </svg>
  `;
}

export function renderDashboardView(root, {
  account,
  onStartTest,
  onSwitchAccount,
  onAccountUpdated
}) {
  const grade = Number(account.grade) || 7;
  const season = account.season || 'winter';
  const elaBench = BENCHMARKS.ela[grade][season];
  const mathBench = BENCHMARKS.math[grade][season];

  const fixQueue = account.fixQueue || [];
  const elaFix = fixQueue.filter((f) => f.subject === 'ela');
  const mathFix = fixQueue.filter((f) => f.subject === 'math');
  const history = account.history || [];

  root.innerHTML = `
    <div class="dash-shell">
      <header class="dash-topbar">
        <div class="brand-lockup">
          <div class="brand-badge">FB</div>
          <div>
            <div class="brand-title">FastBridge Mock Lab</div>
            <div class="brand-sub">Grades 6–8 · Adaptive Practice & Mistake Coach</div>
          </div>
        </div>

        <div class="topbar-controls">
          <div class="grade-season-bar">
            <label class="inline-select-wrap">
              <span>Grade</span>
              <select id="dash-grade-select" class="input-select input-sm">
                ${GRADES.map((g) => `<option value="${g}" ${g === grade ? 'selected' : ''}>Grade ${g}</option>`).join('')}
              </select>
            </label>
            <label class="inline-select-wrap">
              <span>Window</span>
              <select id="dash-season-select" class="input-select input-sm">
                ${SEASONS.map((s) => `<option value="${s}" ${s === season ? 'selected' : ''}>${SEASON_LABELS[s].replace(' Window', '')}</option>`).join('')}
              </select>
            </label>
          </div>

          <button type="button" class="btn btn-ghost btn-sm" id="theme-toggle-btn" title="Toggle Dark/Light Focus Mode">◐ Theme</button>

          <button type="button" class="account-chip" id="switch-account-btn" title="Switch or Manage Account">
            <span class="avatar-dot" style="background:${esc(account.avatarColor)}">${esc(account.displayName.slice(0, 2).toUpperCase())}</span>
            <span>${esc(account.displayName)}${account.isGuest ? ' (Guest)' : ''}</span>
            <span class="chip-caret">▾</span>
          </button>
        </div>
      </header>

      <main class="dash-main">
        ${account.isGuest ? `
          <div class="info-banner">
            <span>Playing as <strong>Guest (Grade ${grade})</strong>. Create a free local account anytime to save score history and your personal Fix-It queue across sessions.</span>
            <button type="button" class="btn btn-primary btn-sm" id="banner-signup-btn">Save Profile</button>
          </div>
        ` : ''}

        <!-- Subject Launchers -->
        <section class="subject-grid">
          <!-- ELA CARD -->
          <article class="card subject-card subject-ela">
            <div class="subject-header">
              <div>
                <span class="pill pill-ela">ELA · FastBridge aReading</span>
                <h2>Reading & Language Adaptive Test</h2>
              </div>
              <div class="bench-mini">
                <div><span>Benchmark (40th):</span> <strong>${elaBench.p40}</strong></div>
                <div><span>Advanced (71st):</span> <strong>${elaBench.p71}</strong></div>
                <div><span>Honors (90th+):</span> <strong class="text-success">${elaBench.p90}+</strong></div>
              </div>
            </div>
            <p class="muted-sm">
              Procedurally generates fresh questions across <strong>Morphology & Roots</strong>, <strong>Orthography & Grammar Craft</strong>, <strong>Academic Vocabulary</strong>, and <strong>Passage Comprehension</strong>.
            </p>

            <div class="launch-buttons">
              <button type="button" class="btn btn-primary" data-launch="ela" data-mode="cat">
                Start Full Adaptive Mock (30 Qs)
              </button>
              <button type="button" class="btn btn-secondary" data-launch="ela" data-mode="sprint">
                Quick Sprint (12 Qs)
              </button>
              <button type="button" class="btn btn-ghost" data-toggle-custom="ela">
                Custom Domain / Coach Mode ▾
              </button>
            </div>

            <div class="custom-drawer hidden" id="custom-drawer-ela">
              <div class="custom-drawer-title">Choose ELA Domains & Options</div>
              <div class="domain-check-grid">
                ${Object.values(DOMAINS.ela).map((d) => `
                  <label class="check-chip">
                    <input type="checkbox" name="ela-domain" value="${d.id}" checked />
                    <span>${d.shortName}</span>
                  </label>
                `).join('')}
              </div>
              <div class="custom-row">
                <label class="inline-select-wrap">
                  <span>Questions</span>
                  <select id="ela-custom-count" class="input-select input-sm">
                    <option value="8">8 Qs</option>
                    <option value="12" selected>12 Qs</option>
                    <option value="20">20 Qs</option>
                    <option value="30">30 Qs</option>
                  </select>
                </label>
                <label class="check-chip">
                  <input type="checkbox" id="ela-coach-mode" checked />
                  <span>Coach Mode (instant feedback after each question)</span>
                </label>
                <button type="button" class="btn btn-primary btn-sm" data-launch-custom="ela">Launch Custom ELA</button>
              </div>
            </div>
          </article>

          <!-- MATH CARD -->
          <article class="card subject-card subject-math">
            <div class="subject-header">
              <div>
                <span class="pill pill-math">Math · FastBridge aMath</span>
                <h2>Mathematics Adaptive Test</h2>
              </div>
              <div class="bench-mini">
                <div><span>Benchmark (40th):</span> <strong>${mathBench.p40}</strong></div>
                <div><span>Advanced (71st):</span> <strong>${mathBench.p71}</strong></div>
                <div><span>Honors (90th+):</span> <strong class="text-success">${mathBench.p90}+</strong></div>
              </div>
            </div>
            <p class="muted-sm">
              Generates dynamic problems with SVG diagrams across <strong>Ratios & Percents</strong>, <strong>Number System</strong>, <strong>Equations & Inequalities</strong>, <strong>Geometry</strong>, <strong>Functions</strong>, and <strong>Stats & Probability</strong>.
            </p>

            <div class="launch-buttons">
              <button type="button" class="btn btn-primary" data-launch="math" data-mode="cat">
                Start Full Adaptive Mock (30 Qs)
              </button>
              <button type="button" class="btn btn-secondary" data-launch="math" data-mode="sprint">
                Quick Sprint (12 Qs)
              </button>
              <button type="button" class="btn btn-ghost" data-toggle-custom="math">
                Custom Domain / Coach Mode ▾
              </button>
            </div>

            <div class="custom-drawer hidden" id="custom-drawer-math">
              <div class="custom-drawer-title">Choose Math Domains & Options</div>
              <div class="domain-check-grid">
                ${Object.values(DOMAINS.math).map((d) => `
                  <label class="check-chip">
                    <input type="checkbox" name="math-domain" value="${d.id}" checked />
                    <span>${d.shortName}</span>
                  </label>
                `).join('')}
              </div>
              <div class="custom-row">
                <label class="inline-select-wrap">
                  <span>Questions</span>
                  <select id="math-custom-count" class="input-select input-sm">
                    <option value="8">8 Qs</option>
                    <option value="12" selected>12 Qs</option>
                    <option value="20">20 Qs</option>
                    <option value="30">30 Qs</option>
                  </select>
                </label>
                <label class="check-chip">
                  <input type="checkbox" id="math-coach-mode" checked />
                  <span>Coach Mode (instant feedback after each question)</span>
                </label>
                <button type="button" class="btn btn-primary btn-sm" data-launch-custom="math">Launch Custom Math</button>
              </div>
            </div>
          </article>
        </section>

        <!-- Fix-It Queue + Progress History -->
        <section class="two-col-section">
          <article class="card">
            <div class="card-title-row">
              <h3>🎯 Fix-It Queue (Skills to Master)</h3>
              <span class="pill">${fixQueue.length} active</span>
            </div>
            ${fixQueue.length === 0 ? `
              <p class="muted-sm">
                Any skills you miss during a practice test automatically appear here so you can drill them with step-by-step coaching until you fix them twice in a row.
              </p>
            ` : `
              <p class="muted-sm">Skills missed in recent tests. Answer a skill right twice in a Fix-It Drill or post-test check to clear it!</p>
              <div class="fix-queue-list">
                ${fixQueue.slice(0, 8).map((item) => `
                  <div class="fix-queue-item">
                    <div>
                      <span class="mini-tag ${item.subject === 'ela' ? 'tag-ela' : 'tag-math'}">${item.subject.toUpperCase()} · ${item.domain}</span>
                      <strong>${esc(item.skillName)}</strong>
                    </div>
                    <span class="muted-xs">Missed ${item.missedCount}× · Fixed ${item.fixedCount}/2</span>
                  </div>
                `).join('')}
              </div>
              <div class="fix-drill-actions">
                ${elaFix.length > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="drill-ela-fix-btn">Fix ${elaFix.length} ELA Weak Spot${elaFix.length > 1 ? 's' : ''}</button>` : ''}
                ${mathFix.length > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="drill-math-fix-btn">Fix ${mathFix.length} Math Weak Spot${mathFix.length > 1 ? 's' : ''}</button>` : ''}
              </div>
            `}
          </article>

          <article class="card">
            <div class="card-title-row">
              <h3>📈 Score History & Growth</h3>
              ${!account.isGuest ? `<button type="button" class="btn btn-ghost btn-xs" id="export-backup-btn">↓ Export Backup</button>` : ''}
            </div>
            ${history.length === 0 ? `
              <p class="muted-sm">Complete a practice test above to see your estimated FastBridge Scale Score, National Percentile, and growth chart over time.</p>
            ` : `
              <div class="history-charts-grid">
                ${history.some((h) => h.subject === 'ela') ? `
                  <div class="mini-chart-box">
                    <div class="mini-chart-title">ELA (aReading) Trend</div>
                    ${buildHistoryChartSvg(history, 'ela', elaBench)}
                  </div>
                ` : ''}
                ${history.some((h) => h.subject === 'math') ? `
                  <div class="mini-chart-box">
                    <div class="mini-chart-title">Math (aMath) Trend</div>
                    ${buildHistoryChartSvg(history, 'math', mathBench)}
                  </div>
                ` : ''}
              </div>
              <div class="history-table-wrap">
                <table class="history-table">
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Scale</th>
                      <th>%ile</th>
                      <th>Accuracy</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${history.slice(0, 8).map((h) => `
                      <tr>
                        <td><strong>${h.subject === 'ela' ? 'ELA' : 'Math'}</strong> <span class="muted-xs">G${h.grade} · ${h.mode.toUpperCase()}</span></td>
                        <td><strong>${h.scaleScore}</strong></td>
                        <td>${h.percentile}th <span class="muted-xs">(${esc(h.tierLabel)})</span></td>
                        <td>${h.correctCount}/${h.total} (${h.accuracy}%)</td>
                        <td>${formatDuration(h.durationSec)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </article>
        </section>

        <!-- Ace-the-Test Strategy Guide & Cheat Sheets -->
        <section class="card strategy-section">
          <div class="card-title-row">
            <h3>🚀 Ace the FastBridge Strategy Guide & Cheat Sheets</h3>
            <div class="tab-bar" role="tablist">
              <button type="button" class="tab-btn active" data-tab="cat">CAT Test Secrets</button>
              <button type="button" class="tab-btn" data-tab="math">Math Formulas (6–8)</button>
              <button type="button" class="tab-btn" data-tab="ela">ELA Roots & Grammar</button>
            </div>
          </div>

          <div class="tab-panel" id="tab-panel-cat">
            <div class="tips-grid">
              ${STRATEGY_SECTIONS.catTips.tips.map((t, i) => `
                <div class="tip-card">
                  <div class="tip-num">${i + 1}</div>
                  <div>
                    <strong>${esc(t.heading)}</strong>
                    <p class="muted-sm">${esc(t.detail)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="tab-panel hidden" id="tab-panel-math">
            <div class="cheat-grid">
              ${STRATEGY_SECTIONS.mathCheatSheet.map((box) => `
                <div class="cheat-box">
                  <h4>${esc(box.topic)}</h4>
                  <ul>
                    ${box.formulas.map((f) => `<li>${esc(f)}</li>`).join('')}
                  </ul>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="tab-panel hidden" id="tab-panel-ela">
            <div class="cheat-grid">
              ${STRATEGY_SECTIONS.elaCheatSheet.map((box) => `
                <div class="cheat-box">
                  <h4>${esc(box.topic)}</h4>
                  <ul>
                    ${box.formulas.map((f) => `<li>${esc(f)}</li>`).join('')}
                  </ul>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  // Wire listeners
  root.querySelector('#theme-toggle-btn')?.addEventListener('click', toggleTheme);
  root.querySelector('#switch-account-btn')?.addEventListener('click', onSwitchAccount);
  root.querySelector('#banner-signup-btn')?.addEventListener('click', onSwitchAccount);

  const syncGradeSeason = () => {
    const g = Number(root.querySelector('#dash-grade-select').value) || 7;
    const s = root.querySelector('#dash-season-select').value;
    account.grade = g;
    account.season = s;
    if (!account.isGuest) {
      updateAccountSettings(account.id, { grade: g, season: s });
    }
    onAccountUpdated(account);
    renderDashboardView(root, { account, onStartTest, onSwitchAccount, onAccountUpdated });
  };

  root.querySelector('#dash-grade-select')?.addEventListener('change', syncGradeSeason);
  root.querySelector('#dash-season-select')?.addEventListener('change', syncGradeSeason);

  // Launch buttons
  root.querySelectorAll('[data-launch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subject = btn.dataset.launch;
      const mode = btn.dataset.mode;
      onStartTest({
        subject,
        grade: Number(account.grade) || 7,
        season: account.season || 'winter',
        mode,
        totalItems: mode === 'cat' ? 30 : 12,
        coachMode: false
      });
    });
  });

  // Toggle custom drawers
  root.querySelectorAll('[data-toggle-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subj = btn.dataset.toggleCustom;
      root.querySelector(`#custom-drawer-${subj}`)?.classList.toggle('hidden');
    });
  });

  // Custom launch
  root.querySelectorAll('[data-launch-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subject = btn.dataset.launchCustom;
      const checked = Array.from(root.querySelectorAll(`input[name="${subject}-domain"]:checked`))
        .map((el) => el.value);
      if (checked.length === 0) {
        showToast('Please select at least one domain!', 'error');
        return;
      }
      const totalItems = Number(root.querySelector(`#${subject}-custom-count`).value) || 12;
      const coachMode = Boolean(root.querySelector(`#${subject}-coach-mode`)?.checked);
      onStartTest({
        subject,
        grade: Number(account.grade) || 7,
        season: account.season || 'winter',
        mode: 'domain',
        totalItems,
        allowedDomains: checked,
        coachMode
      });
    });
  });

  // Fix-It drill launches
  root.querySelector('#drill-ela-fix-btn')?.addEventListener('click', () => {
    onStartTest({
      subject: 'ela',
      grade: Number(account.grade) || 7,
      season: account.season || 'winter',
      mode: 'fixit',
      totalItems: Math.max(6, Math.min(12, elaFix.length * 2)),
      focusSkills: elaFix,
      coachMode: true
    });
  });

  root.querySelector('#drill-math-fix-btn')?.addEventListener('click', () => {
    onStartTest({
      subject: 'math',
      grade: Number(account.grade) || 7,
      season: account.season || 'winter',
      mode: 'fixit',
      totalItems: Math.max(6, Math.min(12, mathFix.length * 2)),
      focusSkills: mathFix,
      coachMode: true
    });
  });

  // Export JSON backup
  root.querySelector('#export-backup-btn')?.addEventListener('click', () => {
    const json = exportAccountJson(account);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fastbridge-mock-${account.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded!', 'success');
  });

  // Strategy guide tabs
  root.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      root.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      root.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-panel-${tab}`));
    });
  });
}
