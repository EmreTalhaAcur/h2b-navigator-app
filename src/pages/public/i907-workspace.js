import { renderGovernmentFormWorkspace } from './government-form-workspace.js';
import { I907_SECTIONS } from '../../data/i907-form-schema.js';
import { CHECKBOX_REMINDERS } from '../../data/i907-field-map.js';
import * as i907Draft from '../../services/i907-draft.service.js';

export function renderI907WorkspacePage(mountEl) {
  renderGovernmentFormWorkspace(mountEl, {
    sections: I907_SECTIONS,
    draftService: i907Draft,
    apiPath: '/api/fill-pdf?form=i907',
    titleEn: 'I-907 Workspace',
    titleTr: 'I-907 Hazırlık',
    checkboxReminderCount: CHECKBOX_REMINDERS.length,
    downloadFilename: 'I-907-draft.pdf',
    introEn:
      'I-907 requests optional premium processing for a pending I-129 (or other) petition. This tool fills the real, current official PDF with exactly what you type below. It never asks for your A-Number, and deliberately never fills the receipt number of the pending petition you\'re expediting — a full USCIS receipt number is never stored by this platform, write it in by hand. It never submits anything automatically.',
    introTr:
      'I-907, bekleyen bir I-129 (veya başka) dilekçesi için isteğe bağlı hızlandırılmış işlem talep eder. Bu araç, gerçek, güncel resmi PDF\'i aşağıda yazdığın bilgilerle doldurur. A-Numaranı asla istemez ve hızlandırmak istediğin bekleyen dilekçenin alındı numarasını kasıtlı olarak doldurmaz — tam bir USCIS alındı numarası bu platformda asla saklanmaz, elle yazın. Hiçbir şeyi otomatik göndermez.'
  });
}
