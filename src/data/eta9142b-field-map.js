/**
 * Maps this app's ETA-9142B draft field keys to the EXACT AcroForm field
 * names in the real, current DOL PDF, read directly off the live PDF with
 * pdf-lib on 2026-12-03. This form names many of its checkboxes/radio
 * groups generically ("undefined_7", "undefined_12", etc.) with no
 * recoverable meaning from the name alone — those, plus every other
 * checkbox/radio group, are deliberately left unfilled (see
 * src/services/government-pdf-filler.service.js). The temporary-need
 * classification, Attorney/Agent/None, and Individual/Joint employer
 * toggles are the exceptions: their option checkboxes are named clearly
 * enough to map with confidence.
 */

export const PDF_URL = 'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form-ETA-9142B-1205-0509.pdf';

export const TEXT_FIELD_MAP = {
  capSubjectNote: 'a CapSubject',
  capExemptNote: 'b CapExempt',

  jobTitle: '1 Job Title',
  socCode: '2 SOC Code',
  socOccupationTitle: '3 SOC Occupation Title',
  numberOfWorkers: '4 Number of Workers',
  employmentStartDate: '5 Begin Date  mmddyyyy',
  employmentEndDate: '6 End Date  mmddyyyy',
  temporaryNeedStatement: '8 Statement of Temporary Need  Must be disclosed on this form  One separate attachment will be accepted to fully complete the response',

  employerLegalName: '1 Legal Business Name',
  dba: '2 Trade NameDoing Business As DBA if applicable',
  employerAddress1: '3 Address 1',
  employerAddress2: '4 Address 2 apartmentsuitefloor and number',
  employerCity: '5  City',
  employerState: '6  State',
  employerPostalCode: '7 Postal Code',
  employerCountry: '8 Country',
  employerProvince: '9 Province',
  employerPhone: '10 Telephone Number',
  employerExtension: '11 Extension',
  fein: '12 Federal Employer Identification Number FEIN from IRS',
  naicsCode: '13 NAICS Code',

  contactLastName: '1 Contacts Last family Name',
  contactFirstName: '2 First given Name',
  contactMiddleName: '3 Middle Names',
  contactJobTitle: '4 Contacts Job Title',
  contactAddress1: '5 Address 1',
  contactAddress2: '6 Address 2 apartmentsuitefloor and number',
  contactCity: '7  City',
  contactState: '8  State',
  contactPostalCode: '9 Postal Code',
  contactCountry: '10 Country',
  contactProvince: '11 Province',
  contactPhone: '12 Telephone Number',
  contactExtension: '13 Extension',
  contactEmail: '14 Business Email Address',

  attorneyLastName: '2  Attorney or Agents Last family Name',
  attorneyFirstName: '3 First given Name',
  attorneyMiddleName: '4 Middle Names',
  attorneyAddress1: '5 Address 1_2',
  attorneyAddress2: '6 Address 2 apartmentsuitefloor and number_2',
  attorneyCity: '7  City_2',
  attorneyState: '8  State_2',
  attorneyPostalCode: '9 Postal Code_2',
  attorneyCountry: '10 Country_2',
  attorneyProvince: '11 Province_2',
  attorneyPhone: '12 Telephone Number_2',
  attorneyExtension: '13 Extension_2',
  attorneyEmail: '14 Law FirmBusiness Email Address',
  lawFirmName: '15 Law FirmBusiness Name',
  lawFirmFein: '16 Law FirmBusiness FEIN',
  stateBarNumbers: '17 State Bar Numbers',
  barAdmissionState: '18 State of highest court where attorney is in good standing',
  barAdmissionCourtName: '19 Name of the highest state court where attorney is in good standing',

  swaStateName: '2 Name of the State',
  jobOrderSubmittedDate: '3 Date Job Order Submitted',
  jobDuties:
    '4 Job Duties  Description of the specific services or labor to be performed  All job duties must be disclosed on this form  One separate attachment will be acceptedto fully complete the response',

  trainingMonthsRequired: '8 Training number of months required',
  experienceMonthsRequired: '9 Work Experience number of months required',
  numberSupervised: '10a If Yes to question 10 enter the number of employees worker will supervise',
  specialRequirements: '11 Special Requirements List specific skills licensescertifications fields of training and requirements of the job',

  worksiteAddress1: '1 Worksite Address',
  worksiteAddress2: '2 Worksite Address  apartmentsuitefloor and number',
  worksiteCity: '3 City',
  worksiteState: '4 State',
  worksitePostalCode: '5 Postal Code',
  worksiteCounty: '6 County',
  worksiteMsaName: '7 Metropolitan Statistical Area MSA NameOES Area Title',

  deductionsFromPay: '5 Deductions From Pay State all deductions from pay and if known the amounts',

  applyPhone: '1 Telephone Number to Apply',
  applyEmail: '2 Email Address to Apply',
  applyWebsite: '3 Website address URL to Apply',

  // Preparer/signatory block near the end of the form
  preparerLastName: '1  Last family Name',
  preparerFirstName: '2 First given Name_2',
  preparerMiddleInitial: '3 Middle Initial',
  preparerFein: '4  Law FirmBusiness FEIN',
  preparerFirmName: '5 Law FirmBusiness Name',
  preparerEmail: '6 Law FirmBusiness Email Address'
};

