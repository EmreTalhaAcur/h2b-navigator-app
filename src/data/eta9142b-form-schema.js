/** Drives the ETA-9142B workspace UI. Keys match src/data/eta9142b-field-map.js. */
export const ETA9142B_SECTIONS = [
  {
    title: 'A. H-2B Application Visa Cap Estimates',
    titleTr: 'A. H-2B Kota Tahminleri',
    fields: [
      { key: 'capSubjectNote', label: 'Estimated number cap-subject', labelTr: 'Kota kapsamında tahmini sayı' },
      { key: 'capExemptNote', label: 'Estimated number cap-exempt', labelTr: 'Kota muafiyeti tahmini sayı' }
    ]
  },
  {
    title: 'B. Temporary Need Information',
    titleTr: 'B. Geçici İhtiyaç Bilgisi',
    fields: [
      { key: 'jobTitle', label: 'Job title', labelTr: 'İş unvanı', required: true },
      { key: 'socCode', label: 'SOC code', labelTr: 'SOC kodu', required: true },
      { key: 'socOccupationTitle', label: 'SOC occupation title', labelTr: 'SOC meslek unvanı', required: true },
      { key: 'numberOfWorkers', label: 'Number of workers', labelTr: 'İşçi sayısı', required: true },
      { key: 'employmentStartDate', label: 'Begin date (mm/dd/yyyy)', labelTr: 'Başlangıç tarihi', required: true },
      { key: 'employmentEndDate', label: 'End date (mm/dd/yyyy)', labelTr: 'Bitiş tarihi', required: true },
      { key: 'temporaryNeedType', label: 'Nature of temporary need', labelTr: 'Geçici ihtiyacın niteliği', type: 'select', options: [['', '—'], ['seasonal', 'Seasonal'], ['peakload', 'Peakload'], ['one_time_occurrence', 'One-Time Occurrence'], ['intermittent', 'Intermittent']], required: true },
      { key: 'temporaryNeedStatement', label: 'Statement of temporary need', labelTr: 'Geçici ihtiyaç beyanı', type: 'textarea', required: true }
    ]
  },
  {
    title: 'C. Employer Information',
    titleTr: 'C. İşveren Bilgisi',
    fields: [
      { key: 'employerLegalName', label: 'Legal business name', labelTr: 'Yasal işletme adı', required: true },
      { key: 'dba', label: 'Trade name / DBA, if applicable', labelTr: 'Ticari isim (varsa)' },
      { key: 'employerAddress1', label: 'Address 1', labelTr: 'Adres 1', required: true },
      { key: 'employerAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'employerCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'employerState', label: 'State', labelTr: 'Eyalet', required: true },
      { key: 'employerPostalCode', label: 'Postal code', labelTr: 'Posta kodu', required: true },
      { key: 'employerCountry', label: 'Country', labelTr: 'Ülke', required: true, default: 'USA' },
      { key: 'employerProvince', label: 'Province', labelTr: 'Bölge' },
      { key: 'employerPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'employerExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'fein', label: 'FEIN', labelTr: 'FEIN', required: true },
      { key: 'naicsCode', label: 'NAICS code', labelTr: 'NAICS kodu', required: true }
    ]
  },
  {
    title: 'D. Employer Point of Contact Information',
    titleTr: 'D. İşveren İletişim Kişisi Bilgisi',
    fields: [
      { key: 'contactLastName', label: "Contact's last name", labelTr: 'Soyadı', required: true },
      { key: 'contactFirstName', label: 'First name', labelTr: 'Adı', required: true },
      { key: 'contactMiddleName', label: 'Middle name(s)', labelTr: 'Orta ad(lar)' },
      { key: 'contactJobTitle', label: "Contact's job title", labelTr: 'Unvanı', required: true },
      { key: 'contactAddress1', label: 'Address 1', labelTr: 'Adres 1', required: true },
      { key: 'contactAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'contactCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'contactState', label: 'State', labelTr: 'Eyalet', required: true },
      { key: 'contactPostalCode', label: 'Postal code', labelTr: 'Posta kodu', required: true },
      { key: 'contactCountry', label: 'Country', labelTr: 'Ülke', required: true, default: 'USA' },
      { key: 'contactProvince', label: 'Province', labelTr: 'Bölge' },
      { key: 'contactPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'contactExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'contactEmail', label: 'Business e-mail', labelTr: 'İş e-postası', required: true }
    ]
  },
  {
    title: 'E. Attorney or Agent Information (if applicable)',
    titleTr: 'E. Avukat veya Temsilci Bilgisi (varsa)',
    fields: [
      { key: 'representativeType', label: 'Representation type', labelTr: 'Temsil türü', type: 'select', options: [['none', 'None'], ['agent', 'Agent'], ['attorney', 'Attorney']] },
      { key: 'attorneyLastName', label: "Attorney/agent's last name", labelTr: 'Soyadı' },
      { key: 'attorneyFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'attorneyMiddleName', label: 'Middle name(s)', labelTr: 'Orta ad(lar)' },
      { key: 'attorneyAddress1', label: 'Address 1', labelTr: 'Adres 1' },
      { key: 'attorneyAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'attorneyCity', label: 'City', labelTr: 'Şehir' },
      { key: 'attorneyState', label: 'State', labelTr: 'Eyalet' },
      { key: 'attorneyPostalCode', label: 'Postal code', labelTr: 'Posta kodu' },
      { key: 'attorneyCountry', label: 'Country', labelTr: 'Ülke' },
      { key: 'attorneyProvince', label: 'Province', labelTr: 'Bölge' },
      { key: 'attorneyPhone', label: 'Telephone number', labelTr: 'Telefon numarası' },
      { key: 'attorneyExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'attorneyEmail', label: 'Law firm e-mail', labelTr: 'Hukuk bürosu e-postası' },
      { key: 'lawFirmName', label: 'Law firm / business name', labelTr: 'Hukuk bürosu / işletme adı' },
      { key: 'lawFirmFein', label: 'Law firm FEIN', labelTr: 'Hukuk bürosu FEIN' },
      { key: 'stateBarNumbers', label: 'State bar number(s)', labelTr: 'Baro numarası(ları)' },
      { key: 'barAdmissionState', label: 'State of highest court where attorney is in good standing', labelTr: 'Avukatın kayıtlı olduğu en yüksek mahkemenin eyaleti' },
      { key: 'barAdmissionCourtName', label: 'Name of that court', labelTr: 'O mahkemenin adı' }
    ]
  },
  {
    title: 'F. Employment and Wage Information',
    titleTr: 'F. İstihdam ve Ücret Bilgisi',
    fields: [
      { key: 'swaStateName', label: 'State the job order was filed with', labelTr: 'İş ilanının sunulduğu eyalet', required: true },
      { key: 'jobOrderSubmittedDate', label: 'Date job order submitted', labelTr: 'İş ilanı sunum tarihi', required: true },
      { key: 'jobDuties', label: 'Job duties', labelTr: 'İş görevleri', type: 'textarea', required: true },
      { key: 'trainingMonthsRequired', label: 'Months of training required', labelTr: 'Gerekli eğitim süresi (ay)' },
      { key: 'experienceMonthsRequired', label: 'Months of experience required', labelTr: 'Gerekli deneyim süresi (ay)' },
      { key: 'numberSupervised', label: 'If supervising others, number supervised', labelTr: 'Denetleniyorsa, denetlenen sayısı' },
      { key: 'specialRequirements', label: 'Special requirements (skills, licenses/certifications, training fields)', labelTr: 'Özel gereklilikler (beceriler, lisans/sertifika, eğitim alanları)', type: 'textarea' },
      { key: 'deductionsFromPay', label: 'Deductions from pay', labelTr: 'Ücretten kesintiler', type: 'textarea' }
    ]
  },
  {
    title: 'Worksite',
    titleTr: 'İşyeri',
    fields: [
      { key: 'worksiteAddress1', label: 'Worksite address', labelTr: 'İşyeri adresi', required: true },
      { key: 'worksiteAddress2', label: 'Address 2', labelTr: 'Adres 2' },
      { key: 'worksiteCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'worksiteState', label: 'State', labelTr: 'Eyalet', required: true },
      { key: 'worksitePostalCode', label: 'Postal code', labelTr: 'Posta kodu', required: true },
      { key: 'worksiteCounty', label: 'County', labelTr: 'İlçe' },
      { key: 'worksiteMsaName', label: 'Metropolitan Statistical Area (MSA) name / OES area title', labelTr: 'MSA adı / OES bölge unvanı' }
    ]
  },
  {
    title: 'Recruitment Information',
    titleTr: 'İşe Alım Bilgisi',
    fields: [
      { key: 'applyPhone', label: 'Telephone number to apply', labelTr: 'Başvuru telefon numarası' },
      { key: 'applyEmail', label: 'E-mail address to apply', labelTr: 'Başvuru e-posta adresi' },
      { key: 'applyWebsite', label: 'Website (URL) to apply', labelTr: 'Başvuru web sitesi (URL)' },
      { key: 'employerType', label: 'Type of employer application', labelTr: 'İşveren başvuru türü', type: 'select', options: [['', '—'], ['individual', 'Individual Employer'], ['joint', 'Joint Employer (e.g. Job Contractor)']] }
    ]
  },
  {
    title: 'Preparer (if different from Sections D/E)',
    titleTr: 'Hazırlayan (D/E bölümlerinden farklıysa)',
    fields: [
      { key: 'preparerLastName', label: 'Last name', labelTr: 'Soyadı' },
      { key: 'preparerFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'preparerMiddleInitial', label: 'Middle initial', labelTr: 'Orta ad baş harfi' },
      { key: 'preparerFein', label: 'Law firm/business FEIN', labelTr: 'Hukuk bürosu FEIN' },
      { key: 'preparerFirmName', label: 'Law firm/business name', labelTr: 'Hukuk bürosu / işletme adı' },
      { key: 'preparerEmail', label: 'Law firm/business e-mail', labelTr: 'Hukuk bürosu e-postası' }
    ]
  }
];
