import './styles/base.css';
import './styles/components.css';

import { registerRoute, startRouter } from './router.js';
import { renderHomePage } from './pages/public/home.js';
import { renderTimelineCalculatorPage } from './pages/public/timeline-calculator.js';
import { renderFaqPage } from './pages/public/faq.js';
import { renderEligibilityCheckerPage } from './pages/public/eligibility-checker.js';
import { renderEmployerGuidePage } from './pages/public/employer-guide.js';
import { renderWorkerGuidePage } from './pages/public/worker-guide.js';
import { renderStageDetailPage } from './pages/public/stage-detail.js';
import { renderFormsLibraryPage } from './pages/public/forms-library.js';
import { renderCapInfoPage } from './pages/public/cap-info.js';
import { renderProcessingTimesPage } from './pages/public/processing-times.js';
import { renderWorkerRightsPage } from './pages/public/worker-rights.js';
import {
  renderWhatIsH2bPage,
  renderAboutPage,
  renderPrivacyPage,
  renderTermsPage,
  renderDisclaimerPage,
  renderContactPage,
  renderSignInPlaceholderPage
} from './pages/public/misc-static-pages.js';
import { renderNotFoundPage } from './pages/public/not-found.js';

registerRoute('/', renderHomePage);
registerRoute('/what-is-h2b', renderWhatIsH2bPage);
registerRoute('/employer-guide', renderEmployerGuidePage);
registerRoute('/worker-guide', renderWorkerGuidePage);
registerRoute('/roadmap/:key', (el, params) => renderStageDetailPage(el, params));
registerRoute('/timeline-calculator', renderTimelineCalculatorPage);
registerRoute('/eligibility-checker', renderEligibilityCheckerPage);
registerRoute('/cap-info', renderCapInfoPage);
registerRoute('/forms-library', renderFormsLibraryPage);
registerRoute('/worker-rights', renderWorkerRightsPage);
registerRoute('/processing-times', renderProcessingTimesPage);
registerRoute('/faq', renderFaqPage);
registerRoute('/about', renderAboutPage);
registerRoute('/privacy', renderPrivacyPage);
registerRoute('/terms', renderTermsPage);
registerRoute('/disclaimer', renderDisclaimerPage);
registerRoute('/contact', renderContactPage);
registerRoute('/sign-in', renderSignInPlaceholderPage);

const app = document.getElementById('app');
startRouter(app, renderNotFoundPage);
