/**
 * Maps this app's I-129 draft field keys to the EXACT AcroForm field names
 * in the real, current USCIS PDF (edition 09/09/26), read with pdf-lib on
 * 2026-12-03. I-129 is used for many nonimmigrant classifications beyond
 * H-2B (H-1B, L, O, P, Q, R, E, TN...) — this map covers only Parts 1-8
 * (the base petition) and the H-2A/H-2B-specific section of the H
 * Classification Supplement. Every other classification's supplement
 * (E/Treaty, Trade Agreement/TN, H-1B-specific education questions) is
 * genuinely not applicable and intentionally absent, not just skipped out
 * of caution.
 *
 * PRIVACY: this form asks for several fields this app NEVER collects per
 * AGENTS.md/PRIVACY.md (SSN, full date of birth, passport/travel document
 * numbers, A-Number, USCIS receipt numbers). Those PDF fields exist and
 * are real, but are deliberately absent from this map — see
 * CHECKBOX_REMINDERS and the sensitive-field list below for what the user
 * must complete by hand.
 *
 * VERIFIED NAMING QUIRK: the H supplement's temporary-need checkboxes
 * have internal names that do NOT match their printed labels for two of
 * the eight options — confirmed by filling, saving, and visually
 * rendering the real PDF (not assumed): the field internally named
 * `c_recurrent` is printed as "c. Intermittent", and the field internally
 * named `c_intermittent` (in the second checkbox group) is printed as
 * "c. Recurrent annually". TEMPORARY_NEED_TYPE_CHECKBOXES and
 * TEMPORARY_NEED_BASIS_CHECKBOXES below are keyed by the PRINTED label's
 * meaning, not the internal name, specifically because of this.
 */

export const PDF_URL = 'https://www.uscis.gov/sites/default/files/document/forms/i-129.pdf';

// USCIS blocks automated fetches of this URL entirely (confirmed even via
// a real browser session — see docs/government-pdf-filling.md). The
// cached copy was sourced from the Wayback Machine's archive of the same
// URL (a legitimate third-party archive of public material, not a bypass
// of USCIS's own access control) and decrypted with `pikepdf` (the PDF's
// owner-password permission flags, not a content password) before being
// cached — see scripts/refresh-form-pdf-cache.js.

