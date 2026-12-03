/** Drives the I-907 workspace UI. Keys match src/data/i907-field-map.js. Intentionally omits A-Number and the pending-petition receipt number — see that file's header. */
export const I907_SECTIONS = [
  {
    title: 'Part 1. Information About the Person Filing This Request',
    titleTr: 'Bölüm 1. Bu Talebi Sunan Kişi Hakkında Bilgi',
    fields: [
      { key: 'petitionerLastName', label: 'Last name', labelTr: 'Soyadı', required: true },
      { key: 'petitionerFirstName', label: 'First name', labelTr: 'Adı', required: true },
      { key: 'petitionerMiddleName', label: 'Middle name', labelTr: 'Orta ad' },
      { key: 'companyName', label: 'Company or organization named in the related case', labelTr: 'İlgili davada adı geçen şirket veya kuruluş', required: true },
      { key: 'mailingInCareOfName', label: 'In care of name', labelTr: 'İlgili kişi (c/o)' },
      { key: 'mailingStreet', label: 'Mailing address — street', labelTr: 'Posta adresi — sokak', required: true },
      { key: 'mailingAptSteFlrNumber', label: 'Apt/Ste/Flr number', labelTr: 'Daire/Suit/Kat numarası' },
      { key: 'mailingCity', label: 'City', labelTr: 'Şehir', required: true },
      { key: 'mailingZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'mailingProvince', label: 'Province', labelTr: 'Bölge' },
      { key: 'mailingPostalCode', label: 'Postal code', labelTr: 'Posta kodu' },
      { key: 'mailingCountry', label: 'Country', labelTr: 'Ülke', default: 'USA' },
      { key: 'attorneyStateBarNumber', label: 'Attorney state bar number (if applicable)', labelTr: 'Avukat baro numarası (varsa)' },
      { key: 'uscisOnlineAccountNumber', label: 'USCIS online account number (if any)', labelTr: 'USCIS çevrimiçi hesap numarası (varsa)' }
    ]
  },
  {
    title: 'Part 2. Information About This Request',
    titleTr: 'Bölüm 2. Bu Talep Hakkında Bilgi',
    fields: [
      { key: 'formNumberBeingExpedited', label: 'Form number for which premium processing is requested', labelTr: 'Hızlandırılmış işlem talep edilen form numarası', required: true, default: 'I-129' },
      { key: 'classificationRequested', label: 'Classification or eligibility requested', labelTr: 'Talep edilen sınıflandırma veya uygunluk', required: true, default: 'H-2B' },
      { key: 'applicantLastName', label: "Petitioner/applicant's last name", labelTr: 'Dilekçe/başvuru sahibinin soyadı' },
      { key: 'applicantFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'companyPocTitle', label: "Company point of contact's title", labelTr: 'Şirket iletişim kişisinin unvanı' },
      { key: 'companyPocLastName', label: 'Last name', labelTr: 'Soyadı' },
      { key: 'companyPocFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'companyIrsTaxNumber', label: 'Company IRS tax number', labelTr: 'Şirket IRS vergi numarası' },
      { key: 'physicalAddressStreet', label: 'Physical address — street (if different from mailing)', labelTr: 'Fiziksel adres — sokak (posta adresinden farklıysa)' },
      { key: 'physicalAddressCity', label: 'City', labelTr: 'Şehir' },
      { key: 'physicalAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' }
    ]
  },
  {
    title: 'Part 3. Interpreter / Representative Contact',
    titleTr: 'Bölüm 3. Tercüman / Temsilci İletişimi',
    fields: [
      { key: 'interpreterLanguage', label: 'Language', labelTr: 'Dil' },
      { key: 'representativeName', label: 'Name of representative', labelTr: 'Temsilcinin adı' },
      { key: 'companyDaytimePhone', label: 'Daytime phone', labelTr: 'Gündüz telefonu' },
      { key: 'companyMobilePhone', label: 'Mobile phone', labelTr: 'Cep telefonu' },
      { key: 'companyEmail', label: 'E-mail', labelTr: 'E-posta' }
    ]
  },
  {
    title: "Part 4. Interpreter's Information",
    titleTr: 'Bölüm 4. Tercümanın Bilgileri',
    fields: [
      { key: 'interpreterFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'interpreterLastName', label: 'Last name', labelTr: 'Soyadı' },
      { key: 'interpreterBusinessName', label: 'Business/organization name', labelTr: 'İşletme/kuruluş adı' },
      { key: 'interpreterAddressCity', label: 'City', labelTr: 'Şehir' },
      { key: 'interpreterAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'interpreterPhone', label: 'Daytime phone', labelTr: 'Gündüz telefonu' },
      { key: 'interpreterEmail', label: 'E-mail', labelTr: 'E-posta' },
      { key: 'interpreterOtherLanguage', label: 'Other language', labelTr: 'Diğer dil' }
    ]
  },
  {
    title: 'Part 5. Preparer Information (if other than petitioner)',
    titleTr: 'Bölüm 5. Hazırlayan Bilgisi (dilekçe sahibinden farklıysa)',
    fields: [
      { key: 'preparerFirstName', label: 'First name', labelTr: 'Adı' },
      { key: 'preparerLastName', label: 'Last name', labelTr: 'Soyadı' },
      { key: 'preparerBusinessName', label: 'Business/organization name', labelTr: 'İşletme/kuruluş adı' },
      { key: 'preparerAddressCity', label: 'City', labelTr: 'Şehir' },
      { key: 'preparerAddressZipCode', label: 'ZIP code', labelTr: 'ZIP kodu' },
      { key: 'preparerDaytimePhone', label: 'Daytime phone', labelTr: 'Gündüz telefonu' },
      { key: 'preparerFax', label: 'Fax number', labelTr: 'Faks numarası' },
      { key: 'preparerEmail', label: 'E-mail', labelTr: 'E-posta' }
    ]
  }
];