/** Confidently-named single-select checkbox groups (unlike most of this form's checkboxes). */
export const TEMPORARY_NEED_CHECKBOXES = {
  seasonal: 'Seasonal',
  peakload: 'Peakload',
  one_time_occurrence: 'OneTime Occurrence',
  intermittent: 'Intermittent'
};

export const REPRESENTATIVE_CHECKBOXES = {
  attorney: 'Attorney',
  agent: 'Agent',
  none: 'None'
};

export const EMPLOYER_TYPE_CHECKBOXES = {
  individual: 'Individual Employer',
  joint: 'Joint Employer eg Job Contractor'
};

export const CHECKBOX_REMINDERS = [
  { en: 'F.a.1 — Whether a copy of the SWA job order is attached (Yes/No)', tr: 'F.a.1 — SWA iş ilanı kopyasının ekli olup olmadığı (Evet/Hayır)' },
  { en: 'Section 5/6 — Daily/weekly work-hours grid and the AM/PM start and end times of the hourly work schedule', tr: 'Bölüm 5/6 — Günlük/haftalık çalışma saatleri tablosu ve saatlik çalışma programının AM/PM başlangıç-bitiş saatleri' },
  { en: '7 — Minimum education level required (None/High School/Associate\'s/Bachelor\'s/Master\'s/Doctorate/Other)', tr: '7 — Gerekli minimum eğitim seviyesi' },
  { en: '10 — Whether the position supervises other employees (Yes/No)', tr: '10 — Pozisyonun başka çalışanları denetleyip denetlemediği (Evet/Hayır)' },
  { en: '8a/8b — Basic wage rate (From/To $) and pay period (Hour/Week/Bi-Weekly/Month/Year/Piece Rate)', tr: '8a/8b — Temel ücret oranı (Dan/A $) ve ödeme periyodu' },
  { en: '8c/8d — Whether overtime is available at any worksite, and the overtime wage rate range', tr: '8c/8d — Herhangi bir işyerinde fazla mesainin mevcut olup olmadığı ve fazla mesai ücret aralığı' },
  { en: '11 — If a valid PWD was not obtained due to an emergency (20 CFR 655.17), whether ETA-9141 is attached', tr: '11 — Acil durum nedeniyle geçerli bir PWD alınmadıysa, ETA-9141\'in ekli olup olmadığı' },
  { en: 'F.c.1–2 — Whether work will be performed at other worksites, and whether Appendix A is attached', tr: 'F.c.1–2 — İşin başka işyerlerinde yapılıp yapılmayacağı ve Appendix A\'nın ekli olup olmadığı' },
  { en: 'F.d.1–4 — Daily transportation, on-the-job training, employer-provided tools/equipment, and board/lodging attestations (Yes/N/A each)', tr: 'F.d.1–4 — Günlük ulaşım, iş başı eğitimi, işveren tarafından sağlanan araç/gereç ve barınma taahhütleri' },
  { en: 'G.2–7 — MSPA certificate, Appendix D, job-contractor agreement, and the three foreign labor recruiter questions (including Appendix C)', tr: 'G.2–7 — MSPA sertifikası, Appendix D, iş sözleşmesi yüklenicisi anlaşması ve üç yabancı işçi alım acentesi sorusu' },
  { en: 'H.1–2 — Declaration: agreement to Appendix B\'s terms (and, if a joint employer, that they also agree and attached their own signed copy)', tr: 'H.1–2 — Beyan: Appendix B şartlarını kabul etme (ve ortak işveren varsa, onun da kabul edip kendi imzalı kopyasını eklediği)' }
];
