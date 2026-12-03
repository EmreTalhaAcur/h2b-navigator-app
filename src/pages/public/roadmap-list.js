import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { roadmapStages } from '../../data/roadmap.js';
import { getStageStatus } from '../../services/personal-state.service.js';

const STATUS_BADGE = {
  not_started: 'badge-neutral',
  completed: 'badge-success',
  not_applicable: 'badge-neutral',
  cancelled: 'badge-neutral'
};

const STATUS_LABEL = {
  not_started: 'Not started',
  completed: 'Completed',
  not_applicable: 'Not applicable',
  cancelled: 'Cancelled'
};

export function renderRoadmapListPage(mountEl) {
  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, 'Full Roadmap'),
    h('p', { class: 'field-hint' }, 'All 25 stages, from reviewing any previous case through end of employment — each with the full A–J step-by-step breakdown. Your own progress on each stage is tracked on your Dashboard and saved only in this browser.'),
    h('div', { class: 'alert alert-info' }, h('p', { style: 'margin: 0' }, 'This guide does not submit any of these forms for you. It explains each step and links to the official government portal.')),
    h('ol', { class: 'card-stack', style: 'list-style:none; padding:0; margin-top: 1.5rem;' }, roadmapStages.map((s) => {
      const status = getStageStatus(s.key);
      return h('li', { class: 'card' }, [
        h('div', { style: 'display:flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap;' }, [
          h('h3', { style: 'margin: 0' }, `${s.order}. ${s.title}`),
          h('div', { style: 'display:flex; gap:0.4rem;' }, [
            h('span', { class: 'badge badge-neutral' }, s.responsible),
            h('span', { class: `badge ${STATUS_BADGE[status] ?? 'badge-neutral'}` }, STATUS_LABEL[status] ?? status)
          ])
        ]),
        h('p', {}, s.summary),
        h('a', { href: `#/roadmap/${s.key}` }, 'View full instructions →')
      ]);
    })),
    h('section', { style: 'margin-top: 2rem' }, [
      h('h2', {}, 'More resources'),
      h('ul', {}, [
        h('li', {}, h('a', { href: '#/what-is-h2b' }, 'What is H-2B?')),
        h('li', {}, h('a', { href: '#/cap-info' }, 'H-2B Cap Information')),
        h('li', {}, h('a', { href: '#/processing-times' }, 'Processing Times')),
        h('li', {}, h('a', { href: '#/eligibility-checker' }, 'Eligibility Checker')),
        h('li', {}, h('a', { href: '#/eta9141-workspace' }, 'ETA-9141 Preparation Workspace (fill the real PDF)')),
        h('li', {}, h('a', { href: '#/eta9142b-workspace' }, 'ETA-9142B Preparation Workspace (fill the real PDF)')),
        h('li', {}, h('a', { href: '#/eta9165-workspace' }, 'ETA-9165 Preparation Workspace (fill the real PDF, only if using a private wage survey)')),
        h('li', {}, h('a', { href: '#/i129-workspace' }, 'I-129 Preparation Workspace (fill the real PDF)')),
        h('li', {}, h('a', { href: '#/i907-workspace' }, 'I-907 Preparation Workspace (fill the real PDF, optional premium processing)')),
        h('li', {}, h('a', { href: '#/government-updates' }, 'Government Updates (live monitoring)')),
        h('li', {}, h('a', { href: '#/form-version-center' }, 'Form Version Center')),
        h('li', {}, h('a', { href: '#/daily-reports' }, 'Daily Reports'))
      ])
    ])
  ]);

  renderPublicLayout(mountEl, 'Full Roadmap', body);
}
