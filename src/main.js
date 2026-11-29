import { getActiveAccount, recordTestCompletion } from './engine/accounts.js';
import { TestSession } from './engine/session.js';
import { initTheme } from './ui/components.js';
import { renderAuthView } from './ui/authView.js';
import { renderDashboardView } from './ui/dashboardView.js';
import { renderTestView } from './ui/testView.js';
import { renderReportView } from './ui/reportView.js';

const root = document.getElementById('app');
initTheme();

let currentAccount = getActiveAccount();

function openAuth(canCancel = false) {
  renderAuthView(root, {
    canCancel,
    onCancel: () => openDashboard(),
    onAuthenticated: (acc) => {
      currentAccount = acc;
      openDashboard();
    }
  });
}

function openDashboard() {
  if (!currentAccount) {
    openAuth(false);
    return;
  }
  renderDashboardView(root, {
    account: currentAccount,
    onAccountUpdated: (updated) => {
      currentAccount = updated;
    },
    onSwitchAccount: () => openAuth(true),
    onStartTest: (config) => launchSession(config)
  });
}

function launchSession(config) {
  const session = new TestSession(config);
  renderTestView(root, {
    session,
    onExit: () => openDashboard(),
    onComplete: (report) => {
      if (currentAccount && !currentAccount.isGuest) {
        currentAccount = recordTestCompletion(currentAccount, report);
      }
      openReport(report);
    }
  });
}

function openReport(report) {
  renderReportView(root, {
    report,
    account: currentAccount,
    onAccountUpdated: (updated) => {
      currentAccount = updated;
    },
    onReturnDashboard: () => openDashboard(),
    onRetakeFull: () => launchSession({
      subject: report.subject,
      grade: report.grade,
      season: report.season,
      mode: report.mode === 'fixit' ? 'cat' : report.mode,
      totalItems: report.mode === 'cat' ? 30 : report.total,
      coachMode: report.coachMode
    }),
    onPracticeDomain: (domainId) => launchSession({
      subject: report.subject,
      grade: report.grade,
      season: report.season,
      mode: 'domain',
      totalItems: 10,
      allowedDomains: [domainId],
      coachMode: true
    }),
    onStartFixItDrill: (skills) => launchSession({
      subject: report.subject,
      grade: report.grade,
      season: report.season,
      mode: 'fixit',
      totalItems: Math.max(6, Math.min(12, skills.length * 2)),
      focusSkills: skills,
      coachMode: true
    })
  });
}

// Start application
if (currentAccount) {
  openDashboard();
} else {
  openAuth(false);
}
