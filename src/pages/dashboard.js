import { h } from '../utils/dom.js';
import { t, getStoredLocale } from '../i18n/index.js';
import { renderPublicLayout } from '../layouts/public-layout.js';
import { roadmapStages } from '../data/roadmap.js';
import { getState, updateState, findNextActionableStage, calculateProgress, setStageStatus, resetAllData } from '../services/personal-state.service.js';
import { buildTimeline } from '../services/timeline.service.js';
import { evaluateRisks, RISK_SEVERITY } from '../services/risk.service.js';
import { formatDisplayDate, daysUntil, isValidISODate } from '../utils/dates.js';

const SEVERITY_BADGE = {
  [RISK_SEVERITY.INFORMATIONAL]: 'badge-neutral',
  [RISK_SEVERITY.LOW]: 'badge-info',
  [RISK_SEVERITY.MEDIUM]: 'badge-warning',
  [RISK_SEVERITY.HIGH]: 'badge-error',
  [RISK_SEVERITY.CRITICAL]: 'badge-error'
};

export function renderDashboardPage(mountEl) {
  const locale = getStoredLocale();
  const localeTag = locale === 'tr' ? 'tr-TR' : 'en-US';
  const container = h('div', { class: 'container', style: 'padding: 2rem 0 4rem; max-width: 900px;' });

  function renderAll() {
    container.innerHTML = '';
    const state = getState();
    const hasDates = isValidISODate(state.employmentStartDate);

    container.append(renderSetupCardIfNeeded(state, renderAll));

    if (hasDates) {
      container.append(renderOverview(state, locale, localeTag));
      container.append(renderNextAction(state, locale, renderAll));
      container.append(renderDeadlines(state, locale, localeTag));
      container.append(renderRisks(state));
    }

    container.append(renderDataControls(renderAll));
  }

  renderAll();
  renderPublicLayout(mountEl, locale === 'tr' ? 'Panelim' : 'My Dashboard', container);
}

function renderSetupCardIfNeeded(state, rerender) {
  const startInput = h('input', { type: 'date', value: state.employmentStartDate ?? '' });
  const endInput = h('input', { type: 'date', value: state.employmentEndDate ?? '' });
  const arrivalInput = h('input', { type: 'date', value: state.targetArrivalDate ?? '' });
  const wageInput = h('input', { type: 'number', min: '0', step: '0.01', value: state.proposedHourlyWage ?? '' });
  const hoursInput = h('input', { type: 'number', min: '0', step: '1', value: state.expectedWeeklyHours ?? '' });
  const stateSelect = h('select', {}, [
    h('option', { value: '' }, 'Select state…'),
    h('option', { value: 'NY', selected: state.worksiteState === 'NY' }, 'New York'),
    h('option', { value: 'OTHER', selected: state.worksiteState && state.worksiteState !== 'NY' }, 'Other')
  ]);
  const industrySelect = h('select', {}, [
    h('option', { value: '' }, 'Select industry…'),
    h('option', { value: 'hospitality', selected: state.industry === 'hospitality' }, 'Restaurant / Hospitality'),
    h('option', { value: 'other', selected: state.industry && state.industry !== 'hospitality' }, 'Other')
  ]);

  const form = h('form', {
    class: 'card',
    style: 'margin-bottom: 1.5rem;',
    onSubmit: (e) => {
      e.preventDefault();
      updateState({
        employmentStartDate: startInput.value || null,
        employmentEndDate: endInput.value || null,
        targetArrivalDate: arrivalInput.value || null,
        proposedHourlyWage: wageInput.value ? Number(wageInput.value) : null,
        expectedWeeklyHours: hoursInput.value ? Number(hoursInput.value) : null,
        worksiteState: stateSelect.value || null,
        industry: industrySelect.value || null
      });
      rerender();
    }
  }, [
    h('h2', {}, state.employmentStartDate ? 'Update your planning details' : 'Set up your H-2B plan'),
    h('p', { class: 'field-hint' }, 'All dates and figures are unconfirmed planning assumptions, editable any time. Nothing here is sent anywhere — it stays only in this browser.'),
    h('div', { class: 'grid grid-3' }, [
      h('div', { class: 'field' }, [h('label', {}, 'Employment start date'), startInput]),
      h('div', { class: 'field' }, [h('label', {}, 'Employment end date'), endInput]),
      h('div', { class: 'field' }, [h('label', {}, 'Target arrival date'), arrivalInput])
    ]),
    h('div', { class: 'grid grid-3' }, [
      h('div', { class: 'field' }, [h('label', {}, 'Proposed hourly wage (USD)'), wageInput]),
      h('div', { class: 'field' }, [h('label', {}, 'Expected weekly hours'), hoursInput]),
      h('div', { class: 'field' }, [h('label', {}, 'Worksite state'), stateSelect])
    ]),
    h('div', { class: 'field' }, [h('label', {}, 'Industry'), industrySelect]),
    h('button', { type: 'submit', class: 'btn btn-primary' }, 'Save')
  ]);

  return h('div', {}, [
    h('h1', {}, 'My Dashboard'),
    form
  ]);
}

