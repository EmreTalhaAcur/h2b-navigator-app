import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';

export function renderNotFoundPage(mountEl) {
  const body = h('div', { class: 'container', style: 'padding: 4rem 0; text-align: center;' }, [
    h('h1', {}, 'Page not found'),
    h('p', {}, 'The page you were looking for does not exist.'),
    h('a', { href: '#/', class: 'btn btn-primary' }, 'Go home')
  ]);
  renderPublicLayout(mountEl, 'Page not found', body);
}
