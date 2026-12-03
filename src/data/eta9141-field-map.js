/**
 * Maps this app's ETA-9141 draft field keys to the EXACT AcroForm field
 * names in the real, current DOL PDF (fetched from PDF_URL below). These
 * names were read directly off the live PDF with pdf-lib on 2026-12-03 —
 * not guessed. If DOL ever republishes the form with different field
 * names, filling will simply skip any name that no longer matches (see
 * api/eta9141/fill-pdf.js) rather than throw or silently mis-fill.
 *
 * Deliberately TEXT FIELDS ONLY. The form also has ~90 checkboxes/radio
 * groups (education level, experience/training alternatives, wage-survey
 * type, pay period, Yes/No/N/A toggles for special skills) whose exact
 * question each one belongs to cannot be determined confidently from the
 * field name alone without the PDF's visual layout — getting one of those
 * wrong (checking the wrong box on an official government form) is worse
 * than leaving it blank. CHECKBOX_REMINDERS below lists every one of them
 * for the user to complete by hand; the one exception is the Agent/
 * Attorney toggle, which is unambiguous enough to fill directly.
 */

export const PDF_URL =
  'https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Form%20ETA-9141%20-%20508%20Compliant%20-%20Expires%2007-31-2026.pdf';

export const TEXT_FIELD_MAP = {
  // Visa classification / contact point of contact
  visaClassification: '1 Enter Indicate the type of visa classification supported by this application Write classification symbol',
  contactLastName: '1 Enter Contacts last family name',
  contactFirstName: '2 Enter First given name',
  contactMiddleName: '3 Enter Middle names if applicable',
  contactJobTitle: '4 Enter Contacts job title',
  contactAddress1: '5 Enter Address 1',
  contactAddress2: '6 Enter Address 2',
  contactCity: '7 Enter City',
  contactState: '8 Enter State',
  contactPostalCode: '9 Enter Postal code',
  contactCountry: '10 Enter Country',
  contactProvince: '11 Enter Province if applicable',
  contactPhone: '12 Enter Telephone number',
  contactExtension: '13 Enter Extension if applicable',
  contactEmail: '14 Enter Business email address',

  // Employer
  employerLegalName: '1 Enter Legal business name',
  dba: '2 Enter Trade nameDoing Business As DBA if applicable',
  employerAddress1: '3 Enter Address 1',
  employerAddress2: '4 Enter Address 2',
  employerCity: '5 Enter City',
  employerState: '6 Enter State',
  employerPostalCode: '7 Enter Postal code',
  employerCountry: '8 Enter Country',
  employerProvince: '9 Enter Province if applicable',
  employerPhone: '10 Enter Telephone number',
  employerExtension: '11 Enter Extension if applicable',
  fein: '12 Enter Federal Employer Identification Number FEIN from IRS',
  naicsCode: '13 Enter NAICS code',

  // Attorney / agent (optional)
  attorneyLastName: '2 Enter Attorney or agents last family name',
  attorneyFirstName: '3 Enter First given name',
  attorneyMiddleName: '4 Enter Middle names',
  attorneyAddress1: 'Enter Address 1',
  attorneyAddress2: '6 Enter Address 2 apartmentsuitefloor and number',
  attorneyCity: '7 Enter City_2',
  attorneyState: '8 Enter State_2',
  attorneyPostalCode: '9 Enter Postal code_2',
  attorneyCountry: '10 Enter Country_2',
  attorneyProvince: '11 Enter Province if applicable_2',
  attorneyPhone: '12 Enter Telephone number_2',
  attorneyExtension: '13 Enter Extension',
  attorneyEmail: '14 Enter Law firm business email address',
  lawFirmName: '15 Enter Law firm business name',
  lawFirmFein: '16 Enter Law firmbusiness FEIN',

  // Job
  jobTitle: '1 Enter Job title',
  jobDuties:
    '2 Enter Job duties Description of the specific services or labor to be performed  All job duties must be disclosed A description of the job duties MUST begin in this space For mailin applications an addendum may be used to complete the response fully',
  supervisedSocCodes: 'a Enter If Yes please indicate the SOC codes and SOC titles of the occupations of the employees to be supervised',
  suggestedSocCode: '1 Enter Suggested SOC ONET OEWS code',
  suggestedSocTitle: 'a Enter Suggested SOC ONET OEWS occupation title',
  reportsToJobTitle: '2 Enter Job title of the official the employee will report to for this job opportunity if applicable',
  travelDetails: 'a Enter If Yes provide geographic location and frequency of the travel',

  // Education / experience / training (required)
  otherDegreeRequired: 'a Enter If Other degree in question 1 specify the US degree required',
  fieldsOfStudyRequired: 'b Enter Indicate the majors andor fields of study required  May list more than one related major and more than one field',
  secondDegreeRequired: 'a Enter If Yes in question 2 indicate the second US degree and the majors andor fields of study required',
  trainingMonthsRequired: 'Enter Specify the months of training required if appicable',
  trainingFieldsRequired: 'b Enter Indicate the fieldsnames of training required  May list more than one related field and more than one type',
  experienceMonthsRequired: 'a Enter If Yes in question 4 specify the number of months of experience required',
  experienceOccupationRequired: 'b Enter Indicate the occupation required',

  // Accepted alternatives
  otherDegreeAccepted: 'a Enter If Other degree in question 2 specify the USdegree accepted',
  fieldsOfStudyAccepted: 'b Enter Indicate the majors andor fields of study accepted  May list more than one related major and more than one field',
  altTrainingMonthsAccepted: 'a Enter If Yes in question 3 specify the number of months of alternate training accepted',
  altTrainingFieldsAccepted: 'b Enter Indicate the fields names of training accepted  May list more than one related field and more than one type',
  altExperienceMonthsAccepted: 'a Enter If Yes in question 4 specify the number of months of alternate experience accepted',

  // Special skills free text (each has duplicate field names in the PDF —
  // likely print/digital-render variants — filled with the same value)
  specialSkillLicense_1: '(i) License/Certification:',
  specialSkillLicense_2: 'i. License/Certification Free Text Field',
  specialSkillLicense_3: 'fi. License/Certification',
  specialSkillLanguage_1: '(ii) Foreign language:',
  specialSkillLanguage_2: 'ii. Foreign language free text field',
  specialSkillLanguage_3: 'Fii. Foreign language',
  specialSkillResidency_1: '(iii) Residency/Fellowship:',
  specialSkillResidency_2: 'iii. Residency/Fellowship',
  specialSkillResidency_3: 'Fiii. Residency/Fellowship',
  specialSkillOther_1: '(iv) Other special skills or requirements:',
  specialSkillOther_2: 'iv. Other special skills or requirements',
  specialSkillOther_3: 'Fiv. Other Special Skills or Requirements',

  // Worksite
  worksiteAddress1: '1 Enter Worksite address 1',
  worksiteAddress2: '2 Enter Address 2',
  worksiteCity: '3 Enter City',
  worksiteState: '4 Enter State',
  worksiteCounty: '5 Enter County',
  worksitePostalCode: '6 Enter Postal code'
};

