import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { getStage, roadmapStages } from '../../data/roadmap.js';
import { getSource } from '../../data/sources.js';

export function renderStageDetailPage(mountEl, params) {
  const stage = getStage(params.key);
  if (!stage) {
    renderPublicLayout(mountEl, 'Stage not found', h('div', { class: 'container', style: 'padding:3rem 0' }, h('p', {}, 'Unknown roadmap stage.')));
    return;
  }

  const verificationBadge = stage.lastVerifiedDate
    ? h('span', { class: 'badge badge-success' }, `Verified ${stage.lastVerifiedDate}`)
    : h('span', { class: 'badge badge-warning' }, 'Verification required');

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('a', { href: '#/employer-guide', class: 'field-hint' }, '← Back to the full roadmap'),
    h('h1', { style: 'margin-top: 1rem' }, `Stage ${stage.order}: ${stage.title}`),
    h('p', {}, [verificationBadge, h('span', { class: 'badge badge-neutral', style: 'margin-left:0.5rem' }, `Responsible: ${stage.responsible}`)]),

    section('A. What is this step?', [h('p', {}, stage.summary)]),
    section('B. What do I need before starting?', [checklist(stage.prerequisites, 'None — this is a starting stage.')]),
    section('C. What information do I need?', [checklist(stage.requiredInfo, 'None specifically required.')]),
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
    section('J. Record completion', [
      h('div', { class: 'card' }, [
        h('p', { class: 'field-hint' }, 'In the private workspace, this is where you record the completion date, status, and an optional note. Sign in and open a workspace to record real progress.'),
        h('div', { style: 'display:flex; gap:0.5rem; flex-wrap:wrap;' }, [
          h('a', { href: '#/sign-in', class: 'btn btn-secondary' }, 'Mark as Completed (sign in required)'),
          h('a', { href: '#/sign-in', class: 'btn btn-ghost' }, 'Request Help')
        ])
      ])
    ]),

    stage.verificationNote ? h('div', { class: 'alert alert-warning', style: 'margin-top: 2rem' }, h('p', { style: 'margin:0' }, stage.verificationNote)) : null,

    h('section', { style: 'margin-top: 2rem' }, [
      h('h2', {}, 'Official sources'),
      h('ul', {}, stage.officialCitations.map((id) => {
        const src = getSource(id);
        return src ? h('li', {}, h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.title)) : null;
      }))
    ])
  ]);

  renderPublicLayout(mountEl, stage.title, body);
}

function section(heading, children) {
  return h('section', { class: 'stage-section' }, [h('h3', {}, heading), ...children]);
}

function checklist(items, emptyText) {
  if (!items || items.length === 0) return h('p', { class: 'field-hint' }, emptyText);
  return h('ul', { class: 'checklist' }, items.map((i) => h('li', {}, [h('input', { type: 'checkbox', disabled: true }), h('span', {}, i)])));
}

export { roadmapStages };
