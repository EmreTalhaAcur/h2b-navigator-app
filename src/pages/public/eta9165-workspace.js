import { renderGovernmentFormWorkspace } from './government-form-workspace.js';
import { ETA9165_SECTIONS } from '../../data/eta9165-form-schema.js';
import { CHECKBOX_REMINDERS } from '../../data/eta9165-field-map.js';
import * as eta9165Draft from '../../services/eta9165-draft.service.js';

export function renderEta9165WorkspacePage(mountEl) {
  renderGovernmentFormWorkspace(mountEl, {
    sections: ETA9165_SECTIONS,
    draftService: eta9165Draft,
    apiPath: '/api/fill-pdf?form=eta9165',
    titleEn: 'ETA-9165 Workspace',
    titleTr: 'ETA-9165 Hazırlık',
    checkboxReminderCount: CHECKBOX_REMINDERS.length,
    downloadFilename: 'ETA-9165-draft.pdf',
    introEn:
      'ETA-9165 is only needed if the employer is requesting to use a private wage survey instead of the default government wage data as the prevailing wage source — most H-2B filings never need this form. This tool fills the real, current official PDF with exactly what you type below. Most of this form is Yes/No compliance questions about the survey\'s own methodology that require your own judgment and are not filled automatically — see the generated PDF\'s cover page for the full list. It never submits anything automatically; file it yourself through flag.dol.gov.',
    introTr:
      'ETA-9165, yalnızca işveren varsayılan devlet ücret verisi yerine özel bir ücret anketi kullanmak istediğinde gereklidir — çoğu H-2B başvurusu bu formu hiç gerektirmez. Bu araç, gerçek, güncel resmi PDF\'i girdiğin bilgilerle doldurur. Bu formun çoğu, anketin kendi metodolojisi hakkında kendi yargınızı gerektiren ve otomatik doldurulmayan Evet/Hayır sorularından oluşur — tam liste için oluşturulan PDF\'in kapak sayfasına bakın. Hiçbir şeyi otomatik göndermez; flag.dol.gov üzerinden kendin dosyala.'
  });
}
