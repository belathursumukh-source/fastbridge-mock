import {
  listAccounts,
  createAccount,
  createGuestProfile,
  verifyAndSwitchAccount,
  deleteAccount,
  importAccountJson
} from '../engine/accounts.js';
import { GRADES, SEASONS, SEASON_LABELS, getDefaultSeason } from '../data/benchmarks.js';
import { esc, showToast, toggleTheme } from './components.js';

export function renderAuthView(root, { onAuthenticated, canCancel = false, onCancel = null }) {
  const accounts = listAccounts();
  const defaultSeason = getDefaultSeason();

  root.innerHTML = `
    <div class="auth-shell">
      <header class="auth-topbar">
        <div class="brand-lockup">
          <div class="brand-badge">FB</div>
          <div>
            <div class="brand-title">FastBridge Mock Lab</div>
            <div class="brand-sub">Grades 6–8 Adaptive ELA & Math Prep</div>
          </div>
        </div>
        <div class="topbar-actions">
          ${canCancel ? `<button type="button" class="btn btn-ghost btn-sm" id="auth-cancel-btn">← Back to Dashboard</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm" id="theme-toggle-btn" title="Toggle Dark/Light Focus Mode">◐ Theme</button>
        </div>
      </header>

      <main class="auth-grid">
        <section class="card auth-hero-card">
          <div class="pill pill-accent">100% Procedurally Generated · Grades 6–8</div>
          <h1>Practice Real Adaptive FastBridge & Fix Every Mistake</h1>
          <p class="muted">
            Built for middle schoolers preparing for <strong>FastBridge aReading (ELA)</strong> and <strong>aMath (Math)</strong>.
            Every session generates fresh randomized questions, adapts difficulty to your answers, estimates your FastBridge scale score & national percentile, and shows exactly how to fix what you missed.
          </p>

          <div class="quick-guest-box">
            <div>
              <strong>Want to jump straight in?</strong>
              <p class="muted-sm">No sign-up needed — launch a Grade 7 practice test immediately, or create a local profile to save your scores & mistake queue.</p>
            </div>
            <div class="guest-actions">
              <select id="guest-grade" class="input-select" aria-label="Guest Grade">
                ${GRADES.map((g) => `<option value="${g}" ${g === 7 ? 'selected' : ''}>Grade ${g}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-secondary" id="guest-start-btn">Continue as Guest →</button>
            </div>
          </div>

          ${accounts.length > 0 ? `
            <div class="existing-accounts-block">
              <h3>Saved Profiles on This Device</h3>
              <div class="account-list">
                ${accounts.map((acc) => `
                  <div class="account-row" data-account-id="${esc(acc.id)}">
                    <div class="avatar-circle" style="background:${esc(acc.avatarColor)}">${esc(acc.displayName.slice(0, 2).toUpperCase())}</div>
                    <div class="account-meta">
                      <div class="account-name">${esc(acc.displayName)} ${acc.pinHash ? '<span class="pin-badge" title="PIN protected">🔒</span>' : ''}</div>
                      <div class="account-sub">Grade ${acc.grade} · ${(acc.history || []).length} test${(acc.history || []).length === 1 ? '' : 's'} · ${(acc.fixQueue || []).length} skills to fix</div>
                    </div>
                    <div class="account-row-actions">
                      <button type="button" class="btn btn-primary btn-sm login-acc-btn" data-id="${esc(acc.id)}" data-has-pin="${acc.pinHash ? '1' : '0'}">Open</button>
                      <button type="button" class="btn btn-ghost btn-sm delete-acc-btn" data-id="${esc(acc.id)}" title="Delete profile">✕</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div id="pin-prompt-box" class="pin-prompt hidden">
                <span id="pin-prompt-label">Enter 4-digit PIN:</span>
                <input type="password" id="pin-attempt-input" class="input-field input-sm" maxlength="12" placeholder="PIN" />
                <button type="button" class="btn btn-primary btn-sm" id="pin-submit-btn">Unlock</button>
                <button type="button" class="btn btn-ghost btn-sm" id="pin-cancel-btn">Cancel</button>
              </div>
            </div>
          ` : ''}
        </section>

        <section class="card auth-form-card">
          <h2>Create Student Account</h2>
          <p class="muted-sm">Saved privately in your browser (works offline & on GitHub Pages).</p>

          <form id="create-account-form" class="stack-form">
            <label class="field-label">
              Student Name / Nickname
              <input type="text" id="new-name" class="input-field" placeholder="e.g., Alex" maxlength="32" required />
            </label>

            <div class="form-two-col">
              <label class="field-label">
                Grade Level
                <select id="new-grade" class="input-select">
                  ${GRADES.map((g) => `<option value="${g}" ${g === 7 ? 'selected' : ''}>Grade ${g}${g === 7 ? ' (Default)' : ''}</option>`).join('')}
                </select>
              </label>

              <label class="field-label">
                Testing Window
                <select id="new-season" class="input-select">
                  ${SEASONS.map((s) => `<option value="${s}" ${s === defaultSeason ? 'selected' : ''}>${SEASON_LABELS[s]}</option>`).join('')}
                </select>
              </label>
            </div>

            <label class="field-label">
              Score Goal
              <select id="new-goal" class="input-select">
                <option value="benchmark">Meet Benchmark (40th+ Percentile · Low Risk)</option>
                <option value="advanced">Advanced Mastery (71st+ Percentile)</option>
                <option value="honors" selected>Ace FastBridge (90th+ Percentile · Honors)</option>
              </select>
            </label>

            <label class="field-label">
              Optional PIN (leave blank for instant 1-click sign-in)
              <input type="password" id="new-pin" class="input-field" placeholder="Optional 4-digit PIN" maxlength="12" autocomplete="new-password" />
            </label>

            <button type="submit" class="btn btn-primary btn-lg">Create Account & Start Prepping</button>
          </form>

          <div class="import-backup-row">
            <label class="btn btn-ghost btn-sm import-label">
              ↑ Import Account Backup (.json)
              <input type="file" id="import-json-input" accept=".json,application/json" hidden />
            </label>
          </div>
        </section>
      </main>
    </div>
  `;

  root.querySelector('#theme-toggle-btn')?.addEventListener('click', toggleTheme);
  root.querySelector('#auth-cancel-btn')?.addEventListener('click', () => onCancel && onCancel());

  root.querySelector('#guest-start-btn')?.addEventListener('click', () => {
    const grade = Number(root.querySelector('#guest-grade').value) || 7;
    onAuthenticated(createGuestProfile(grade, defaultSeason));
  });

  root.querySelector('#create-account-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const displayName = root.querySelector('#new-name').value.trim();
    const grade = Number(root.querySelector('#new-grade').value) || 7;
    const season = root.querySelector('#new-season').value;
    const goal = root.querySelector('#new-goal').value;
    const pin = root.querySelector('#new-pin').value.trim();
    const acc = await createAccount({ displayName, grade, season, goal, pin });
    showToast(`Welcome, ${acc.displayName}! Profile saved locally.`, 'success');
    onAuthenticated(acc);
  });

  let pendingAccountId = null;
  const pinBox = root.querySelector('#pin-prompt-box');
  const pinInput = root.querySelector('#pin-attempt-input');

  root.querySelectorAll('.login-acc-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const hasPin = btn.dataset.hasPin === '1';
      if (!hasPin) {
        const res = await verifyAndSwitchAccount(id, '');
        if (res.ok) onAuthenticated(res.account);
      } else {
        pendingAccountId = id;
        pinBox.classList.remove('hidden');
        pinInput.value = '';
        pinInput.focus();
      }
    });
  });

  const submitPin = async () => {
    if (!pendingAccountId) return;
    const res = await verifyAndSwitchAccount(pendingAccountId, pinInput.value);
    if (res.ok) {
      onAuthenticated(res.account);
    } else {
      showToast(res.error || 'Wrong PIN', 'error');
      pinInput.select();
    }
  };

  root.querySelector('#pin-submit-btn')?.addEventListener('click', submitPin);
  pinInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitPin();
  });
  root.querySelector('#pin-cancel-btn')?.addEventListener('click', () => {
    pendingAccountId = null;
    pinBox.classList.add('hidden');
  });

  root.querySelectorAll('.delete-acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (confirm('Remove this local profile and its saved history from this browser?')) {
        deleteAccount(id);
        renderAuthView(root, { onAuthenticated, canCancel, onCancel });
        showToast('Profile removed.', 'info');
      }
    });
  });

  root.querySelector('#import-json-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const acc = importAccountJson(String(reader.result));
        showToast(`Imported profile "${acc.displayName}"!`, 'success');
        onAuthenticated(acc);
      } catch (err) {
        showToast('Could not import backup file: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  });
}
