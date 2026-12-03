import './styles/base.css';
import './styles/components.css';

import { registerRoute, startRouter, navigate } from './router.js';
import { renderDashboardPage } from './pages/dashboard.js';
import { renderTimelineCalculatorPage } from './pages/public/timeline-calculator.js';
import { renderFaqPage } from './pages/public/faq.js';
import { renderEligibilityCheckerPage } from './pages/public/eligibility-checker.js';
import { renderRoadmapListPage } from './pages/public/roadmap-list.js';
import { renderStageDetailPage } from './pages/public/stage-detail.js';
import { renderFormsLibraryPage } from './pages/public/forms-library.js';
import { renderEta9141WorkspacePage } from './pages/public/eta9141-workspace.js';
import { renderEta9142bWorkspacePage } from './pages/public/eta9142b-workspace.js';
import { renderEta9165WorkspacePage } from './pages/public/eta9165-workspace.js';
import { renderI129WorkspacePage } from './pages/public/i129-workspace.js';
import { renderI907WorkspacePage } from './pages/public/i907-workspace.js';
import { renderCapInfoPage } from './pages/public/cap-info.js';
import { renderProcessingTimesPage } from './pages/public/processing-times.js';
import { renderWorkerRightsPage } from './pages/public/worker-rights.js';
import { renderGovernmentUpdatesPage } from './pages/public/government-updates.js';
import { renderFormVersionCenterPage } from './pages/public/form-version-center.js';
import { renderDailyReportsPage } from './pages/public/daily-reports.js';
import {
  renderWhatIsH2bPage,
  renderAboutPage,
  renderPrivacyPage,
  renderTermsPage,
  renderDisclaimerPage,
  renderContactPage
} from './pages/public/misc-static-pages.js';
import { renderNotFoundPage } from './pages/public/not-found.js';

registerRoute('/', renderDashboardPage);
registerRoute('/what-is-h2b', renderWhatIsH2bPage);
registerRoute('/roadmap', renderRoadmapListPage);
registerRoute('/roadmap/:key', (el, params) => renderStageDetailPage(el, params));
// Kept as redirects so any previously shared/bookmarked links still land somewhere useful.
registerRoute('/employer-guide', (el) => { navigate('/roadmap'); renderRoadmapListPage(el); });
registerRoute('/worker-guide', (el) => { navigate('/roadmap'); renderRoadmapListPage(el); });
registerRoute('/sign-in', (el) => { navigate('/'); renderDashboardPage(el); });
registerRoute('/timeline-calculator', renderTimelineCalculatorPage);
registerRoute('/eligibility-checker', renderEligibilityCheckerPage);
registerRoute('/cap-info', renderCapInfoPage);
registerRoute('/forms-library', renderFormsLibraryPage);
registerRoute('/eta9141-workspace', renderEta9141WorkspacePage);
registerRoute('/eta9142b-workspace', renderEta9142bWorkspacePage);
registerRoute('/eta9165-workspace', renderEta9165WorkspacePage);
registerRoute('/i129-workspace', renderI129WorkspacePage);
registerRoute('/i907-workspace', renderI907WorkspacePage);
registerRoute('/government-updates', renderGovernmentUpdatesPage);
registerRoute('/form-version-center', renderFormVersionCenterPage);
registerRoute('/daily-reports', renderDailyReportsPage);
registerRoute('/worker-rights', renderWorkerRightsPage);
registerRoute('/processing-times', renderProcessingTimesPage);
registerRoute('/faq', renderFaqPage);
registerRoute('/about', renderAboutPage);
registerRoute('/privacy', renderPrivacyPage);
registerRoute('/terms', renderTermsPage);
registerRoute('/disclaimer', renderDisclaimerPage);
registerRoute('/contact', renderContactPage);

const app = document.getElementById('app');
startRouter(app, renderNotFoundPage);
