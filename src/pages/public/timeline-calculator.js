import { h } from '../../utils/dom.js';
import { t, getStoredLocale } from '../../i18n/index.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { buildTimeline } from '../../services/timeline.service.js';
import { formatDisplayDate } from '../../utils/dates.js';

const CLASSIFICATION_BADGE = {
  regulatory_deadline: 'badge-error',
  agency_processing_target: 'badge-warning',
  historical_observation: 'badge-neutral',
  planning_estimate: 'badge-info',
  user_entered: 'badge-success',
  actual_recorded_event: 'badge-success'
};

export function renderTimelineCalculatorPage(mountEl) {
  const locale = getStoredLocale();

  let lastResult = null;

  const startInput = h('input', { type: 'date', id: 'tc-start', value: '2027-06-01', required: true });
  const endInput = h('input', { type: 'date', id: 'tc-end', value: '2027-10-31' });
  const arrivalInput = h('input', { type: 'date', id: 'tc-arrival', value: '2027-05-28' });
  const scenarioSelect = h('select', { id: 'tc-scenario' }, [
    h('option', { value: 'optimistic' }, t('timeline.scenario.optimistic', locale)),
    h('option', { value: 'standard', selected: true }, t('timeline.scenario.standard', locale)),
    h('option', { value: 'delayed' }, t('timeline.scenario.delayed', locale))
  ]);
  const premiumCheckbox = h('input', { type: 'checkbox', id: 'tc-premium' });
  const errorBox = h('div', { class: 'field-error', role: 'alert' });
  const resultsBox = h('div', { id: 'tc-results' });

  function renderResults() {
    resultsBox.innerHTML = '';
    if (!lastResult) return;
    const { filingWindow, events, disclaimer } = lastResult;

    resultsBox.append(
      h('div', { class: 'alert alert-error', style: 'margin-bottom: 1.5rem' }, [
        h('div', {}, [
          h('strong', {}, t('timeline.filingWindow.title', locale) + ': '),
          `${formatDisplayDate(filingWindow.earliestFilingDate, locale === 'tr' ? 'tr-TR' : 'en-US')} — ${formatDisplayDate(filingWindow.latestFilingDate, locale === 'tr' ? 'tr-TR' : 'en-US')}`,
          h('div', { class: 'field-hint', style: 'margin-top: 0.4rem' }, filingWindow.note)
        ])
      ])
    );

    const table = h('div', { class: 'table-scroll' }, [
      h('table', {}, [
        h('thead', {}, h('tr', {}, [h('th', {}, 'Date'), h('th', {}, 'Event'), h('th', {}, 'Classification')])),
        h('tbody', {}, events.map((ev) => h('tr', {}, [
          h('td', {}, formatDisplayDate(ev.date, locale === 'tr' ? 'tr-TR' : 'en-US')),
          h('td', {}, ev.label),
          h('td', {}, h('span', { class: `badge ${CLASSIFICATION_BADGE[ev.classification]}` }, t(`classification.${ev.classification}`, locale)))
        ])))
      ])
    ]);

    resultsBox.append(table, h('p', { class: 'field-hint', style: 'margin-top: 1rem' }, disclaimer));
  }

  function recalculate() {
    errorBox.textContent = '';
    try {
      lastResult = buildTimeline({
        employmentStartDate: startInput.value,
        employmentEndDate: endInput.value || undefined,
        targetArrivalDate: arrivalInput.value || undefined,
        scenario: scenarioSelect.value,
        premiumProcessing: premiumCheckbox.checked
      });
      renderResults();
    } catch (err) {
      lastResult = null;
      resultsBox.innerHTML = '';
      errorBox.textContent = err.message;
    }
  }

  const form = h('form', {
    class: 'card',
    onSubmit: (e) => { e.preventDefault(); recalculate(); }
  }, [
    h('div', { class: 'grid grid-3' }, [
      h('div', { class: 'field' }, [h('label', { for: 'tc-start' }, t('timeline.employmentStart', locale)), startInput]),
      h('div', { class: 'field' }, [h('label', { for: 'tc-end' }, t('timeline.employmentEnd', locale)), endInput]),
      h('div', { class: 'field' }, [h('label', { for: 'tc-arrival' }, t('timeline.targetArrival', locale)), arrivalInput])
    ]),
    h('div', { class: 'grid grid-2' }, [
      h('div', { class: 'field' }, [h('label', { for: 'tc-scenario' }, 'Scenario'), scenarioSelect]),
      h('div', { class: 'field', style: 'flex-direction: row; align-items: center; gap: 0.5rem;' }, [
        premiumCheckbox,
        h('label', { for: 'tc-premium', style: 'margin: 0' }, t('timeline.premiumProcessing', locale))
      ])
    ]),
    errorBox,
    h('button', { type: 'submit', class: 'btn btn-primary' }, t('timeline.calculate', locale))
  ]);

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem' }, [
    h('h1', {}, t('timeline.title', locale)),
    h('p', { class: 'field-hint' }, 'Enter the planned employment start date to see the ordinary DOL filing window and a full planning timeline. All dates are calendar-day calculations; none of them are a guarantee of any outcome.'),
    form,
    resultsBox
  ]);

  renderPublicLayout(mountEl, t('timeline.title', locale), body);
  recalculate();
}
