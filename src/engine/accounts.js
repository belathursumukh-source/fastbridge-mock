import { getDefaultSeason } from '../data/benchmarks.js';

const STORAGE_KEY = 'fb_prep_accounts_v1';

const AVATAR_COLORS = [
  '#2563eb', '#059669', '#7c3aed', '#db2777', '#d97706', '#0891b2'
];

function getStorage() {
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

export async function hashPin(pin) {
  const clean = String(pin || '').trim();
  if (!clean) return null;
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(`fbprep:${clean}`);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-WebCrypto environments (tests)
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `f_${(h >>> 0).toString(16)}`;
}

function defaultState() {
  return {
    version: 1,
    activeAccountId: null,
    accounts: {}
  };
}

export function loadStore() {
  const storage = getStorage();
  if (!storage) return defaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.accounts) {
      return defaultState();
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveStore(state) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export async function createAccount({
  displayName,
  grade = 7,
  season = getDefaultSeason(),
  goal = 'honors', // 'benchmark' | 'advanced' | 'honors'
  pin = ''
}) {
  const name = String(displayName || '').trim() || 'Student';
  const id = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const pinHash = pin ? await hashPin(pin) : null;
  const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

  const account = {
    id,
    displayName: name,
    grade: Number(grade) || 7,
    season: season || getDefaultSeason(),
    goal,
    avatarColor: color,
    pinHash,
    createdAt: new Date().toISOString(),
    history: [], // Array of compact test summaries
    fixQueue: [] // Array<{ subject, templateId, domain, skillName, missedCount, fixedCount }>
  };

  const store = loadStore();
  store.accounts[id] = account;
  store.activeAccountId = id;
  saveStore(store);
  return account;
}

export function createGuestProfile(grade = 7, season = getDefaultSeason()) {
  return {
    id: 'guest',
    isGuest: true,
    displayName: 'Guest Student',
    grade,
    season,
    goal: 'honors',
    avatarColor: '#475569',
    pinHash: null,
    history: [],
    fixQueue: []
  };
}

export function listAccounts() {
  const store = loadStore();
  return Object.values(store.accounts).sort((a, b) => a.displayName.localeCompare(b.displayName));
}

export function getActiveAccount() {
  const store = loadStore();
  if (store.activeAccountId && store.accounts[store.activeAccountId]) {
    return store.accounts[store.activeAccountId];
  }
  return null;
}

export async function verifyAndSwitchAccount(accountId, pinAttempt = '') {
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return { ok: false, error: 'Account not found.' };
  if (acc.pinHash) {
    const attemptHash = await hashPin(pinAttempt);
    if (attemptHash !== acc.pinHash) {
      return { ok: false, error: 'Incorrect PIN. Please try again.' };
    }
  }
  store.activeAccountId = accountId;
  saveStore(store);
  return { ok: true, account: acc };
}

export function logoutAccount() {
  const store = loadStore();
  store.activeAccountId = null;
  saveStore(store);
}

export function updateAccountSettings(accountId, patch) {
  if (!accountId || accountId === 'guest') return null;
  const store = loadStore();
  const acc = store.accounts[accountId];
  if (!acc) return null;
  Object.assign(acc, patch);
  saveStore(store);
  return acc;
}

export function deleteAccount(accountId) {
  const store = loadStore();
  delete store.accounts[accountId];
  if (store.activeAccountId === accountId) {
    store.activeAccountId = null;
  }
  saveStore(store);
}

/**
 * Records a completed test report onto the user's local account (updates history + Fix-It Queue).
 */
export function recordTestCompletion(account, report) {
  if (!account || account.isGuest) return account;
  const store = loadStore();
  const acc = store.accounts[account.id];
  if (!acc) return account;

  const compactSummary = {
    sessionId: report.sessionId,
    subject: report.subject,
    grade: report.grade,
    season: report.season,
    mode: report.mode,
    scaleScore: report.scaleScore,
    percentile: report.percentile,
    tierLabel: report.tier.shortLabel,
    correctCount: report.correctCount,
    total: report.total,
    accuracy: report.accuracy,
    durationSec: report.durationSec,
    completedAt: report.completedAt,
    domainScores: report.domainBreakdown.map((d) => ({ id: d.id, shortName: d.shortName, pct: d.pct }))
  };

  acc.history = [compactSummary, ...(acc.history || [])].slice(0, 40);

  // Update Fix-It queue: add missed templates, increment fixedCount for ones answered correctly
  const queue = [...(acc.fixQueue || [])];
  for (const r of report.responses) {
    const q = r.question;
    const existing = queue.find((item) => item.subject === q.subject && item.templateId === q.templateId);
    if (!r.isCorrect) {
      if (existing) {
        existing.missedCount += 1;
        existing.fixedCount = 0;
        existing.lastMissedAt = report.completedAt;
      } else {
        queue.push({
          subject: q.subject,
          templateId: q.templateId,
          domain: q.domain,
          skillName: q.skillName,
          missedCount: 1,
          fixedCount: 0,
          lastMissedAt: report.completedAt
        });
      }
    } else if (existing) {
      existing.fixedCount += 1;
    }
  }

  // Remove items once mastered (fixed >= 2 times)
  acc.fixQueue = queue.filter((item) => item.fixedCount < 2);
  saveStore(store);
  return acc;
}

export function markSkillFixed(account, subject, templateId) {
  if (!account || account.isGuest) return account;
  const store = loadStore();
  const acc = store.accounts[account.id];
  if (!acc) return account;
  const item = (acc.fixQueue || []).find((x) => x.subject === subject && x.templateId === templateId);
  if (item) {
    item.fixedCount += 1;
    acc.fixQueue = acc.fixQueue.filter((x) => x.fixedCount < 2);
    saveStore(store);
  }
  return acc;
}

export function exportAccountJson(account) {
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    app: 'fastbridge-mock-prep',
    account
  }, null, 2);
}

export function importAccountJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  const incoming = parsed?.account || parsed;
  if (!incoming || !incoming.displayName) {
    throw new Error('Invalid backup file.');
  }
  const store = loadStore();
  const id = incoming.id && incoming.id !== 'guest'
    ? incoming.id
    : `acc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  incoming.id = id;
  incoming.history = Array.isArray(incoming.history) ? incoming.history : [];
  incoming.fixQueue = Array.isArray(incoming.fixQueue) ? incoming.fixQueue : [];
  store.accounts[id] = incoming;
  store.activeAccountId = id;
  saveStore(store);
  return incoming;
}
