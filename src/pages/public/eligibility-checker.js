import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { assessEmployerEligibility, assessWorkerEligibility, ELIGIBILITY_RESULTS } from '../../services/eligibility.service.js';

const RESULT_LABELS = {
  [ELIGIBILITY_RESULTS.POTENTIALLY_SUITABLE]: { label: 'Potentially suitable for further preparation', cls: 'badge-success' },
  [ELIGIBILITY_RESULTS.ADDITIONAL_INFO_REQUIRED]: { label: 'Additional information required', cls: 'badge-info' },
  [ELIGIBILITY_RESULTS.POTENTIAL_CONCERN]: { label: 'Potential eligibility concern', cls: 'badge-warning' },
  [ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED]: { label: 'Professional review recommended', cls: 'badge-error' }
};

const EMPLOYER_QUESTIONS = [
  ['legallyOperating', 'Is the business legally operating in the United States?'],
  ['genuineTemporaryNeed', 'Does the business have a genuine temporary labor need?'],
  ['nonAgricultural', 'Is the work non-agricultural?'],
  ['fullTime', 'Is the position full-time under applicable H-2B rules?'],
  ['canDocumentNeed', 'Can the employer document its temporary need?'],
  ['canMeetWage', 'Can the employer meet applicable wage requirements?'],
  ['canCompleteRecruitment', 'Can the employer complete required U.S.-worker recruitment?'],
  ['employmentPeriodKnown', 'Is the actual employment period known and confirmed?'],
  ['canMeetWorkerProtections', 'Can the employer meet worker-protection obligations (wage, housing, transportation)?']
];

const WORKER_QUESTIONS = [
  ['hasSponsoringEmployer', 'Is there a prospective sponsoring U.S. employer?'],
  ['employmentIsTemporary', 'Is the employment genuinely temporary?'],
  ['passportValid', 'Is the passport valid for the intended travel period?'],
  ['preparedForVisaProcessing', 'Is the worker prepared for DS-160 and visa interview steps?'],
  ['hasUnresolvedQuestions', 'Are there unresolved questions that should be reviewed by a professional?']
];

function buildQuestionnaire(questions, assessFn) {
  const answers = {};
  const resultBox = h('div', { style: 'margin-top: 1.5rem' });

  function renderResult() {
    const { result, notes } = assessFn(answers);
    const meta = RESULT_LABELS[result];
    resultBox.innerHTML = '';
    resultBox.append(
      h('div', { class: 'alert alert-info' }, [
        h('div', {}, [
          h('span', { class: `badge ${meta.cls}` }, meta.label),
          h('ul', { style: 'margin: 0.75rem 0 0 1rem' }, notes.map((n) => h('li', {}, n))),
          h('p', { class: 'field-hint', style: 'margin-top: 0.75rem' }, 'This is an educational assessment only, not a legal eligibility determination or an approval-probability estimate.')
        ])
      ])
    );
  }

  const fields = questions.map(([key, label]) =>
    h('div', { class: 'field', style: 'flex-direction: row; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;' }, [
      h('label', { style: 'margin: 0; font-weight: 500;' }, label),
      h('select', {
        'aria-label': label,
        onChange: (e) => {
          answers[key] = e.target.value === 'yes' ? true : e.target.value === 'no' ? false : undefined;
          renderResult();
        }
      }, [
        h('option', { value: '' }, 'Not answered'),
        h('option', { value: 'yes' }, 'Yes'),
        h('option', { value: 'no' }, 'No')
      ])
    ])
  );

  renderResult();
  return h('div', { class: 'card' }, [...fields, resultBox]);
}

export function renderEligibilityCheckerPage(mountEl) {
  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem' }, [
    h('h1', {}, 'Eligibility Checker'),
    h('p', { class: 'field-hint' }, 'Educational self-assessment only. It never collects sensitive immigration or criminal history, and it never provides an official legal eligibility determination.'),
    h('div', { class: 'grid grid-2' }, [
      h('div', {}, [h('h2', {}, 'For Employers'), buildQuestionnaire(EMPLOYER_QUESTIONS, assessEmployerEligibility)]),
      h('div', {}, [h('h2', {}, 'For Workers'), buildQuestionnaire(WORKER_QUESTIONS, assessWorkerEligibility)])
    ])
  ]);
  renderPublicLayout(mountEl, 'Eligibility Checker', body);
}
