import { h } from '../../utils/dom.js';
import { t, getStoredLocale } from '../../i18n/index.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { roadmapStages } from '../../data/roadmap.js';

export function renderHomePage(mountEl) {
  const locale = getStoredLocale();

  const hero = h('section', { class: 'hero' }, [
    h('div', { class: 'container' }, [
      h('h1', {}, t('home.hero.title', locale)),
      h('p', {}, t('home.hero.subtitle', locale)),
      h('div', { class: 'hero-actions' }, [
        h('a', { href: '#/employer-guide', class: 'btn btn-accent' }, t('home.cta.employer', locale)),
        h('a', { href: '#/worker-guide', class: 'btn btn-secondary' }, t('home.cta.worker', locale)),
        h('a', { href: '#/timeline-calculator', class: 'btn btn-secondary' }, t('home.cta.calculate', locale))
      ])
    ])
  ]);

  const whatIs = h('section', { class: 'container', style: 'padding: 3rem 0' }, [
    h('h2', {}, t('home.section.whatIsH2b.title', locale)),
    h('p', {}, t('home.section.whatIsH2b.body', locale))
  ]);

  const journeys = h('section', { class: 'container', style: 'padding-bottom: 3rem' }, [
    h('div', { class: 'grid grid-2' }, [
      h('div', { class: 'card' }, [
        h('h3', {}, t('home.section.employerJourney.title', locale)),
        h('ol', { class: 'checklist' }, roadmapStages.slice(0, 13).map((s) => h('li', {}, s.title)))
      ]),
      h('div', { class: 'card' }, [
        h('h3', {}, t('home.section.workerJourney.title', locale)),
        h('ol', { class: 'checklist' }, roadmapStages.slice(16).map((s) => h('li', {}, s.title)))
      ])
    ])
  ]);

  const disclaimer = h('section', { class: 'container', style: 'padding-bottom: 4rem' }, [
    h('div', { class: 'alert alert-info', role: 'note' }, [
      h('div', {}, [
        h('h3', { style: 'margin-bottom: 0.4rem' }, t('home.section.disclaimer.title', locale)),
        h('p', { style: 'margin: 0' }, t('home.section.disclaimer.body', locale))
      ])
    ])
  ]);

  const body = h('div', {}, [hero, whatIs, journeys, disclaimer]);
  renderPublicLayout(mountEl, 'Home', body);
}
