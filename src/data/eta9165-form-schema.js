/** Drives the ETA-9165 workspace UI. Only used if the employer is requesting a private wage survey as the wage source (optional — most H-2B filings use the default OES wage and never need this form). */
export const ETA9165_SECTIONS = [
  {
    title: 'Point of Contact',
    titleTr: 'İletişim Kişisi',
    fields: [
      { key: 'contactLastName', label: "Contact's last name", labelTr: 'Soyadı', required: true },
      { key: 'contactFirstName', label: 'First name', labelTr: 'Adı', required: true },
      { key: 'contactMiddleName', label: 'Middle name(s)', labelTr: 'Orta ad(lar)' },
      { key: 'contactPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'contactExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'contactFax', label: 'Fax number', labelTr: 'Faks numarası' },
      { key: 'contactEmail', label: 'E-mail address', labelTr: 'E-posta adresi', required: true }
    ]
  },
  {
    title: 'Employer Information',
    titleTr: 'İşveren Bilgisi',
    fields: [
      { key: 'employerLegalName', label: 'Legal business name', labelTr: 'Yasal işletme adı', required: true },
      { key: 'dba', label: 'Trade name / DBA, if applicable', labelTr: 'Ticari isim (varsa)' },
      { key: 'employerPhone', label: 'Telephone number', labelTr: 'Telefon numarası', required: true },
      { key: 'employerExtension', label: 'Extension', labelTr: 'Dahili' },
      { key: 'fein', label: 'FEIN', labelTr: 'FEIN', required: true },
      { key: 'naicsCode', label: 'NAICS code (at least 4 digits)', labelTr: 'NAICS kodu (en az 4 hane)', required: true }
    ]
  },
  {
    title: 'Survey Information',
    titleTr: 'Anket Bilgisi',
    fields: [
      { key: 'surveyName', label: 'Survey name or title', labelTr: 'Anket adı veya başlığı', required: true },
      { key: 'surveyorOrgName', label: 'Name of the third-party surveyor (individual or organization/association)', labelTr: 'Üçüncü taraf anketörün adı (kişi veya kuruluş)', required: true },
      { key: 'surveyorRepName', label: "Name of the surveyor's official representative who approved the survey", labelTr: 'Anketi onaylayan anketörün resmi temsilcisinin adı' },
      { key: 'pocLastName', label: 'Additional point of contact — last name', labelTr: 'Ek iletişim kişisi — soyadı' },
      { key: 'pocFirstName', label: 'Additional point of contact — first name', labelTr: 'Ek iletişim kişisi — adı' }
    ]
  },
  {
    title: 'Wage Data',
    titleTr: 'Ücret Verisi',
    fields: [
      { key: 'meanWageDollar', label: 'Mean wage — dollars', labelTr: 'Ortalama ücret — dolar' },
      { key: 'meanWageCents', label: 'Mean wage — cents', labelTr: 'Ortalama ücret — sent' },
      { key: 'medianWageDollar', label: 'Median wage — dollars', labelTr: 'Medyan ücret — dolar' },
      { key: 'medianWageCents', label: 'Median wage — cents', labelTr: 'Medyan ücret — sent' },
      { key: 'surveyWageReported', label: 'Hourly/weekly/monthly wage reported from the survey', labelTr: 'Anketten bildirilen saatlik/haftalık/aylık ücret' },
      { key: 'surveyEmployerCount', label: 'Based on data from how many employers (minimum 3)', labelTr: 'Kaç işverenden gelen veriye dayanıyor (en az 3)' },
      { key: 'surveyWorkerCount', label: 'Based on wage data from how many workers (minimum 30)', labelTr: 'Kaç işçinin ücret verisine dayanıyor (en az 30)' }
    ]
  }
];
