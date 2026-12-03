/**
 * Maps this app's ETA-9165 draft field keys to the EXACT AcroForm field
 * names in the real, current DOL PDF, read with pdf-lib on 2026-12-03.
 *
 * ETA-9165 ("Request to use a private wage survey as the prevailing wage
 * source") is heavily weighted toward Yes/No compliance attestations
 * about the survey's own methodology (minimum employer/worker counts,
 * currency, collection method, etc.) that genuinely require the
 * preparer's own judgment — these are intentionally left for manual
 * completion, same principle as every other form here. Several fields
 * also have bare, uninformative names (`E.1`, `E.2`, `E.3b`, `E.4`,
 * `D.1`-`D.3`, `4a`) with no recoverable meaning from the name alone —
 * those are left unmapped rather than guessed, not just the checkboxes.
 * The certification block (F.1-F.6: name, title, signature, date) is
 * deliberately never filled — a signature and filing date must be the
 * real thing at the real time of filing, not a value this tool invents.
 */

export const PDF_URL = 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9165_508-Compliant-09.14.2023-v1.pdf';

export const TEXT_FIELD_MAP = {
  contactLastName: '1  Contacts last family name',
  contactFirstName: '2 First given name',
  contactMiddleName: '3 Middle names',
  contactPhone: '4  Telephone number',
  contactExtension: '5  Extension',
  contactFax: '6 Fax number',
  contactEmail: '7 EMail address',

  employerLegalName: '1 Legal business name',
  dba: '2  Trade nameDoing Business As DBA if applicable',
  employerPhone: '3  Telephone number',
  employerExtension: '4  Extension',
  fein: '5  Federal Employer Identification Number FEIN from IRS',
  naicsCode: '6  NAICS code must be at least 4digits',

  surveyName: '1 Survey name or title',
  surveyorOrgName: '5 Enter the complete name of the thirdparty surveyor individual or organizationassociation',
  surveyorRepName: '6  Enter the name of the official representative of the thirdparty surveyor who approved the survey',

  pocLastName: 'a Contacts last family name',
  pocFirstName: 'b First given name',

  meanWageDollar: 'E.7a mean wage dollar amount',
  meanWageCents: 'E.7a mean wage cents amount',
  medianWageDollar: 'E.8a median wage dollar amount',
  medianWageCents: 'E.8a median wage cents amount',
  surveyWageReported: 'E.9 Hourly weekly or monthly wage reported from the survey',
  surveyEmployerCount: 'E.9a Is based on data provided by how many employers  Minimum of 3 employers',
  surveyWorkerCount: 'E.9b Is based on wage data from how many workers  Minimum of 30 workers'
};

export const CHECKBOX_REMINDERS = [
  { en: 'E.5–E.8, E.11 — Yes/No survey-methodology compliance questions (e.g. whether the survey meets currency and collection-method requirements) and the associated pay-period checkboxes (Hour/Week/Month)', tr: 'E.5–E.8, E.11 — Anket metodolojisi uygunluk soruları (Evet/Hayır) ve ilgili ödeme periyodu kutuları' },
  { en: 'E.10 — Yes/No radio question', tr: 'E.10 — Evet/Hayır sorusu' },
  { en: 'E.3.1, E.3.2, E.3a, E.3b — survey methodology detail questions', tr: 'E.3.1, E.3.2, E.3a, E.3b — anket metodolojisi ayrıntı soruları' },
  { en: 'Questions 2, 3, 4, 7, 8 and D.4 — various Yes/No attestations elsewhere on the form', tr: '2, 3, 4, 7, 8 ve D.4 soruları — formun diğer yerlerindeki çeşitli Evet/Hayır beyanları' },
  { en: 'Fields E.1, E.2, E.3b, E.4, D.1–D.3, and 4a/4b — short-answer fields whose exact question text isn\'t recoverable from the PDF\'s internal field names; read the actual form page to answer these', tr: 'E.1, E.2, E.3b, E.4, D.1–D.3 ve 4a/4b alanları — PDF\'in dahili alan adlarından tam soru metni anlaşılamıyor; bu alanları doldurmak için gerçek form sayfasını okuyun' },
  { en: 'Section F — Certification: name, title, signature, and date signed must be completed by hand at the actual time of filing, not pre-filled', tr: 'Bölüm F — Sertifikasyon: ad, unvan, imza ve imza tarihi, önceden doldurulmaz; gerçek başvuru anında elle tamamlanmalıdır' }
];
