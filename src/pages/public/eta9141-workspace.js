import { renderGovernmentFormWorkspace } from './government-form-workspace.js';
import { ETA9141_SECTIONS } from '../../data/eta9141-form-schema.js';
import { CHECKBOX_REMINDERS } from '../../data/eta9141-field-map.js';
import * as eta9141Draft from '../../services/eta9141-draft.service.js';

export function renderEta9141WorkspacePage(mountEl) {
  renderGovernmentFormWorkspace(mountEl, {
    sections: ETA9141_SECTIONS,
    draftService: eta9141Draft,
    apiPath: '/api/fill-pdf?form=eta9141',
    titleEn: 'ETA-9141 Workspace',
    titleTr: 'ETA-9141 Hazırlık',
    checkboxReminderCount: CHECKBOX_REMINDERS.length,
    downloadFilename: 'ETA-9141-draft.pdf',
    introEn:
      'This tool fills the real, current official ETA-9141 PDF with exactly what you type below and gives it to you to download. It never submits anything automatically. Review the generated PDF carefully, check the boxes listed on its cover page yourself, and file the actual application through flag.dol.gov (or your representative) yourself.',
    introTr:
      'Bu araç, girdiğin bilgileri gerçek, güncel resmi ETA-9141 PDF\'ine aynen işler ve sana indirme için verir. Hiçbir şeyi otomatik olarak göndermez. Oluşturulan PDF\'i dikkatle incele, kapak sayfasında listelenen onay kutularını kendin işaretle, ve gerçek başvuruyu flag.dol.gov üzerinden (veya temsilcin aracılığıyla) kendin yap.'
  });
}
