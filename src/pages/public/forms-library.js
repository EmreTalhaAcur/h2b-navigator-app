import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { governmentForms } from '../../data/forms.js';

const FILLABLE_FORM_ROUTES = {
  'ETA-9141': '/eta9141-workspace',
  'ETA-9142B': '/eta9142b-workspace',
  'ETA-9165': '/eta9165-workspace',
  'I-129': '/i129-workspace',
  'I-907': '/i907-workspace'
};

const TYPE_LABEL = {
  employer_filed: 'Form employers complete',
  worker_filed: 'Form workers complete',
  government_notice: 'Notice the government issues (not a form you fill out)'
};

export function renderFormsLibraryPage(mountEl) {
  const search = h('input', { type: 'search', placeholder: 'Search by form number or name…', 'aria-label': 'Search forms' });
  const list = h('div', { class: 'card-stack', style: 'margin-top: 1.5rem' });

  function renderList(filter = '') {
    list.innerHTML = '';
    const f = filter.trim().toLowerCase();
    const filtered = governmentForms.filter(
      (form) => !f || form.formNumber.toLowerCase().includes(f) || form.name.toLowerCase().includes(f)
    );
    if (filtered.length === 0) {
      list.append(h('p', { class: 'field-hint' }, 'No forms match that search.'));
      return;
    }
    for (const form of filtered) {
      list.append(
        h('div', { class: 'card' }, [
          h('div', { style: 'display:flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;' }, [
            h('h3', { style: 'margin: 0' }, `${form.formNumber} — ${form.name}`),
            h('span', { class: `badge ${form.type === 'government_notice' ? 'badge-warning' : 'badge-info'}` }, TYPE_LABEL[form.type])
          ]),
          h('p', {}, form.purpose),
          h('table', {}, [
            h('tbody', {}, [
              h('tr', {}, [h('th', {}, 'Agency'), h('td', {}, form.agency)]),
              h('tr', {}, [h('th', {}, 'Responsible party'), h('td', {}, form.responsibleParty)]),
              h('tr', {}, [h('th', {}, 'When required'), h('td', {}, form.whenRequired)])
            ])
          ]),
          h('div', { style: 'display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;' }, [
            h('a', { href: form.portalUrl, target: '_blank', rel: 'noopener', class: 'btn btn-secondary' }, 'Open official page'),
            form.pdfUrl
              ? h('a', { href: form.pdfUrl, target: '_blank', rel: 'noopener', class: 'btn btn-primary' }, 'Download PDF')
              : h('span', { class: 'badge badge-neutral' }, 'No downloadable PDF'),
            h('a', { href: `#/roadmap/${form.relatedStage}` }, 'See related roadmap stage →'),
            FILLABLE_FORM_ROUTES[form.formNumber]
              ? h('a', { href: `#${FILLABLE_FORM_ROUTES[form.formNumber]}`, class: 'btn btn-accent' }, 'Fill this form in H2B Navigator →')
              : null
          ])
        ])
      );
    }
  }

  search.addEventListener('input', (e) => renderList(e.target.value));

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, 'Government Forms Library'),
    h('p', { class: 'field-hint' }, 'Forms employers and workers complete, and notices the government issues, clearly distinguished. Always use the current official edition linked here — this app never auto-fills or submits a government form.'),
    h('div', { class: 'field' }, [h('label', { for: 'forms-search' }, 'Search'), search]),
    list
  ]);

  renderPublicLayout(mountEl, 'Government Forms Library', body);
  renderList();
}