/**
 * Draft keys that fan out to more than one PDF field name (the special
 * skills duplicates above). Used by the fill route to expand a single
 * draft value into every corresponding PDF field.
 */
export const FANOUT_GROUPS = {
  specialSkillLicense: ['specialSkillLicense_1', 'specialSkillLicense_2', 'specialSkillLicense_3'],
  specialSkillLanguage: ['specialSkillLanguage_1', 'specialSkillLanguage_2', 'specialSkillLanguage_3'],
  specialSkillResidency: ['specialSkillResidency_1', 'specialSkillResidency_2', 'specialSkillResidency_3'],
  specialSkillOther: ['specialSkillOther_1', 'specialSkillOther_2', 'specialSkillOther_3']
};

/** The unambiguous checkbox: who is filing, the employer or a representative. */
export const REPRESENTATIVE_CHECKBOX = { agent: 'Agent', attorney: 'Attorney' };

/**
 * Every checkbox/radio question the generated PDF does NOT fill, grouped
 * for the "finish these yourself" checklist shown in the UI and stamped
 * as a cover note on the generated PDF.
 */
export const CHECKBOX_REMINDERS = [
  { en: 'Employer type (institution of higher education / affiliated nonprofit / nonprofit or governmental research organization), if applicable', tr: 'İşveren türü (yükseköğretim kurumu / bağlı kâr amacı gütmeyen kuruluş / araştırma kurumu), geçerliyse' },
  { en: 'Minimum education level required (and the matching "accepted alternative" level, if any)', tr: 'Gerekli minimum eğitim seviyesi (ve varsa kabul edilen alternatif seviye)' },
  { en: 'Whether a license/certification, foreign language, residency/fellowship, or other special skill is required — the Yes/No/N/A box for each category you filled in text', tr: 'Lisans/sertifika, yabancı dil, ikamet/fellowship veya diğer özel beceri gerekip gerekmediği — metinle doldurduğunuz her kategori için Evet/Hayır/Yok kutusu' },
  { en: 'Whether alternate experience/training is accepted, and its Yes/No boxes', tr: 'Alternatif deneyim/eğitimin kabul edilip edilmeyeceği ve ilgili Evet/Hayır kutuları' },
  { en: 'Pay period (Hour/Week/Bi-Weekly/Month/Year) for both the primary and any alternate wage', tr: 'Birincil ve varsa alternatif ücret için ödeme periyodu (Saat/Hafta/İki Haftalık/Ay/Yıl)' },
  { en: 'Wage level (I/II/III/IV) for both the primary and any alternate wage', tr: 'Birincil ve varsa alternatif ücret için ücret seviyesi (I/II/III/IV)' },
  { en: 'Wage source type (OEWS mean, OEWS all industries, OEWS ACWIA, CBA, DBA, SCA, alternate survey, professional sports league rules) for both wage blocks', tr: 'Her iki ücret bloğu için ücret kaynağı türü (OEWS ortalaması, OEWS tüm sektörler, OEWS ACWIA, CBA, DBA, SCA, alternatif anket, profesyonel spor ligi kuralları)' },
  { en: 'Whether travel is required to perform the job duties (Yes/No radio group)', tr: 'İş görevlerini yerine getirmek için seyahat gerekip gerekmediği (Evet/Hayır)' }
];
