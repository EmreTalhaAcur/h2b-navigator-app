/** Drives the I-129 workspace UI. Keys match src/data/i129-field-map.js. Intentionally omits SSN/DOB/passport/A-Number/receipt-number fields — see that file's header. */
export const I129_SECTIONS = [
  {
    title: 'Part 1. Petitioner Information',
    titleTr: 'Bölüm 1. Dilekçe Sahibi Bilgisi',
    fields: [
      { key: 'petitionerLastName', label: "Petitioner's last name (if an individual)", labelTr: 'Dilekçe sahibinin soyadı (bireyse)' },
      { key: 'petitionerFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'companyName', label: 'Company or organization name', labelTr: 'Şirket veya kuruluş adı', required: true },
      { key: 'careOfName', label: 'In care of name', labelTr: 'İlgili kişi (c/o)' },
      { key: 'streetAddress', label: 'Street number and name', labelTr: 'Sokak numarası ve adı', required: true },
      { key: 'aptSteFlrNumber', label: 'Apt/Ste/Flr number', labelTr: 'Daire/Suit/Kat numarası' },
      { key: 'city', label: 'City or town', labelTr: 'Şehir', required: true },
      { key: 'zipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'province', label: 'Province', labelTr: 'Bölge' },
      { key: 'postalCode', label: 'Postal code', labelTr: 'Posta kodu' },
      { key: 'country', label: 'Country', labelTr: 'Ülke', default: 'USA' },
      { key: 'email', label: 'E-mail address', labelTr: 'E-posta adresi', required: true },
      { key: 'daytimePhone', label: 'Daytime telephone number', labelTr: 'Gündüz telefon numarası', required: true },
      { key: 'mobilePhone', label: 'Mobile telephone number', labelTr: 'Cep telefonu numarası' }
    ]
  },
  {
    title: 'Part 2. Information About This Petition',
    titleTr: 'Bölüm 2. Bu Dilekçe Hakkında Bilgi',
    fields: [
      { key: 'classificationSymbol', label: 'Requested nonimmigrant classification', labelTr: 'Talep edilen göçmen olmayan sınıflandırma', required: true, default: 'H-2B' },
      { key: 'classificationBasis', label: 'Basis for classification', labelTr: 'Sınıflandırma temeli', type: 'select', options: [['', '—'], ['new_employment', 'a. New employment'], ['continuation', 'b. Continuation of previously approved employment'], ['previously_approved_change', 'c. Change in previously approved employment'], ['new_concurrent', 'd. New concurrent employment'], ['change_of_employer', 'e. Change of employer'], ['amended', 'f. Amended petition']], required: true },
      { key: 'totalWorkers', label: 'Total number of workers included in this petition', labelTr: 'Bu dilekçeye dahil edilen toplam işçi sayısı', required: true },
      { key: 'beneficiaryType', label: 'Type of beneficiaries requested', labelTr: 'Talep edilen yararlanıcı türü', type: 'select', options: [['', '—'], ['named', 'Named'], ['unnamed', 'Unnamed (H-2A/H-2B only)']] },
      { key: 'beneficiaryLastName', label: "Beneficiary's last name (if named)", labelTr: 'Yararlanıcının soyadı (adlandırılmışsa)' },
      { key: 'beneficiaryFirstName', label: 'First name', labelTr: 'Adı' }
    ]
  },
  {
    title: 'Part 4. Processing Information (non-sensitive fields only)',
    titleTr: 'Bölüm 4. İşlem Bilgisi (yalnızca hassas olmayan alanlar)',
    fields: [
      { key: 'countryOfBirth', label: 'Beneficiary\'s country of birth', labelTr: 'Yararlanıcının doğum ülkesi' },
      { key: 'countryOfCitizenship', label: 'Country of citizenship', labelTr: 'Vatandaşlık ülkesi' },
      { key: 'countryOfIssuance', label: 'Passport country of issuance', labelTr: 'Pasaportun verildiği ülke' },
      { key: 'currentAddressStreet', label: "Beneficiary's current U.S. street address", labelTr: 'Yararlanıcının mevcut ABD adresi (sokak)' },
      { key: 'currentAddressCity', label: 'City', labelTr: 'Şehir' },
      { key: 'currentAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'currentStatusExpiryDate', label: 'Date current status expires (mm/dd/yyyy)', labelTr: 'Mevcut statünün bitiş tarihi' }
    ]
  },
  {
    title: 'Part 5. Basic Information About the Proposed Employment',
    titleTr: 'Bölüm 5. Önerilen İstihdam Hakkında Temel Bilgi',
    fields: [
      { key: 'jobTitle', label: 'Job title', labelTr: 'İş unvanı', required: true },
      { key: 'dolCaseNumber', label: 'LCA or ETA (DOL) case number', labelTr: 'LCA veya ETA (DOL) vaka numarası', required: true },
      { key: 'worksiteAddressStreet', label: 'Worksite street address (if different from Part 1)', labelTr: 'İşyeri adresi (Bölüm 1\'den farklıysa)' },
      { key: 'worksiteAddressCity', label: 'City', labelTr: 'Şehir' },
      { key: 'worksiteAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'worksiteThirdPartyOrg', label: 'Third-party organization name (if worksite is a third-party location)', labelTr: 'Üçüncü taraf kuruluş adı (işyeri üçüncü taraf lokasyonuysa)' },
      { key: 'employmentStartDate', label: 'Employment start date (mm/dd/yyyy)', labelTr: 'İstihdam başlangıç tarihi', required: true },
      { key: 'employmentEndDate', label: 'Employment end date (mm/dd/yyyy)', labelTr: 'İstihdam bitiş tarihi', required: true },
      { key: 'hoursPerWeek', label: 'Hours per week (if not full-time)', labelTr: 'Haftalık saat (tam zamanlı değilse)' },
      { key: 'wageAmount', label: 'Wage amount ($)', labelTr: 'Ücret tutarı ($)', required: true },
      { key: 'wagePer', label: 'Wage period (Hour/Week/Month/Year)', labelTr: 'Ücret periyodu', required: true },
      { key: 'employmentExplanation', label: 'Other compensation / explanation', labelTr: 'Diğer tazminat / açıklama', type: 'textarea' }
    ]
  },
  {
    title: "Part 6. Petitioner's Business Information",
    titleTr: 'Bölüm 6. Dilekçe Sahibinin İşletme Bilgisi',
    fields: [
      { key: 'typeOfBusiness', label: 'Type of business', labelTr: 'İşletme türü', required: true },
      { key: 'yearEstablished', label: 'Year established', labelTr: 'Kuruluş yılı' },
      { key: 'numberOfEmployees', label: 'Number of employees', labelTr: 'Çalışan sayısı' },
      { key: 'grossAnnualIncome', label: 'Gross annual income', labelTr: 'Brüt yıllık gelir' },
      { key: 'netAnnualIncome', label: 'Net annual income', labelTr: 'Net yıllık gelir' }
    ]
  },
  {
    title: 'Part 7/8. Signatory Contact & Preparer (never includes the signature itself)',
    titleTr: 'Bölüm 7/8. İmza Yetkilisi İletişimi ve Hazırlayan (asla imzanın kendisini içermez)',
    fields: [
      { key: 'signatorySectionEmail', label: "Authorized signatory's e-mail", labelTr: 'Yetkili imzacının e-postası' },
      { key: 'signatorySectionPhone', label: 'Daytime phone', labelTr: 'Gündüz telefonu' },
      { key: 'preparerLastName', label: "Preparer's last name (if other than petitioner)", labelTr: 'Hazırlayanın soyadı (dilekçe sahibinden farklıysa)' },
      { key: 'preparerFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'preparerBusinessName', label: 'Business/organization name', labelTr: 'İşletme/kuruluş adı' },
      { key: 'preparerCity', label: 'City', labelTr: 'Şehir' },
      { key: 'preparerZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'preparerCountry', label: 'Country', labelTr: 'Ülke' },
      { key: 'preparerEmail', label: 'E-mail', labelTr: 'E-posta' },
      { key: 'preparerPhone', label: 'Daytime phone', labelTr: 'Gündüz telefonu' }
    ]
  },
  {
    title: 'H Classification Supplement — Section 2 (H-2A/H-2B specific)',
    titleTr: 'H Sınıflandırma Eki — Bölüm 2 (H-2A/H-2B\'ye özel)',
    fields: [
      { key: 'dolCertificationConfirmationNumber', label: 'DOL temporary labor certification confirmation number', labelTr: 'DOL geçici iş gücü sertifikasyon onay numarası', required: true },
      { key: 'temporaryNeedType', label: 'Employment is (nature of temporary need)', labelTr: 'İstihdam (geçici ihtiyacın niteliği)', type: 'select', options: [['', '—'], ['seasonal', 'a. Seasonal'], ['peakload', 'b. Peak load'], ['intermittent', 'c. Intermittent'], ['one_time_occurrence', 'd. One-time occurrence']], required: true },
      { key: 'temporaryNeedBasis', label: 'Temporary need is', labelTr: 'Geçici ihtiyaç', type: 'select', options: [['', '—'], ['unpredictable', 'a. Unpredictable'], ['periodic', 'b. Periodic'], ['recurrent_annually', 'c. Recurrent annually']] },
      { key: 'temporaryNeedExplanation', label: 'Explain your temporary need for the workers\' services', labelTr: 'İşçilerin hizmetlerine olan geçici ihtiyacınızı açıklayın', type: 'textarea', required: true },
      { key: 'recruiterOrgName', label: 'Recruiting organization name (if using an agent/recruiter)', labelTr: 'İşe alım kuruluşunun adı (bir acente/işe alımcı kullanılıyorsa)' },
      { key: 'recruiterLastName', label: "Recruiter's last name", labelTr: 'İşe alımcının soyadı' },
      { key: 'recruiterFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'recruiterAddressCity', label: "Recruiter's city", labelTr: 'İşe alımcının şehri' },
      { key: 'recruiterAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' }
    ]
  }
];
