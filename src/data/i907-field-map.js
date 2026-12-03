/**
 * Maps this app's I-907 (Request for Premium Processing Service) draft
 * field keys to the EXACT AcroForm field names in the real, current USCIS
 * PDF, read with pdf-lib on 2026-12-03. Unlike I-129, this PDF was not
 * encrypted, so no decryption step was needed — just the Wayback Machine
 * fetch (see docs/government-pdf-filling.md for why direct fetches of
 * USCIS PDFs are blocked).
 *
 * PRIVACY: deliberately excludes the Alien Registration Number (A-Number)
 * fields and — notably — the "receipt number of the pending petition"
 * field (`P2_Line2_ReceiptNumberof`), since a full USCIS receipt number is
 * explicitly on this app's never-store list (AGENTS.md/PRIVACY.md). The
 * user must write that in by hand. Signature/date-of-signature fields are
 * never filled, same policy as every other form here.
 */

export const PDF_URL = 'https://www.uscis.gov/sites/default/files/document/forms/i-907.pdf';

export const TEXT_FIELD_MAP = {
  petitionerFirstName: 'form1[0].#subform[0].Pt1Line3_GivenName[0]',
  petitionerLastName: 'form1[0].#subform[0].Pt1Line3_FamilyName[0]',
  petitionerMiddleName: 'form1[0].#subform[0].Pt1Line3_MiddleName[0]',
  companyName: 'form1[0].#subform[0].Part1_Line4_CompanyorOrganizationName[0]',
  mailingInCareOfName: 'form1[0].#subform[0].Part1_Line5_MailingAddress_InCareofName[0]',
  mailingStreet: 'form1[0].#subform[0].Part1_Line5_MailingAddress_StreetNumberName[0]',
  mailingAptSteFlrNumber: 'form1[0].#subform[0].Part1_Line5_MailingAddress_AptSteFlrNumber[0]',
  mailingCity: 'form1[0].#subform[0].Part1_Line5_MailingAddress_CityTown[0]',
  mailingZipCode: 'form1[0].#subform[0].Part1_Line5_MailingAddress_ZipCode[0]',
  mailingProvince: 'form1[0].#subform[0].Part1_Line5_MailingAddress_Province[0]',
  mailingPostalCode: 'form1[0].#subform[0].Part1_Line5_MailingAddress_PostalCode[0]',
  mailingCountry: 'form1[0].#subform[0].Part1_Line5_MailingAddress_Country[0]',
  attorneyStateBarNumber: 'form1[0].#subform[0].AttyStateBarNumber[0]',
  uscisOnlineAccountNumber: 'form1[0].#subform[0].USCISOnlineAcctNumber[0]',

  formNumberBeingExpedited: 'form1[0].#subform[1].P2_Line1_FormNumberof[0]',
  classificationRequested: 'form1[0].#subform[1].P2_Line2_ClassorEligRequested[0]',
  // NOTE: the associated petition/application RECEIPT NUMBER field exists
  // on the real form (P2_Line2_ReceiptNumberof) but is intentionally not
  // mapped here — see file header.
  applicantFirstName: 'form1[0].#subform[1].Part2_Line4_PetitionerApplicantGivenName[0]',
  applicantLastName: 'form1[0].#subform[1].Part2_Line4_PetitionerApplicantFamilyName[0]',
  applicantMiddleName: 'form1[0].#subform[1].Part2_Line4_PetitionerApplicantMiddleName[0]',
  companyPocTitle: 'form1[0].#subform[1].Part1_Line8_NameOfCompanyPOC_TitleofPOC[0]',
  companyPocFirstName: 'form1[0].#subform[1].Part1_Line8_NameOfCompanyPOC_GivenName[0]',
  companyPocLastName: 'form1[0].#subform[1].Part1_Line8_NameOfCompanyPOC_FamilyName[0]',
  companyPocMiddleName: 'form1[0].#subform[1].Part1_Line8_NameOfCompanyPOC_MiddleName[0]',
  companyIrsTaxNumber: 'form1[0].#subform[1].Part1_Line9_CompanyIRSTaxNumber[0]',
  physicalAddressStreet: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_StreetNumberName[0]',
  physicalAddressAptSteFlrNumber: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_AptSteFlrNumber[0]',
  physicalAddressCity: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_CityTown[0]',
  physicalAddressZipCode: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_ZipCode[0]',
  physicalAddressProvince: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_Province[0]',
  physicalAddressPostalCode: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_PostalCode[0]',
  physicalAddressCountry: 'form1[0].#subform[1].Part1_Line7_PhysicalAddress_Country[0]',

  interpreterLanguage: 'form1[0].#subform[2].P3_Line1_B_Language[0]',
  representativeName: 'form1[0].#subform[2].P3_Line2_NameofRepresentative[0]',
  companyDaytimePhone: 'form1[0].#subform[2].P3_Line4_DaytimeTelePhoneNumber[0]',
  companyMobilePhone: 'form1[0].#subform[2].P3_Line5_MobileTelePhoneNumber[0]',
  companyEmail: 'form1[0].#subform[2].P3_Line6_Email[0]',

  interpreterFirstName: 'form1[0].#subform[3].P4_Line1_InterpreterGivenName[0]',
  interpreterLastName: 'form1[0].#subform[3].P4_Line1_InterpreterFamilyName[0]',
  interpreterBusinessName: 'form1[0].#subform[3].P4_Line2_NameofBusinessorOrgName[0]',
  interpreterAddressCity: 'form1[0].#subform[3].P4_Line3_CityTown[0]',
  interpreterAddressZipCode: 'form1[0].#subform[3].P4_Line3_ZipCode[0]',
  interpreterPhone: 'form1[0].#subform[3].P4_Line4_DaytimeTelePhoneNumber[0]',
  interpreterEmail: 'form1[0].#subform[3].P4_Line5_Email[0]',
  interpreterOtherLanguage: 'form1[0].#subform[3].P4_Line6_Language[0]',

  preparerFirstName: 'form1[0].#subform[4].P5_Line1_PreparerGivenName[0]',
  preparerLastName: 'form1[0].#subform[4].P5_Line1_PreparerFamilyName[0]',
  preparerBusinessName: 'form1[0].#subform[4].P5_Line2_NameofBusinessorOrgName[0]',
  preparerAddressCity: 'form1[0].#subform[4].P5_Line3_CityTown[0]',
  preparerAddressZipCode: 'form1[0].#subform[4].P5_Line3_ZipCode[0]',
  preparerDaytimePhone: 'form1[0].#subform[4].P5_Line4_DaytimeTelePhoneNumber[0]',
  preparerFax: 'form1[0].#subform[4].P5_Line5_FaxNumber[0]',
  preparerEmail: 'form1[0].#subform[4].P5_Line6_EmailAddress[0]'
};