function renderOverview(state, locale, localeTag) {
  const progress = calculateProgress(roadmapStages);
  const timeline = buildTimeline({
    employmentStartDate: state.employmentStartDate,
    employmentEndDate: state.employmentEndDate ?? undefined,
    targetArrivalDate: state.targetArrivalDate ?? undefined
  });
  const daysToStart = daysUntil(state.employmentStartDate);

  return h('div', { class: 'card', style: 'margin-bottom: 1.5rem;' }, [
    h('h2', {}, 'Overview'),
    h('div', { class: 'grid grid-3' }, [
      stat('Employment start', formatDisplayDate(state.employmentStartDate, localeTag)),
      stat('Days until start', daysToStart >= 0 ? `${daysToStart} days` : 'In the past'),
      stat('Progress', `${progress.percent}% (${progress.completedCount}/${progress.totalCount} stages)`)
    ]),
    h('p', { class: 'field-hint' }, t('progress.disclaimer', locale)),
    h('details', {}, [
      h('summary', {}, 'Ordinary DOL filing window for this date'),
      h('p', {}, `${formatDisplayDate(timeline.filingWindow.earliestFilingDate, localeTag)} — ${formatDisplayDate(timeline.filingWindow.latestFilingDate, localeTag)}`),
      h('p', { class: 'field-hint' }, timeline.filingWindow.note)
    ])
  ]);
}

function stat(label, value) {
  return h('div', {}, [
    h('div', { class: 'field-hint', style: 'margin-bottom: 0.25rem;' }, label),
    h('div', { style: 'font-size: 1.3rem; font-weight: 700; color: var(--color-navy);' }, value)
  ]);
}

function renderNextAction(state, locale, rerender) {
  const nextStage = findNextActionableStage(roadmapStages);
  if (!nextStage) {
    return h('div', { class: 'alert alert-success', style: 'margin-bottom: 1.5rem;' }, h('p', { style: 'margin:0' }, 'Every roadmap stage is marked completed or not applicable. Nice work — review the full roadmap any time.'));
  }

  return h('div', { class: 'card', style: 'margin-bottom: 1.5rem; border-left: 4px solid var(--color-teal);' }, [
    h('div', { class: 'badge badge-info', style: 'margin-bottom: 0.5rem;' }, 'Next Required Action'),
    h('h2', { style: 'margin-bottom: 0.25rem;' }, nextStage.title),
    h('p', {}, nextStage.summary),
    h('p', {}, [h('strong', {}, 'Responsible: '), nextStage.responsible]),
    h('div', { style: 'display:flex; gap:0.5rem; flex-wrap:wrap; margin-top: 1rem;' }, [
      h('a', { href: `#/roadmap/${nextStage.key}`, class: 'btn btn-primary' }, 'View Instructions'),
      nextStage.officialPortal
        ? h('a', { href: nextStage.officialPortal.url, target: '_blank', rel: 'noopener', class: 'btn btn-secondary' }, 'Open Official Portal')
        : null,
      h('button', {
        class: 'btn btn-accent',
        onClick: () => { setStageStatus(nextStage.key, 'completed'); rerender(); }
      }, 'Mark as Completed')
    ])
  ]);
}

