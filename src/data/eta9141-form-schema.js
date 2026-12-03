/**
 * Drives the ETA-9141 workspace UI. Keys match src/data/eta9141-field-map.js
 * exactly. `required` mirrors the asterisked (*) fields on the real form as
 * of the PDF fetched 2026-12-03 — re-check if DOL republishes the form.
 */
export const ETA9141_SECTIONS = [
  {
    title: 'A. Employment-Based Visa Information',
    titleTr: 'A. İstihdam Bazlı Vize Bilgisi',
    fields: [
      { key: 'visaClassification', label: 'Visa classification symbol', labelTr: 'Vize sınıflandırma sembolü', hint: 'Write the classification symbol, e.g. H-2B.', required: true, default: 'H-2B' }
    ]
  },
  {
    title: 'B. Employer Point-of-Contact Information',
    titleTr: 'B. İşveren İletişim Kişisi Bilgisi',
    fields: [
      { key: 'contactLastName', label: "Contact's last (family) name", labelTr: 'İletişim kişisinin soyadı', required: true },
      { key: 'contactFirstName', label: 'First (given) name', labelTr: 'Adı', required: true },
      { key: 'contactMiddleName', label: 'Middle name(s) (if applicable)', labelTr: 'Orta ad(lar) (varsa)' },
      { key: 'contactJobTitle', label: "Contact's job title", labelTr: 'İletişim kişisinin unvanı', required: true },
      { key: 'contactAddress1', label: 'Address 1', labelTr: 'Adres 1', required: true },
      { key: 'contactAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'contactCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'contactState', label: 'State', labelTr: 'Eyalet' },
      { key: 'contactPostalCode', label: 'Postal code', labelTr: 'Posta kodu', required: true },
      { key: 'contactCountry', label: 'Country', labelTr: 'Ülke', required: true, default: 'USA' },
      { key: 'contactProvince', label: 'Province (if applicable)', labelTr: 'Eyalet/bölge dışı il (varsa)' },
      { key: 'contactPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'contactExtension', label: 'Extension (if applicable)', labelTr: 'Dahili (varsa)' },
      { key: 'contactEmail', label: 'Business e-mail address', labelTr: 'İş e-posta adresi', required: true }
    ]
  },
  {
    title: 'C. Employer Information',
    titleTr: 'C. İşveren Bilgisi',
    fields: [
      { key: 'employerLegalName', label: 'Legal business name', labelTr: 'Yasal işletme adı', required: true },
      { key: 'dba', label: 'Trade name / Doing Business As (DBA), if applicable', labelTr: 'Ticari isim / DBA (varsa)' },
      { key: 'employerAddress1', label: 'Address 1', labelTr: 'Adres 1', required: true },
      { key: 'employerAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'employerCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'employerState', label: 'State', labelTr: 'Eyalet' },
      { key: 'employerPostalCode', label: 'Postal code', labelTr: 'Posta kodu' },
      { key: 'employerCountry', label: 'Country', labelTr: 'Ülke', required: true, default: 'USA' },
      { key: 'employerProvince', label: 'Province (if applicable)', labelTr: 'Bölge (varsa)' },
      { key: 'employerPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'employerExtension', label: 'Extension (if applicable)', labelTr: 'Dahili (varsa)' },
      { key: 'fein', label: 'Federal Employer Identification Number (FEIN, from IRS)', labelTr: 'Federal İşveren Kimlik Numarası (FEIN)', required: true, hint: 'Your business tax ID — not a personal identifier. Never enter an individual\'s SSN here.' },
      { key: 'naicsCode', label: 'NAICS code', labelTr: 'NAICS kodu', required: true }
    ]
  },
  {
    title: 'D. Attorney or Agent Information (if applicable)',
    titleTr: 'D. Avukat veya Temsilci Bilgisi (varsa)',
    fields: [
      { key: 'representativeType', label: 'Representation type', labelTr: 'Temsil türü', type: 'select', options: [['', 'None'], ['agent', 'Agent'], ['attorney', 'Attorney']] },
      { key: 'attorneyLastName', label: "Attorney/agent's last name", labelTr: 'Avukat/temsilcinin soyadı' },
      { key: 'attorneyFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'attorneyMiddleName', label: 'Middle name(s)', labelTr: 'Orta ad(lar)' },
      { key: 'attorneyAddress1', label: 'Address 1', labelTr: 'Adres 1' },
      { key: 'attorneyAddress2', label: 'Address 2 (apt/suite/floor)', labelTr: 'Adres 2' },
      { key: 'attorneyCity', label: 'City', labelTr: 'Şehir' },
      { key: 'attorneyState', label: 'State', labelTr: 'Eyalet' },
      { key: 'attorneyPostalCode', label: 'Postal code', labelTr: 'Posta kodu' },
      { key: 'attorneyCountry', label: 'Country', labelTr: 'Ülke' },
      { key: 'attorneyPhone', label: 'Telephone number', labelTr: 'Telefon numarası' },
      { key: 'attorneyExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'attorneyEmail', label: 'Law firm business e-mail', labelTr: 'Hukuk bürosu e-postası' },
      { key: 'lawFirmName', label: 'Law firm / business name', labelTr: 'Hukuk bürosu / işletme adı' },
      { key: 'lawFirmFein', label: 'Law firm / business FEIN', labelTr: 'Hukuk bürosu FEIN' }
    ]
  },
  {
    title: 'F. Job Offer Information',
    titleTr: 'F. İş Teklifi Bilgisi',
    fields: [
      { key: 'jobTitle', label: 'Job title', labelTr: 'İş unvanı', required: true },
      { key: 'jobDuties', label: 'Job duties — description of the specific services or labor to be performed', labelTr: 'İş görevleri — yapılacak işin ayrıntılı açıklaması', type: 'textarea', required: true, hint: 'Must reflect genuine job duties. All duties must be disclosed.' },
      { key: 'supervisedSocCodes', label: 'If this position supervises others, SOC code(s)/title(s) of those supervised', labelTr: 'Bu pozisyon başkalarını denetliyorsa, denetlenenlerin SOC kod(lar)ı/unvan(lar)ı' },
      { key: 'otherDegreeRequired', label: 'If "Other degree" required, specify it', labelTr: 'Eğer "Diğer derece" gerekiyorsa belirtin' },
      { key: 'fieldsOfStudyRequired', label: 'Major(s)/field(s) of study required', labelTr: 'Gerekli bölüm(ler)/çalışma alan(lar)ı' },
      { key: 'secondDegreeRequired', label: 'If a second U.S. degree is required, specify it and its field(s)', labelTr: 'İkinci bir ABD derecesi gerekiyorsa belirtin' },
      { key: 'trainingMonthsRequired', label: 'Months of training required (if applicable)', labelTr: 'Gerekli eğitim süresi (ay)' },
      { key: 'trainingFieldsRequired', label: 'Field(s)/name(s) of training required', labelTr: 'Gerekli eğitim alan(lar)ı/adı' },
      { key: 'experienceMonthsRequired', label: 'Months of experience required (if applicable)', labelTr: 'Gerekli deneyim süresi (ay)' },
      { key: 'experienceOccupationRequired', label: 'Occupation in which experience is required', labelTr: 'Deneyimin gerekli olduğu meslek' },
      { key: 'otherDegreeAccepted', label: 'If an alternate "Other degree" is accepted, specify it', labelTr: 'Alternatif "Diğer derece" kabul ediliyorsa belirtin' },
      { key: 'fieldsOfStudyAccepted', label: 'Alternate major(s)/field(s) of study accepted', labelTr: 'Kabul edilen alternatif bölüm(ler)' },
      { key: 'altTrainingMonthsAccepted', label: 'Months of alternate training accepted', labelTr: 'Kabul edilen alternatif eğitim süresi (ay)' },
      { key: 'altTrainingFieldsAccepted', label: 'Alternate training field(s)/name(s) accepted', labelTr: 'Kabul edilen alternatif eğitim alan(lar)ı' },
      { key: 'altExperienceMonthsAccepted', label: 'Months of alternate experience accepted', labelTr: 'Kabul edilen alternatif deneyim süresi (ay)' },
      { key: 'specialSkillLicense', label: 'Special skill — license/certification required (if any)', labelTr: 'Özel beceri — gerekli lisans/sertifika (varsa)' },
      { key: 'specialSkillLanguage', label: 'Special skill — foreign language required (if any)', labelTr: 'Özel beceri — gerekli yabancı dil (varsa)' },
      { key: 'specialSkillResidency', label: 'Special skill — residency/fellowship required (if any)', labelTr: 'Özel beceri — gerekli ikamet/fellowship (varsa)' },
      { key: 'specialSkillOther', label: 'Special skill — other requirement (if any)', labelTr: 'Özel beceri — diğer gereklilik (varsa)' },
      { key: 'suggestedSocCode', label: 'Suggested SOC (O*NET/OEWS) code', labelTr: 'Önerilen SOC (O*NET/OEWS) kodu' },
      { key: 'suggestedSocTitle', label: 'Suggested SOC (O*NET/OEWS) occupation title', labelTr: 'Önerilen SOC meslek unvanı' },
      { key: 'reportsToJobTitle', label: 'Job title of the official the employee reports to (if applicable)', labelTr: 'Çalışanın rapor vereceği yetkilinin unvanı (varsa)' },
      { key: 'travelDetails', label: 'If travel is required, geographic location and frequency', labelTr: 'Seyahat gerekiyorsa, konum ve sıklık' }
    ]
  },
  {
    title: 'Worksite (Place of Employment)',
    titleTr: 'İşyeri Bilgisi',
    fields: [
      { key: 'worksiteAddress1', label: 'Worksite address 1', labelTr: 'İşyeri adresi 1', required: true },
      { key: 'worksiteAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'worksiteCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'worksiteState', label: 'State', labelTr: 'Eyalet', required: true },
      { key: 'worksiteCounty', label: 'County', labelTr: 'İlçe' },
      { key: 'worksitePostalCode', label: 'Postal code', labelTr: 'Posta kodu', required: true }
    ]
  }
];
