import { renderStaticPage } from './static-page.js';

export function renderWhatIsH2bPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'What is H-2B?',
    intro: 'A plain-English introduction to the H-2B temporary non-agricultural worker visa program.',
    sections: [
      { heading: 'The basic idea', body: 'The H-2B program lets U.S. employers temporarily hire foreign workers for non-agricultural jobs — such as seasonal restaurant, hospitality, or landscaping work — when there are not enough available, qualified U.S. workers and hiring foreign workers will not adversely affect similarly employed U.S. workers.' },
      { heading: 'Two agencies, two different jobs', body: 'The U.S. Department of Labor (DOL) certifies that a labor shortage genuinely exists for the specific job. U.S. Citizenship and Immigration Services (USCIS) separately decides whether to grant the actual H-2B nonimmigrant classification to the petition. Both approvals are required, and each is a separate decision.' },
      { heading: 'Then the State Department and CBP', body: 'If USCIS approves, the worker applies for a visa through the U.S. Department of State, and finally U.S. Customs and Border Protection (CBP) decides, in person at the border, whether to admit the worker. Each of these four steps is independent.' },
      { heading: 'Why this matters for planning', body: 'Because there are several independent government decisions, no outcome is ever guaranteed until it actually happens. This platform is built around that reality: progress tracking measures completed preparation tasks, not a probability of approval.' }
    ]
  });
}

export function renderAboutPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'About H2B Navigator',
    sections: [
      { heading: 'What this is', body: 'H2B Navigator is an independent, bilingual (English/Turkish) educational and organizational platform. It helps U.S. employers and international workers understand, prepare for, and track the H-2B temporary worker visa process.' },
      { heading: 'What this is not', body: ['Not a U.S. government agency or affiliated with one.', 'Not an immigration law firm and does not provide legal advice.', 'Does not submit government forms on your behalf.', 'Does not guarantee any visa, labor certification, petition approval, cap availability, or admission to the United States.'] },
      { heading: 'How content is kept honest', body: 'Every substantive legal or factual claim is tied to an official source record with a verification status and date. Content that could not be independently verified is explicitly marked "Verification required" rather than presented as settled fact.' }
    ]
  });
}

export function renderPrivacyPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Privacy Policy',
    sections: [
      { heading: 'What we collect', body: 'Account profile information (display name, preferred language, timezone), workspace and task data you or your workspace members enter, and basic activity logs. We do not claim GDPR, KVKK, or other specific legal-compliance certification — this policy describes our practices, not a compliance guarantee.' },
      { heading: 'What we deliberately do not collect', body: ['Passport numbers', 'Social Security numbers', 'Full dates of birth', 'Passport or identity document scans', 'Government login credentials', 'DS-160 answers', 'Payment card details', 'Full USCIS receipt numbers by default'] },
      { heading: 'Who can see your data', body: 'Only members of a workspace you belong to, limited further by role (e.g., employer-only notes are not visible to workers, and vice versa). Database-level Row Level Security — not just the app\'s interface — enforces this.' },
      { heading: 'Data export and deletion', body: 'You can request an export of your workspace data and request deletion of your account or workspace. See the in-app Settings page once authenticated.' },
      { heading: 'Local storage / demo mode', body: 'When the platform runs without a configured backend, or in the fictional demo mode, data is kept only in your browser\'s local storage and is never transmitted to a server.' }
    ]
  });
}

export function renderTermsPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Terms of Use',
    sections: [
      { heading: 'Independent platform', body: 'H2B Navigator is an independent tool. Using it does not create an attorney-client relationship, and it is not a substitute for qualified legal advice.' },
      { heading: 'No guarantees', body: 'We do not and cannot guarantee any immigration outcome, including labor certification, petition approval, visa issuance, cap availability, or admission to the United States.' },
      { heading: 'Your responsibility', body: 'You are responsible for the accuracy of information you enter and for actually filing required government forms through official channels.' },
      { heading: 'Acceptable use', body: 'Do not use this platform to submit false information to any government agency, or to attempt to circumvent required recruitment, wage, or worker-protection obligations.' }
    ]
  });
}

export function renderDisclaimerPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Legal Disclaimer',
    sections: [
      { heading: 'Not legal advice', body: 'Nothing on this platform constitutes legal advice. Immigration law is complex and fact-specific; consult a qualified immigration attorney for advice about your specific situation.' },
      { heading: 'Not government-affiliated', body: 'H2B Navigator is not affiliated with, endorsed by, or operated by any U.S. government agency.' },
      { heading: 'Content currency', body: 'Laws, regulations, fees, and procedures change. Every piece of substantive guidance here links to an official source and states whether and when it was last verified; content marked "Verification required" has not been independently confirmed against a live official source in this build.' },
      { heading: 'No outcome guarantee', body: 'Progress shown in this platform measures completed planning and application tasks only. It is never a probability of visa approval or any other government decision.' }
    ]
  });
}

export function renderContactPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Contact / Feedback',
    sections: [
      { heading: 'Feedback', body: 'This build does not yet have a configured email or support ticketing backend. Once deployed with a real backend, this page will provide a working feedback form; until then, treat any "Send" action here as not yet connected to a live inbox.' }
    ]
  });
}

export function renderSignInPlaceholderPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Sign In',
    sections: [
      { heading: 'Authentication requires a configured backend', body: 'Sign-in uses Supabase email magic links / OTP. This deployment has not been connected to a live Supabase project, so authentication is not active yet — see docs/deployment.md for the setup steps a project operator needs to complete.' },
      { heading: 'Try the demo instead', body: 'A fictional demo workspace (no real data, no account needed) will be available from the homepage once the demo-mode dashboards are enabled in this build.' }
    ]
  });
}
