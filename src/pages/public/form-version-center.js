import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { api } from '../../services/api-client.js';
import { governmentForms } from '../../data/forms.js';

function dateOnly(isoOrDateString) {
  if (!isoOrDateString) return null;
  return String(isoOrDateString).slice(0, 10);
}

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
          h('tr', {}, [h('th', {}, 'Edition date'), h('td', {}, dateOnly(tracked?.edition_date) ?? 'Verification required')]),
          h('tr', {}, [h('th', {}, 'OMB control number'), h('td', {}, tracked?.omb_control_number ?? 'Verification required')]),
          h('tr', {}, [h('th', {}, 'Printed expiration date'), h('td', {}, dateOnly(tracked?.printed_expiration_date) ?? 'Verification required')]),
          h('tr', {}, [h('th', {}, 'Last verified'), h('td', {}, dateOnly(tracked?.last_verified_at) ?? 'Not yet verified')])
        ])),
        tracked?.omb_approval_status === 'pending_renewal'
          ? h('div', { class: 'alert alert-info', style: 'margin: 0.5rem 0' }, h('p', { style: 'margin: 0' },
              'The printed expiration date may have passed, but DOL/OMB has an active renewal in progress for this form\'s information collection — this does not by itself mean the form is invalid. Checked automatically once per day; status updates here when the renewal concludes.'
            ))
          : null,
        !result.ok
          ? h('p', { class: 'field-hint' }, 'Live tracking data unavailable right now — showing static reference info only.')
          : null,
        h('div', { style: 'display:flex; gap: 0.75rem; flex-wrap: wrap;' }, [
          h('a', { href: form.portalUrl, target: '_blank', rel: 'noopener' }, 'Open official page →'),
          tracked?.pdf_url ? h('a', { href: tracked.pdf_url, target: '_blank', rel: 'noopener' }, 'Open current PDF →') : null
        ])
      ]);
    }))
  );
}