export const TEXT_FIELD_MAP = {
  // Part 1: Petitioner Information
  petitionerLastName: 'form1[0].#subform[0].Line1_FamilyName[0]',
  petitionerFirstName: 'form1[0].#subform[0].Line1_GivenName[0]',
  petitionerMiddleName: 'form1[0].#subform[0].Line1_MiddleName[0]',
  companyName: 'form1[0].#subform[0].Line3_CompanyorOrgName[0]',
  careOfName: 'form1[0].#subform[0].Line7a_InCareofName[0]',
  streetAddress: 'form1[0].#subform[0].Line7b_StreetNumberName[0]',
  aptSteFlrNumber: 'form1[0].#subform[0].Line3_AptSteFlrNumber[0]',
  city: 'form1[0].#subform[0].Line_CityTown[0]',
  zipCode: 'form1[0].#subform[0].P1_Line3_ZipCode[0]',
  province: 'form1[0].#subform[0].P1_Line3_Province[0]',
  postalCode: 'form1[0].#subform[0].P1_Line3_PostalCode[0]',
  country: 'form1[0].#subform[0].P1_Line3_Country[0]',
  email: 'form1[0].#subform[0].Line9_EmailAddress[0]',
  daytimePhone: 'form1[0].#subform[0].Line2_DaytimePhoneNumber1_Part8[0]',
  mobilePhone: 'form1[0].#subform[0].Line3_MobilePhoneNumber1_Part8[0]',

  // Part 2: Information About This Petition
  classificationSymbol: 'form1[0].#subform[1].Part2_ClassificationSymbol[0]',
  totalWorkers: 'form1[0].#subform[1].TtlNumbersofWorker[0]',
  // Named beneficiary's name (only relevant if beneficiaryType = 'named')
  beneficiaryLastName: 'form1[0].#subform[1].Part3_Line2_FamilyName[0]',
  beneficiaryFirstName: 'form1[0].#subform[1].Part3_Line2_GivenName[0]',
  beneficiaryMiddleName: 'form1[0].#subform[1].Part3_Line2_MiddleName[0]',

  // Part 4: Processing Information — identity/immigration-status facts
  // that are NOT prohibited identifiers (country of birth/citizenship,
  // current status, current U.S. address). Passport number, A-Number,
  // SSN, and date of birth are deliberately not mapped — see above.
  countryOfBirth: 'form1[0].#subform[2].Part3Line4_CountryOfBirth[0]',
  countryOfCitizenship: 'form1[0].#subform[2].Part3Line4_CountryOfCitizenship[0]',
  countryOfIssuance: 'form1[0].#subform[2].Line_CountryOfIssuance[0]',
  currentAddressStreet: 'form1[0].#subform[2].Line8a_StreetNumberName[0]',
  currentAddressCity: 'form1[0].#subform[2].Line8d_CityTown[0]',
  currentAddressZipCode: 'form1[0].#subform[2].Line8f_ZipCode[0]',
  currentStatusExpiryDate: 'form1[0].#subform[2].Line11h_DateStatusExpires[0]',

  // Part 5: Basic Information About the Proposed Employment
  jobTitle: 'form1[0].#subform[4].Part5_Q1_JobTitle[0]',
  dolCaseNumber: 'form1[0].#subform[4].Part5_Q2_LCAorETA[0]',
  worksiteAddressStreet: 'form1[0].#subform[4].P5Line3a_StreetNumberName[0]',
  worksiteAddressCity: 'form1[0].#subform[4].P5Line3a_CityTown[0]',
  worksiteAddressZipCode: 'form1[0].#subform[4].P5Line3a_ZipCode[0]',
  worksiteThirdPartyOrg: 'form1[0].#subform[4].P5Line3a_ThirdpartyOrganization[0]',
  employmentStartDate: 'form1[0].#subform[4].Part5_Q10_DateFrom[0]',
  employmentEndDate: 'form1[0].#subform[4].Part5_Q10_DateTo[0]',
  hoursPerWeek: 'form1[0].#subform[4].P5Line9_Hours[0]',
  wageAmount: 'form1[0].#subform[4].Line8_Wages[0]',
  wagePer: 'form1[0].#subform[4].Line8_Per[0]',
  employmentExplanation: 'form1[0].#subform[4].Line10_Explanation[0]',

  // Part 6: Petitioner's Business Information
  typeOfBusiness: 'form1[0].#subform[5].Part5Line12_TypeofBusiness[0]',
  yearEstablished: 'form1[0].#subform[5].P5Line13_YearEstablished[0]',
  numberOfEmployees: 'form1[0].#subform[5].P5Line14_NumberofEmployees[0]',
  grossAnnualIncome: 'form1[0].#subform[5].Line15_GrossAnnualIncome[0]',
  netAnnualIncome: 'form1[0].#subform[5].Line16_NetAnnualIncome[0]',

  // Part 7/8: Petitioner's contact for signature section, and Preparer
  // (NOT the signature/date-of-signature fields themselves — see policy)
  signatorySectionEmail: 'form1[0].#subform[6].Pt7Line3_EmailAddress[0]',
  signatorySectionPhone: 'form1[0].#subform[6].Pt7Line3_DaytimePhoneNumber1[0]',
  preparerLastName: 'form1[0].#subform[6].Line_PreparerFamilyName[0]',
  preparerFirstName: 'form1[0].#subform[6].Line_PreparerGivenName[0]',
  preparerBusinessName: 'form1[0].#subform[6].Line_BusinessName[0]',
  preparerCity: 'form1[0].#subform[6].Line_CityTown[1]',
  preparerZipCode: 'form1[0].#subform[6].P8_Line3_ZipCode[0]',
  preparerCountry: 'form1[0].#subform[6].P8_Line3_Country[0]',
  preparerEmail: 'form1[0].#subform[6].EmailAddress[0]',
  preparerPhone: 'form1[0].#subform[6].Pt8Line4_DaytimePhoneNumber1[0]',

  // H Classification Supplement — general (precedes the per-classification sections)
  dolCertificationConfirmationNumber: 'form1[0].#subform[13].SubHLine5_ConfirmationNum[0]',

  // H Classification Supplement — Section 2 (H-2A/H-2B specific). Note:
  // subform[15]'s "Line1_Duties"/"Line2_SummaryofWorkExperience" fields
  // are deliberately NOT mapped here — visually confirmed (by rendering a
  // real filled sample) that they sit under "Section 1. Complete This
  // Section If Filing for H-1B Classification", not a shared section, and
  // so do not apply to H-2B.
  temporaryNeedExplanation: 'form1[0].#subform[16].Line3_Explanation[0]',
  recruiterOrgName: 'form1[0].#subform[17].Line7_RecruitOrganization[0]',
  recruiterLastName: 'form1[0].#subform[17].Line7_FamilyName[0]',
  recruiterFirstName: 'form1[0].#subform[17].Line7_GivenName[0]',
  recruiterMiddleName: 'form1[0].#subform[17].Line7_MiddleName[0]',
  recruiterAddressStreet: 'form1[0].#subform[17].Sec2Line7c_StreetNumberName[0]',
  recruiterAddressCity: 'form1[0].#subform[17].Sec2Line7c_CityTown[0]',
  recruiterAddressZipCode: 'form1[0].#subform[17].Sec2Line7c_ZipCode[0]'
};