export const CHECKBOX_REMINDERS = [
  { en: 'Part 1, Item 6 — whether you are the petitioner, applicant, or their attorney/representative', tr: 'Bölüm 1, Madde 6 — dilekçe sahibi, başvuru sahibi veya onların avukatı/temsilcisi olup olmadığınız' },
  { en: 'Part 1, Item 8 — type of filing (Yes/No checkboxes) and whether Form G-28 is attached', tr: 'Bölüm 1, Madde 8 — başvuru türü (Evet/Hayır) ve G-28 formunun ekli olup olmadığı' },
  { en: 'The receipt number of the pending petition/application you are requesting premium processing for — this app never stores full USCIS receipt numbers, write it in by hand', tr: 'Hızlandırılmış işlem talep ettiğiniz bekleyen dilekçe/başvurunun alındı numarası — bu uygulama tam USCIS alındı numaralarını asla saklamaz, elle yazın' },
  { en: 'Part 3, Item 1-2 — interpreter certification Yes/No checkboxes', tr: 'Bölüm 3, Madde 1-2 — tercüman sertifikasyonu Evet/Hayır kutuları' },
  { en: 'Part 5, Item 7 — preparer certification checkboxes (whether the preparer is an attorney/representative, and whether that relationship extends to this request)', tr: 'Bölüm 5, Madde 7 — hazırlayan sertifikasyon kutuları' },
  { en: 'Every signature and date-of-signature field throughout the form — must be the real thing at the real time of filing, never pre-filled', tr: 'Form boyunca her imza ve imza tarihi alanı — gerçek başvuru anındaki gerçek şey olmalıdır, asla önceden doldurulmaz' }
];
