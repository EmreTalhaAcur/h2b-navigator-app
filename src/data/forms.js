export const governmentForms = [
  {
    formNumber: 'ETA-9141',
    name: 'Application for Prevailing Wage Determination',
    agency: 'U.S. Department of Labor',
    responsibleParty: 'employer',
    purpose: 'Requests an official wage finding (PWD) for the job, location, and requirements.',
    whenRequired: 'Before filing the job order and ETA-9142B.',
    portalUrl: 'https://flag.dol.gov/programs/prevailingwages',
    pdfUrl: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form%20ETA-9141%20-%20508%20Compliant%20-%20Expires%2007-31-2026.pdf',
    relatedStage: 'stage_4_pwd',
    type: 'employer_filed'
  },
  {
    formNumber: 'SWA Job Order',
    name: 'State Workforce Agency Job Order',
    agency: 'State Workforce Agency (program administered by DOL)',
    responsibleParty: 'employer',
    purpose: 'Posts the job opportunity with the employer\'s State Workforce Agency so U.S. workers can apply before any foreign worker is considered. There is no single federal form number for this — "ETA-790/790A" is specifically the H-2A (agricultural) clearance order and does not apply to H-2B; each state runs its own H-2B job-order process and system.',
    whenRequired: 'Before filing ETA-9142B; a copy of the filed job order is submitted with the ETA-9142B package.',
    portalUrl: 'https://dol.ny.gov/',
    pdfUrl: null,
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
    pdfUrl: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9142B-1205-0509.pdf',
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
    pdfUrl: 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9165_508-Compliant-09.14.2023-v1.pdf',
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
    pdfUrl: 'https://www.uscis.gov/sites/default/files/document/forms/i-129.pdf',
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
    pdfUrl: 'https://www.uscis.gov/sites/default/files/document/forms/i-907.pdf',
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
    pdfUrl: null, // Web-based application only — there is no downloadable blank form.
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
    pdfUrl: null, // Issued per-case by USCIS — not a blank form anyone downloads.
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
    pdfUrl: null, // Fully electronic per-arrival record today — not a blank form.
    relatedStage: 'stage_22_arrival',
    type: 'government_notice'
  }
];
