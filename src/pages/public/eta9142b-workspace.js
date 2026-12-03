import { renderGovernmentFormWorkspace } from './government-form-workspace.js';
import { ETA9142B_SECTIONS } from '../../data/eta9142b-form-schema.js';
import { CHECKBOX_REMINDERS } from '../../data/eta9142b-field-map.js';
import * as eta9142bDraft from '../../services/eta9142b-draft.service.js';

export function renderEta9142bWorkspacePage(mountEl) {
  renderGovernmentFormWorkspace(mountEl, {
    sections: ETA9142B_SECTIONS,
    draftService: eta9142bDraft,
    apiPath: '/api/fill-pdf?form=eta9142b',
    titleEn: 'ETA-9142B Workspace',
    titleTr: 'ETA-9142B Hazırlık',
    checkboxReminderCount: CHECKBOX_REMINDERS.length,
    downloadFilename: 'ETA-9142B-draft.pdf',
    introEn:
      'This tool fills the real, current official ETA-9142B PDF with exactly what you type below and gives it to you to download. It never submits anything automatically. This form has many attestation and recruitment Yes/No/N/A questions that are NOT filled — review the generated PDF\'s cover page for the full list, and file the actual application through flag.dol.gov (or your representative) yourself.',
    introTr:
      'Bu araç, girdiğin bilgileri gerçek, güncel resmi ETA-9142B PDF\'ine aynen işler ve sana indirme için verir. Hiçbir şeyi otomatik olarak göndermez. Bu formda doldurulmayan birçok taahhüt ve işe alım Evet/Hayır/Yok sorusu var — tam liste için oluşturulan PDF\'in kapak sayfasına bakın, ve gerçek başvuruyu flag.dol.gov üzerinden (veya temsilcin aracılığıyla) kendin yap.'
  });
}