function renderDeadlines(state, locale, localeTag) {
  const timeline = buildTimeline({
    employmentStartDate: state.employmentStartDate,
    employmentEndDate: state.employmentEndDate ?? undefined,
    targetArrivalDate: state.targetArrivalDate ?? undefined
  });
  const upcoming = timeline.events.filter((e) => daysUntil(e.date) >= -3).slice(0, 8);

  return h('div', { class: 'card', style: 'margin-bottom: 1.5rem;' }, [
    h('h2', {}, 'Upcoming Deadlines'),
    h('div', { class: 'table-scroll' }, [
      h('table', {}, [
        h('thead', {}, h('tr', {}, [h('th', {}, 'Date'), h('th', {}, 'Event'), h('th', {}, 'Days left')])),
        h('tbody', {}, upcoming.map((ev) => {
          const d = daysUntil(ev.date);
          return h('tr', {}, [
            h('td', {}, formatDisplayDate(ev.date, localeTag)),
            h('td', {}, ev.label),
            h('td', {}, h('span', { class: `badge ${d < 0 ? 'badge-error' : d <= 14 ? 'badge-warning' : 'badge-neutral'}` }, d < 0 ? `${Math.abs(d)}d overdue` : `${d}d`))
          ]);
        }))
      ])
    ])
  ]);
}

function renderDataControls(rerender) {
  return h('details', { style: 'margin-top: 2rem;' }, [
    h('summary', { class: 'field-hint' }, 'Data & privacy'),
    h('p', { class: 'field-hint' }, 'Everything on this dashboard is stored only in this browser (LocalStorage) — nothing is sent to any server. Clearing your browser data, or using a different browser or device, means this progress won\'t be there.'),
    h('button', {
      class: 'btn btn-secondary',
      onClick: () => {
        if (window.confirm('This will erase all saved dates, stage statuses, checklists, and notes from this browser. This cannot be undone. Continue?')) {
          resetAllData();
          rerender();
        }
      }
    }, 'Reset all my data')
  ]);
}

function renderRisks(state) {
  const risks = evaluateRisks({
    previousApplicationStatusKnown: state.previousApplicationStatusKnown,
    employmentStartDate: state.employmentStartDate,
    pwdRequested: state.pwdRequested,
    filingWindowOpensDate: state.employmentStartDate ? buildTimeline({ employmentStartDate: state.employmentStartDate }).filingWindow.earliestFilingDate : null,
    dolCertificationRecorded: state.dolCertificationRecorded,
    uscisPetitionIntentRecorded: state.uscisPetitionIntentRecorded,
    uscisApprovalRecorded: state.uscisApprovalRecorded,
    consularPrepMarkedReady: state.consularPrepMarkedReady,
    proposedHourlyWage: state.proposedHourlyWage,
    weeklyHours: state.expectedWeeklyHours,
    state: state.worksiteState,
    industry: state.industry,
    capInfoLastVerifiedAt: state.capInfoLastVerifiedAt,
    workerPriorVisaHistory: state.workerPriorVisaHistory,
    workerClassifiedAsReturningWorker: state.workerClassifiedAsReturningWorker
  });

  if (risks.length === 0) return h('div', {});

  return h('div', { class: 'card' }, [
    h('h2', {}, 'Warnings & Risk Flags'),
    h('div', { class: 'card-stack' }, risks.map((r) =>
      h('div', { class: 'alert alert-warning' }, [
        h('div', {}, [
          h('span', { class: `badge ${SEVERITY_BADGE[r.severity]}` }, r.severity),
          h('strong', { style: 'margin-left: 0.5rem;' }, r.title),
          h('p', { style: 'margin: 0.4rem 0 0 0;' }, r.explanation),
          h('p', { class: 'field-hint', style: 'margin: 0.4rem 0 0 0;' }, [h('strong', {}, 'Recommended: '), r.recommendedAction])
        ])
      ])
    ))
  ]);
}