/** Confident single-select checkbox groups — each verified by filling, saving, and visually rendering the real PDF. */
export const CLASSIFICATION_BASIS_CHECKBOXES = {
  new_employment: 'form1[0].#subform[1].new[0]',
  continuation: 'form1[0].#subform[1].continuation[0]',
  previously_approved_change: 'form1[0].#subform[1].previouschange[0]',
  new_concurrent: 'form1[0].#subform[1].concurrent[0]',
  change_of_employer: 'form1[0].#subform[1].change[0]',
  amended: 'form1[0].#subform[1].amended[0]'
};

export const BENEFICIARY_TYPE_CHECKBOXES = {
  named: 'form1[0].#subform[1].P3Line1_Checkbox[0]',
  unnamed: 'form1[0].#subform[1].P3Line1_Checkbox[1]'
};

// Printed "a. Seasonal / b. Peak load / c. Intermittent / d. One-time
// occurrence" — note the internal field name for option c says
// "recurrent", not "intermittent"; this mapping is keyed by the PRINTED
// label (confirmed via a real rendered sample), not the internal name.
export const TEMPORARY_NEED_TYPE_CHECKBOXES = {
  seasonal: 'form1[0].#subform[16].a_seasonal[0]',
  peakload: 'form1[0].#subform[16].b_peakload[0]',
  intermittent: 'form1[0].#subform[16].c_recurrent[0]',
  one_time_occurrence: 'form1[0].#subform[16].d_onetime[0]'
};

// Printed "a. Unpredictable / b. Periodic / c. Recurrent annually" — same
// internal-name quirk in reverse: option c's internal name says
// "intermittent" but its printed label is "Recurrent annually".
export const TEMPORARY_NEED_BASIS_CHECKBOXES = {
  unpredictable: 'form1[0].#subform[16].a_unpredictable[0]',
  periodic: 'form1[0].#subform[16].b_periodic[0]',
  recurrent_annually: 'form1[0].#subform[16].c_intermittent[0]'
};

export const CHECKBOX_REMINDERS = [
  { en: 'Part 1, Item 6 — Are you a nonprofit organized as tax exempt or a governmental research organization? (Yes/No)', tr: 'Bölüm 1, Madde 6 — Vergiden muaf kâr amacı gütmeyen bir kuruluş musunuz? (Evet/Hayır)' },
  { en: 'Part 2, Item 4 — Requested Action (select only one of 6 options)', tr: 'Bölüm 2, Madde 4 — Talep Edilen İşlem (6 seçenekten yalnızca birini seçin)' },
  { en: 'Part 4 — All identity document fields this tool deliberately never fills: A-Number, SSN, date of birth, passport/travel document number and its expiration date, most recent petition/application receipt number, SEVIS number, EAD number, gender, and current nonimmigrant status', tr: 'Bölüm 4 — Bu aracın kasıtlı olarak hiç doldurmadığı kimlik belgesi alanları: A-Numarası, SSN, doğum tarihi, pasaport/seyahat belgesi numarası ve son geçerlilik tarihi, en son dilekçe/başvuru alındı numarası, SEVIS numarası, EAD numarası, cinsiyet ve mevcut göçmen olmayan statü' },
  { en: 'Part 5 — Whether this is a full-time position, and all overtime/multiple-worksite questions beyond the single worksite this tool captures', tr: 'Bölüm 5 — Bu pozisyonun tam zamanlı olup olmadığı ve bu aracın yakaladığı tek işyerinin ötesindeki tüm fazla mesai/çoklu işyeri soruları' },
  { en: 'H Supplement, Section 2, Items 4-13 — prior admission in H-2A/H-2B status, restart of 3-year limit, recruiter/agent use, and the prohibited-fees Yes/No questions (8-13) — these require your own factual determination', tr: 'H Eki, Bölüm 2, Madde 4-13 — H-2A/H-2B statüsünde önceki kabul, 3 yıllık sınırın yeniden başlatılması, işe alım acentesi kullanımı ve yasaklı ücretler hakkındaki Evet/Hayır soruları (8-13) — bunlar kendi gerçek tespitinizi gerektirir' },
  { en: 'H Supplement, Section 3 — only needed if a different employer than the petitioner will employ the worker(s); complete by hand if applicable', tr: 'H Eki, Bölüm 3 — yalnızca dilekçe sahibinden farklı bir işveren işçi(ler)i istihdam edecekse gereklidir; geçerliyse elle tamamlayın' },
  { en: 'If multiple named beneficiaries: the beneficiary table on the H Supplement\'s first page (names and individual validity dates) — this tool only captures one beneficiary\'s name', tr: 'Birden fazla adlandırılmış yararlanıcı varsa: H Eki\'nin ilk sayfasındaki yararlanıcı tablosu (isimler ve bireysel geçerlilik tarihleri) — bu araç yalnızca bir yararlanıcının adını yakalar' },
  { en: 'Every signature and date-of-signature field throughout the form — must be the real thing at the real time of filing, never pre-filled', tr: 'Form boyunca her imza ve imza tarihi alanı — gerçek başvuru anındaki gerçek şey olmalıdır, asla önceden doldurulmaz' }
];
