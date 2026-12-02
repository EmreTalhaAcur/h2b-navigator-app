import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { api } from '../../services/api-client.js';
import { governmentForms } from '../../data/forms.js';

const APPROVAL_BADGE = {
  approved: 'badge-success',
  pending_renewal: 'badge-warning',
  expired: 'badge-error',
  unknown: 'badge-neutral'
};

export function renderFormVersionCenterPage(mountEl) {
  const container = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 900px;' }, [
    h('h1', {}, 'Government Form Version Center'),
    h('p', { class: 'field-hint' }, 'A printed expiration date on a government form does not, by itself, mean the form is invalid — OMB approval renewals often keep a form valid past the printed date. This page shows both facts separately rather than conflating them.'),
    h('div', { id: 'form-version-body' }, h('p', { class: 'field-hint' }, 'Loading…'))
  ]);
  renderPublicLayout(mountEl, 'Form Version Center', container);
  loadAndRender(container.querySelector('#form-version-body'));
}

async function loadAndRender(body) {
  const result = await api.getFormVersions();
  body.innerHTML = '';

  const trackedByNumber = Object.fromEntries((result.ok ? result.data : []).map((f) => [f.form_number, f]));

  body.append(
    h('div', { class: 'card-stack' }, governmentForms.map((form) => {
      const tracked = trackedByNumber[form.formNumber];
      return h('div', { class: 'card' }, [
        h('div', { style: 'display:flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;' }, [
          h('h3', { style: 'margin: 0' }, `${form.formNumber} — ${form.name}`),
          tracked
            ? h('span', { class: `badge ${APPROVAL_BADGE[tracked.omb_approval_status] ?? 'badge-neutral'}` }, `OMB: ${tracked.omb_approval_status}`)
            : h('span', { class: 'badge badge-neutral' }, 'Not tracked yet')
        ]),
        h('table', {}, h('tbody', {}, [
          h('tr', {}, [h('th', {}, 'OMB control number'), h('td', {}, tracked?.omb_control_number ?? 'Verification required')]),
          h('tr', {}, [h('th', {}, 'Printed expiration date'), h('td', {}, tracked?.printed_expiration_date ?? 'Verification required')]),
          h('tr', {}, [h('th', {}, 'Last verified'), h('td', {}, tracked?.last_verified_at ?? 'Not yet verified')])
        ])),
        !result.ok
          ? h('p', { class: 'field-hint' }, 'Live tracking data unavailable right now — showing static reference info only.')
          : null,
        h('a', { href: form.portalUrl, target: '_blank', rel: 'noopener' }, 'Open official page →')
      ]);
    }))
  );
}
