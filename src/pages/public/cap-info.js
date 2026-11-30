import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { getSource } from '../../data/sources.js';

export function renderCapInfoPage(mountEl) {
  const src = getSource('src-uscis-cap-count');

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 760px;' }, [
    h('h1', {}, 'H-2B Cap Information'),
    h('div', { class: 'card' }, [
      h('table', {}, h('tbody', {}, [
        h('tr', {}, [h('th', {}, 'Statutory annual cap'), h('td', {}, '66,000')]),
        h('tr', {}, [h('th', {}, 'First-half allocation (Oct 1–Mar 31 starts)'), h('td', {}, '33,000')]),
        h('tr', {}, [h('th', {}, 'Second-half allocation (Apr 1–Sep 30 starts)'), h('td', {}, '33,000')]),
        h('tr', {}, [h('th', {}, 'Supplemental allocations'), h('td', {}, [h('span', { class: 'badge badge-warning' }, 'Not guaranteed'), ' — FY2026 had a one-time supplemental allocation of 64,716; do not assume this recurs.'])]),
        h('tr', {}, [h('th', {}, 'Verification status'), h('td', {}, h('span', { class: 'badge badge-success' }, `Verified ${src?.lastVerifiedAt}`))])
      ]))
    ]),
    h('div', { class: 'alert alert-warning', style: 'margin-top: 1.5rem' }, h('p', { style: 'margin: 0' }, 'Cap status changes continuously as petitions are received. Always check the live USCIS cap-count page before relying on availability for a specific filing.')),
    h('p', { style: 'margin-top: 1.5rem' }, h('a', { href: src?.url, target: '_blank', rel: 'noopener', class: 'btn btn-primary' }, 'Check live cap status at USCIS'))
  ]);

  renderPublicLayout(mountEl, 'H-2B Cap Information', body);
}
