import { h } from '../utils/dom.js';
import { t, getStoredLocale, setStoredLocale, SUPPORTED_LOCALES } from '../i18n/index.js';
import { navigate } from '../router.js';

const NAV_ITEMS = [
  { path: '/', key: 'nav.home' },
  { path: '/what-is-h2b', key: 'nav.whatIsH2b' },
  { path: '/employer-guide', key: 'nav.employerGuide' },
  { path: '/worker-guide', key: 'nav.workerGuide' },
  { path: '/timeline-calculator', key: 'nav.timelineCalculator' },
  { path: '/eligibility-checker', key: 'nav.eligibilityChecker' },
  { path: '/cap-info', key: 'nav.capInfo' },
  { path: '/forms-library', key: 'nav.forms' },
  { path: '/worker-rights', key: 'nav.workerRights' },
  { path: '/processing-times', key: 'nav.processingTimes' },
  { path: '/faq', key: 'nav.faq' },
  { path: '/about', key: 'nav.about' }
];

export function renderPublicLayout(mountEl, pageTitle, bodyEl) {
  const locale = getStoredLocale();
  const path = window.location.hash.slice(1) || '/';

  document.title = `${pageTitle} — H2B Navigator`;

  const header = h('header', { class: 'site-header' }, [
    h('div', { class: 'container site-header-inner' }, [
      h('a', { href: '#/', class: 'brand' }, [
        h('span', { 'aria-hidden': 'true' }, '🧭'),
        h('span', {}, t('app.name', locale))
      ]),
      h('button', {
        class: 'nav-toggle',
        'aria-label': 'Toggle navigation menu',
        'aria-expanded': 'false',
        onClick: (e) => {
          const nav = header.querySelector('.main-nav');
          const expanded = nav.classList.toggle('open');
          e.currentTarget.setAttribute('aria-expanded', String(expanded));
        }
      }, '☰'),
      h('nav', { class: 'main-nav', 'aria-label': 'Primary' }, [
        ...NAV_ITEMS.map((item) =>
          h('a', {
            href: `#${item.path}`,
            'aria-current': path === item.path ? 'page' : null
          }, t(item.key, locale))
        ),
        h('select', {
          'aria-label': t('nav.language', locale),
          onChange: (e) => {
            setStoredLocale(e.target.value);
            window.location.reload();
          }
        }, SUPPORTED_LOCALES.map((loc) => h('option', { value: loc, selected: loc === locale || null }, loc.toUpperCase()))),
        h('a', { href: '#/sign-in', class: 'btn btn-primary' }, t('nav.signIn', locale))
      ])
    ])
  ]);

  const main = h('main', { id: 'main-content', tabindex: '-1' }, [bodyEl]);

  const footer = h('footer', { class: 'site-footer' }, [
    h('div', { class: 'container' }, [
      h('div', { class: 'footer-links' }, [
        h('a', { href: '#/privacy' }, t('footer.privacy', locale)),
        h('a', { href: '#/terms' }, t('footer.terms', locale)),
        h('a', { href: '#/disclaimer' }, t('footer.disclaimer', locale)),
        h('a', { href: '#/contact' }, t('footer.contact', locale))
      ]),
      h('p', {}, t('footer.copyright', locale))
    ])
  ]);

  mountEl.append(header, main, footer);
}

export { navigate };
