export const governmentForms = [
  {
    formNumber: 'ETA-9141',
    name: 'Application for Prevailing Wage Determination',
    agency: 'U.S. Department of Labor',
    responsibleParty: 'employer',
    purpose: 'Requests an official wage finding (PWD) for the job, location, and requirements.',
    whenRequired: 'Before filing the job order and ETA-9142B.',
    portalUrl: 'https://flag.dol.gov/programs/prevailingwages',
    relatedStage: 'stage_4_pwd',
    type: 'employer_filed'
  },
  {
    formNumber: 'ETA-790/790A',
    name: 'Agricultural and Non-Agricultural Clearance Order (H-2B job order)',
    agency: 'State Workforce Agency (filed via DOL program)',
    responsibleParty: 'employer',
    purpose: 'Posts the job opportunity so U.S. workers can apply before any foreign worker is considered.',
    whenRequired: 'Before filing ETA-9142B.',
    portalUrl: 'https://dol.ny.gov/',
    relatedStage: 'stage_5_job_order',
    type: 'employer_filed'
  },
  {
    formNumber: 'ETA-9142B',
    name: 'Application for Temporary Employment Certification (H-2B)',
    agency: 'U.S. Department of Labor',
    responsibleParty: 'employer',
    purpose: 'Requests DOL temporary labor certification. Filed together with Appendices A-D and, where applicable, the H-2B Seafood Industry Attestation (Form ETA-9142-B-CAA-10, under Section 105 of Division G, Title I of the Further Consolidated Appropriations Act, 2024).',
    whenRequired: 'Within the ordinary 90-to-75-day filing window before the date of need.',
    portalUrl: 'https://flag.dol.gov/programs/h-2b',
    relatedStage: 'stage_6_tlc_filing',
    type: 'employer_filed'
  },
  {
    formNumber: 'ETA-9165',
    name: 'H-2B Agricultural Clearance Order Addendum (job/worksite detail form)',
    agency: 'U.S. Department of Labor',
    responsibleParty: 'employer',
    purpose: 'Supplementary H-2B job-offer/worksite detail form filed alongside the job order.',
    whenRequired: 'Together with the job order, before ETA-9142B filing.',
    portalUrl: 'https://www.dol.gov/agencies/eta/foreign-labor/forms',
    relatedStage: 'stage_5_job_order',
    type: 'employer_filed'
  },
  {
    formNumber: 'I-129',
    name: 'Petition for a Nonimmigrant Worker (with H Classification Supplement)',
    agency: 'U.S. Citizenship and Immigration Services',
    responsibleParty: 'employer',
    purpose: 'Petitions USCIS for H-2B nonimmigrant classification.',
    whenRequired: 'After DOL labor certification is obtained and cap availability is checked.',
    portalUrl: 'https://www.uscis.gov/i-129',
    relatedStage: 'stage_12_petition',
    type: 'employer_filed'
  },
  {
    formNumber: 'I-907',
    name: 'Request for Premium Processing Service',
    agency: 'U.S. Citizenship and Immigration Services',
    responsibleParty: 'employer',
    purpose: 'Optional request for an expedited USCIS adjudicative-action commitment.',
    whenRequired: 'Optional, filed with or after the I-129.',
    portalUrl: 'https://www.uscis.gov/i-907',
    relatedStage: 'stage_13_premium_processing_decision',
    type: 'employer_filed'
  },
  {
    formNumber: 'DS-160',
    name: 'Online Nonimmigrant Visa Application',
    agency: 'U.S. Department of State',
    responsibleParty: 'worker',
    purpose: 'Required visa application form completed before the consular interview.',
    whenRequired: 'After USCIS approval, before scheduling the visa interview.',
    portalUrl: 'https://ceac.state.gov/GenNIV/',
    relatedStage: 'stage_17_ds160',
    type: 'worker_filed'
  },
  {
    formNumber: 'I-797',
    name: 'Notice of Action',
    agency: 'U.S. Citizenship and Immigration Services',
    responsibleParty: 'government',
    purpose: 'Official USCIS notice — e.g. a receipt notice or an approval notice. This is issued by USCIS, not completed by the employer.',
    whenRequired: 'Issued automatically at various points after filing.',
    portalUrl: 'https://egov.uscis.gov/',
    relatedStage: 'stage_15_uscis_decision',
    type: 'government_notice'
  },
  {
    formNumber: 'I-94',
    name: 'Arrival/Departure Record',
    agency: 'U.S. Customs and Border Protection',
    responsibleParty: 'government',
    purpose: 'Official record of admission, classification, and authorized stay, issued at the port of entry.',
    whenRequired: 'Issued automatically upon admission.',
    portalUrl: 'https://i94.cbp.dhs.gov/',
    relatedStage: 'stage_22_arrival',
    type: 'government_notice'
  }
];
