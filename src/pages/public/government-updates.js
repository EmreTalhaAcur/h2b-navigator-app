import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { api } from '../../services/api-client.js';

const CATEGORY_LABEL = {
  dol_flag: 'DOL / FLAG',
  omb_reginfo: 'OMB / Reginfo',
  uscis: 'USCIS',
  federal_register: 'Federal Register',
  other: 'Other official sources'
};

const PARSING_BADGE = {
  parsed: 'badge-success',
  partial: 'badge-info',
  unparsed: 'badge-neutral',
  failed: 'badge-error'
};

export function renderGovernmentUpdatesPage(mountEl) {
  const container = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 900px;' }, [
    h('h1', {}, 'Government Updates'),
    h('p', { class: 'field-hint' }, 'Live monitoring of official government pages, checked automatically once per day. "Changed" means the page\'s visible text differs from the last check — it does not mean this app understood what changed, only that something did.'),
    h('div', { id: 'gov-updates-body' }, h('p', { class: 'field-hint' }, 'Loading…'))
  ]);

  renderPublicLayout(mountEl, 'Government Updates', container);
  loadAndRender(container.querySelector('#gov-updates-body'));
}

async function loadAndRender(body) {
  const result = await api.getSources();
  body.innerHTML = '';

  if (!result.ok || !Array.isArray(result.data)) {
    body.append(
      h('div', { class: 'alert alert-warning' }, [
        h('p', { style: 'margin: 0' }, 'The monitoring backend is not reachable right now (it may not be deployed/connected yet, or this is a local dev session without the API). No fabricated data is shown — try again once the backend is live.')
      ])
    );
    return;
  }

  if (result.data.length === 0) {
    body.append(h('p', { class: 'field-hint' }, 'No sources configured yet.'));
    return;
  }

  const byCategory = {};
  for (const source of result.data) {
    (byCategory[source.category] ??= []).push(source);
  }

  for (const [category, sources] of Object.entries(byCategory)) {
    body.append(h('h2', { style: 'margin-top: 2rem' }, CATEGORY_LABEL[category] ?? category));
    body.append(
      h('div', { class: 'card-stack' }, sources.map((source) => renderSourceCard(source)))
    );
  }
}

function renderSourceCard(source) {
  const snap = source.latestSnapshot;
  return h('div', { class: 'card' }, [
    h('div', { style: 'display:flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;' }, [
      h('h3', { style: 'margin: 0' }, source.title),
      snap
        ? h('span', { class: `badge ${PARSING_BADGE[snap.parsing_status] ?? 'badge-neutral'}` }, snap.parsing_status)
        : h('span', { class: 'badge badge-neutral' }, 'never checked')
    ]),
    h('p', { class: 'field-hint' }, [
      'Agency: ', source.agency,
      snap ? ` — Last checked: ${new Date(snap.checked_at).toLocaleString()}` : ' — not yet checked'
    ]),
    snap && !snap.fetch_success
      ? h('div', { class: 'alert alert-error', style: 'margin: 0.5rem 0' }, h('p', { style: 'margin:0' }, `Last check failed: ${snap.error_message ?? 'unknown error'}`))
      : null,
    source.recentUpdates.length > 0
      ? h('ul', { class: 'checklist' }, source.recentUpdates.map((u) =>
          h('li', {}, `${new Date(u.detected_at).toLocaleDateString()} — ${u.change_summary}`)
        ))
      : h('p', { class: 'field-hint' }, 'No changes detected yet.'),
    h('a', { href: source.url, target: '_blank', rel: 'noopener' }, 'Open official page →')
  ]);
}
