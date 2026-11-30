import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { roadmapStages, RESPONSIBLE } from '../../data/roadmap.js';

export function renderWorkerGuidePage(mountEl) {
  const workerRelevant = roadmapStages.filter((s) => s.responsible !== RESPONSIBLE.EMPLOYER);

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, 'Worker Guide'),
    h('p', { class: 'field-hint' }, 'What to expect once an employer begins sponsoring you, through DS-160, the visa interview, arrival, and employment. This guide explains the difference between a labor certification, a USCIS petition approval, a visa, and admission — five separate things, not one.'),
    h('div', { class: 'alert alert-info' }, h('p', { style: 'margin: 0' }, 'This platform never collects your DS-160 answers, passport number, or other sensitive identifiers.')),
    h('ol', { class: 'card-stack', style: 'list-style:none; padding:0; margin-top: 1.5rem;' }, workerRelevant.map((s) =>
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

  renderPublicLayout(mountEl, 'Worker Guide', body);
}
