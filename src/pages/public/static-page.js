import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';

/**
 * Renders a simple content page from a { title, intro, sections: [{heading, body}] } shape.
 * `body` may be a string, an array of strings (rendered as paragraphs), or an array of DOM nodes.
 */
export function renderStaticPage(mountEl, { title, intro, sections = [] }) {
  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 760px;' }, [
    h('h1', {}, title),
    intro ? h('p', { class: 'field-hint' }, intro) : null,
    ...sections.map((s) =>
      h('section', { style: 'margin-top: 2rem' }, [
        s.heading ? h('h2', {}, s.heading) : null,
        ...(Array.isArray(s.body) ? s.body.map((line) => (typeof line === 'string' ? h('p', {}, line) : line)) : [h('p', {}, s.body)])
      ])
    )
  ]);
  renderPublicLayout(mountEl, title, body);
}
