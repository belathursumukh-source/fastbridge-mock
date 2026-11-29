/**
 * Shared UI utilities: HTML escaping, math/ELA rich text formatting,
 * theme switching, and toast notifications.
 */

export function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Formats mathematical superscripts like x^2, 10^5, x^(n) and newlines safely into clean HTML.
 */
export function formatRichText(text) {
  let safe = esc(text);
  // Format exponents like ^2, ^12, ^-3, ^(a+b)
  safe = safe.replace(/\^(\([^)]+\)|-?\d+|[a-zA-Z])/g, (_, exp) => {
    const clean = exp.startsWith('(') && exp.endsWith(')') ? exp.slice(1, -1) : exp;
    return `<sup>${clean}</sup>`;
  });
  // Preserve explicit line breaks cleanly
  return safe.replace(/\n/g, '<br>');
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

const THEME_KEY = 'fb_prep_theme';

export function initTheme() {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(THEME_KEY) : null;
  const theme = saved === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // ignore
  }
  return next;
}

export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-hide');
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}
