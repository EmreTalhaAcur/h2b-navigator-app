import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';

const RECORDS = [
  { process: 'DOL prevailing wage (ETA-9141)', url: 'https://flag.dol.gov/processingtimes', note: 'Check the live FLAG processing-times page; varies by period.' },
  { process: 'DOL temporary labor certification (ETA-9142B)', url: 'https://flag.dol.gov/processingtimes', note: 'Check the live FLAG processing-times page.' },
  { process: 'USCIS petition processing (I-129, regular)', url: 'https://egov.uscis.gov/processing-times/', note: 'Varies by service center and classification.' },
  { process: 'USCIS premium processing (I-907)', url: 'https://www.uscis.gov/i-907', note: '15 business days adjudicative-action commitment for H-2B/R-1, verified 2026-11-30 — confirm current figure before relying on it.' },
  { process: 'Consular interview appointment wait', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html', note: 'Published estimate of the appointment queue, not guaranteed individual availability.' },
  { process: 'Administrative processing (post-interview)', url: 'https://travel.state.gov/', note: 'Not predictable; no maximum duration is promised by this platform.' }
];

export function renderProcessingTimesPage(mountEl) {
  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, 'Processing Times'),
    h('p', { class: 'field-hint' }, 'Each row links to the live official source. This app never adds multiple agency estimates together to produce a single guaranteed maximum timeline — see the Timeline Calculator for adjustable planning estimates instead.'),
    h('div', { class: 'table-scroll' }, [
      h('table', {}, [
        h('thead', {}, h('tr', {}, [h('th', {}, 'Process'), h('th', {}, 'Note'), h('th', {}, 'Source')])),
        h('tbody', {}, RECORDS.map((r) => h('tr', {}, [
          h('td', {}, r.process),
          h('td', {}, r.note),
          h('td', {}, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, 'Official source'))
        ])))
      ])
    ])
  ]);
  renderPublicLayout(mountEl, 'Processing Times', body);
}
