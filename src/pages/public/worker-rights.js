import { renderStaticPage } from './static-page.js';

export function renderWorkerRightsPage(mountEl) {
  renderStaticPage(mountEl, {
    title: 'Worker Rights',
    intro: 'A summary of key H-2B worker protections. This is educational information, not legal advice — verify current enforcement policy and any applicable exceptions at the official sources linked below.',
    sections: [
      { heading: 'Wages', body: 'Workers must be paid at least the applicable prevailing wage determination and any other applicable federal, state, or local wage requirement — whichever is higher applies.' },
      { heading: 'Overtime', body: 'Non-exempt workers are generally entitled to overtime after 40 hours/week under applicable law. Classification and the exact rule depend on the job and location — see the Salary Calculator for an illustration, and verify current law before relying on it.' },
      { heading: 'Job order terms', body: 'The employer must actually provide the wages, hours, and conditions disclosed in the job order filed with the State Workforce Agency.' },
      { heading: 'Prohibited recruitment fees', body: 'Employers and their agents may not charge H-2B workers recruitment fees.' },
      { heading: 'Visa-related costs', body: 'Certain visa-related costs cannot lawfully be shifted to the worker — verify which costs apply in a specific case.' },
      { heading: 'Transportation', body: 'Transportation and subsistence reimbursement obligations depend on applicable rules and the job order terms.' },
      { heading: 'The three-fourths guarantee', body: 'Employers generally must guarantee employment for at least three-fourths of the workdays in the contract period, subject to the specific applicable rules — do not assume this away.' },
      { heading: 'Housing deductions', body: 'If housing is provided, any deductions must follow applicable rules and cannot reduce pay below required minimums.' },
      { heading: 'Workplace safety and retaliation protections', body: 'Workers are protected from unsafe conditions and from retaliation for raising labor-law concerns.' },
      { heading: 'Recordkeeping', body: 'Employers must keep required employment records.' },
      { heading: 'Reporting a violation', body: ['Contact the U.S. Department of Labor\'s Wage and Hour Division, which investigates H-2B-related complaints.', 'In New York, the New York State Department of Labor is also a relevant resource.'] },
      { heading: 'Official resources', body: [
        'https://www.dol.gov/agencies/whd/immigration/h2b',
        'https://www.dol.gov/agencies/whd',
        'https://dol.ny.gov/'
      ] }
    ]
  });
}
