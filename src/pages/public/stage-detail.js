import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { getStage, roadmapStages } from '../../data/roadmap.js';
import { getSource } from '../../data/sources.js';
import { getStageStatus, setStageStatus, getChecklist, setChecklistItem, addNote } from '../../services/personal-state.service.js';

const STATUS_LABEL = {
  not_started: 'Not started',
  ready_to_start: 'Ready to start',
  in_progress: 'In progress',
  completed: 'Completed',
  not_applicable: 'Not applicable',
  cancelled: 'Cancelled'
};

export function renderStageDetailPage(mountEl, params) {
  const stage = getStage(params.key);
  if (!stage) {
    renderPublicLayout(mountEl, 'Stage not found', h('div', { class: 'container', style: 'padding:3rem 0' }, h('p', {}, 'Unknown roadmap stage.')));
    return;
  }

  const container = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' });

  function renderAll() {
    container.innerHTML = '';
    const status = getStageStatus(stage.key);

    const verificationBadge = stage.lastVerifiedDate
      ? h('span', { class: 'badge badge-success' }, `Verified ${stage.lastVerifiedDate}`)
      : h('span', { class: 'badge badge-warning' }, 'Verification required');

    container.append(
      h('a', { href: '#/roadmap', class: 'field-hint' }, '← Back to the full roadmap'),
      h('h1', { style: 'margin-top: 1rem' }, `Stage ${stage.order}: ${stage.title}`),
      h('p', {}, [
        verificationBadge,
        h('span', { class: 'badge badge-neutral', style: 'margin-left:0.5rem' }, `Responsible: ${stage.responsible}`),
        h('span', { class: `badge ${status === 'completed' ? 'badge-success' : 'badge-info'}`, style: 'margin-left:0.5rem' }, STATUS_LABEL[status] ?? status)
      ]),

      section('A. What is this step?', [h('p', {}, stage.summary)]),
      section('B. What do I need before starting?', [interactiveChecklist(stage.key, 'prereq', stage.prerequisites, 'None — this is a starting stage.', renderAll)]),
      section('C. What information do I need?', [interactiveChecklist(stage.key, 'info', stage.requiredInfo, 'None specifically required.', renderAll)]),
      section('D. Where do I do this?', [
        stage.officialPortal
          ? h('a', { href: stage.officialPortal.url, target: '_blank', rel: 'noopener', class: 'btn btn-primary' }, `Open ${stage.officialPortal.label}`)
          : h('p', { class: 'field-hint' }, 'No single official portal applies to this step.')
      ]),
      section('E. How do I complete this?', [h('ol', { class: 'checklist' }, stage.instructions.map((i) => h('li', {}, i)))]),
      section('F. What should I expect afterward?', [
        h('p', {}, stage.nextStage ? `Once complete, the next step is: "${getStage(stage.nextStage)?.title ?? stage.nextStage}".` : 'This is the final stage of the roadmap.')
      ]),
      section('G. When is this due?', [
        stage.regulatoryDeadlines.length > 0
          ? h('ul', { class: 'checklist' }, stage.regulatoryDeadlines.map((d) => h('li', {}, [h('span', { class: 'badge badge-error' }, 'Regulatory'), ' ' + d])))
          : h('p', { class: 'field-hint' }, 'No fixed regulatory deadline for this step; see the Timeline Calculator for planning estimates.'),
        stage.processingTimeInfo ? h('p', { class: 'field-hint' }, stage.processingTimeInfo) : null
      ]),
      section('H. Common mistakes', [checklist(stage.commonMistakes, 'None noted.')]),
      section('I. Completion checklist', [h('p', {}, stage.completionCriteria)]),
      section('J. Record completion', [renderCompletionControl(stage, status, renderAll)]),

      stage.verificationNote ? h('div', { class: 'alert alert-warning', style: 'margin-top: 2rem' }, h('p', { style: 'margin:0' }, stage.verificationNote)) : null,

      h('section', { style: 'margin-top: 2rem' }, [
        h('h2', {}, 'Official sources'),
        h('ul', {}, stage.officialCitations.map((id) => {
          const src = getSource(id);
          return src ? h('li', {}, h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.title)) : null;
        }))
      ])
    );
  }

  renderAll();
  renderPublicLayout(mountEl, stage.title, container);
}

function renderCompletionControl(stage, status, rerender) {
  const noteInput = h('textarea', { rows: '2', placeholder: 'Optional note — do not enter sensitive information (passport numbers, dates of birth, etc.)' });
  const dateLabel = h('span', { class: 'field-hint' }, status === 'completed' ? 'Marked completed.' : 'Not yet marked completed.');

  return h('div', { class: 'card' }, [
    dateLabel,
    h('div', { class: 'field', style: 'margin-top: 0.75rem;' }, [h('label', {}, 'Note (optional, kept only in this browser)'), noteInput]),
    h('div', { style: 'display:flex; gap:0.5rem; flex-wrap:wrap; margin-top: 0.5rem;' }, [
      h('button', {
        class: 'btn btn-accent',
        onClick: () => { setStageStatus(stage.key, 'completed', { note: noteInput.value || null }); rerender(); }
      }, 'Mark as Completed'),
      h('button', {
        class: 'btn btn-secondary',
        onClick: () => { setStageStatus(stage.key, 'not_applicable', { note: noteInput.value || null }); rerender(); }
      }, 'Mark as Not Applicable'),
      status === 'completed'
        ? h('button', {
            class: 'btn btn-ghost',
            onClick: () => { setStageStatus(stage.key, 'not_started'); rerender(); }
          }, 'Reopen')
        : null,
      h('button', {
        class: 'btn btn-ghost',
        onClick: () => { if (noteInput.value.trim()) { addNote(`[${stage.title}] ${noteInput.value.trim()}`); noteInput.value = ''; rerender(); } }
      }, 'Add Note')
    ])
  ]);
}

function section(heading, children) {
  return h('section', { class: 'stage-section' }, [h('h3', {}, heading), ...children]);
}

function checklist(items, emptyText) {
  if (!items || items.length === 0) return h('p', { class: 'field-hint' }, emptyText);
  return h('ul', { class: 'checklist' }, items.map((i) => h('li', {}, [h('input', { type: 'checkbox', disabled: true }), h('span', {}, i)])));
}

function interactiveChecklist(stageKey, prefix, items, emptyText, rerender) {
  if (!items || items.length === 0) return h('p', { class: 'field-hint' }, emptyText);
  const saved = getChecklist(stageKey);
  return h('ul', { class: 'checklist' }, items.map((item, i) => {
    const itemKey = `${prefix}-${i}`;
    const checked = Boolean(saved[itemKey]);
    const id = `${stageKey}-${itemKey}`;
    return h('li', {}, [
      h('input', {
        type: 'checkbox',
        id,
        checked,
        onChange: (e) => { setChecklistItem(stageKey, itemKey, e.target.checked); rerender(); }
      }),
      h('label', { for: id, style: 'margin: 0;' }, item)
    ]);
  }));
}

export { roadmapStages };
