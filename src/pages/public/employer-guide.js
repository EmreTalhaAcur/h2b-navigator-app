import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { roadmapStages, RESPONSIBLE } from '../../data/roadmap.js';

export function renderEmployerGuidePage(mountEl) {
  const employerRelevant = roadmapStages.filter((s) => s.responsible !== RESPONSIBLE.WORKER);

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, 'Employer Guide'),
    h('p', { class: 'field-hint' }, 'The complete H-2B process for employers, in plain English, from reviewing a previous case through end of employment. Every acronym is defined the first time it appears on each stage\'s page.'),
    h('div', { class: 'alert alert-info' }, h('p', { style: 'margin: 0' }, 'H2B Navigator does not submit any of these forms for you. It explains each step and links to the official government portal.')),
    h('ol', { class: 'card-stack', style: 'list-style:none; padding:0; margin-top: 1.5rem;' }, employerRelevant.map((s) =>
      h('li', { class: 'card' }, [
        h('div', { style: 'display:flex; justify-content: space-between; align-items: baseline; gap: 1rem; flex-wrap: wrap;' }, [
          h('h3', { style: 'margin: 0' }, `${s.order}. ${s.title}`),
          h('span', { class: 'badge badge-neutral' }, s.responsible)
        ]),
        h('p', {}, s.summary),
        h('a', { href: `#/roadmap/${s.key}` }, 'View full instructions →')
      ])
    ))
  ]);

  renderPublicLayout(mountEl, 'Employer Guide', body);
}
