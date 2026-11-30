import { h } from '../../utils/dom.js';
import { getStoredLocale } from '../../i18n/index.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { faqs, FAQ_CATEGORIES } from '../../data/faq.js';
import { getSource } from '../../data/sources.js';

function categoryLabel(cat) {
  return cat.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function renderFaqPage(mountEl) {
  const locale = getStoredLocale();
  const isTr = locale === 'tr';

  const items = FAQ_CATEGORIES.flatMap((cat) => {
    const entries = faqs.filter((f) => f.category === cat);
    if (entries.length === 0) return [];
    return [
      h('h3', { style: 'margin-top: 2rem' }, categoryLabel(cat)),
      ...entries.map((f) => {
        const panelId = `faq-panel-${f.id}`;
        const panel = h('div', { id: panelId, class: 'accordion-panel', hidden: true }, [
          h('p', {}, isTr ? f.aTr : f.a),
          f.sourceIds.length > 0
            ? h('p', { class: 'field-hint' }, [
                'Sources: ',
                ...f.sourceIds.flatMap((id, i) => {
                  const src = getSource(id);
                  if (!src) return [];
                  return [i > 0 ? ', ' : '', h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.title)];
                })
              ])
            : null
        ]);
        const trigger = h('button', {
          class: 'accordion-trigger',
          'aria-expanded': 'false',
          'aria-controls': panelId,
          onClick: (e) => {
            const expanded = panel.hasAttribute('hidden');
            panel.hidden = !expanded;
            e.currentTarget.setAttribute('aria-expanded', String(expanded));
          }
        }, [h('span', {}, isTr ? f.qTr : f.q), h('span', { 'aria-hidden': 'true' }, '+')]);
        return h('div', { class: 'accordion-item' }, [trigger, panel]);
      })
    ];
  });

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem' }, [
    h('h1', {}, isTr ? 'Sıkça Sorulan Sorular' : 'Frequently Asked Questions'),
    h('p', { class: 'field-hint' }, `${faqs.length} questions, organized by category. Answers link to the official sources they rely on.`),
    h('div', {}, items)
  ]);

  renderPublicLayout(mountEl, 'FAQ', body);
}
