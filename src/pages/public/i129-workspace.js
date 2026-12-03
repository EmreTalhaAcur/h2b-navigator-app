import { renderGovernmentFormWorkspace } from './government-form-workspace.js';
import { I129_SECTIONS } from '../../data/i129-form-schema.js';
import { CHECKBOX_REMINDERS } from '../../data/i129-field-map.js';
import * as i129Draft from '../../services/i129-draft.service.js';

export function renderI129WorkspacePage(mountEl) {
  renderGovernmentFormWorkspace(mountEl, {
    sections: I129_SECTIONS,
    draftService: i129Draft,
    apiPath: '/api/fill-pdf?form=i129',
    titleEn: 'I-129 Workspace',
    titleTr: 'I-129 Hazırlık',
    checkboxReminderCount: CHECKBOX_REMINDERS.length,
    downloadFilename: 'I-129-draft.pdf',
    introEn:
      'This tool fills the real, current official USCIS I-129 PDF (Parts 1-8 plus the H-2A/H-2B section of the H Classification Supplement) with exactly what you type below. It deliberately never asks for or fills your SSN, date of birth, passport/travel document number, A-Number, or any USCIS receipt number — those stay off this platform entirely; write them in by hand on the generated PDF. It never submits anything automatically — review carefully and file through your attorney or USCIS\'s official channels yourself.',
    introTr:
      'Bu araç, gerçek, güncel resmi USCIS I-129 PDF\'ini (Bölüm 1-8 ve H Sınıflandırma Eki\'nin H-2A/H-2B bölümü) aşağıda yazdığın bilgilerle doldurur. Kasıtlı olarak SSN, doğum tarihi, pasaport/seyahat belgesi numarası, A-Numarası veya herhangi bir USCIS alındı numarası istemez veya doldurmaz — bunlar bu platforma hiç girmez; oluşturulan PDF\'e elle yazın. Hiçbir şeyi otomatik göndermez — dikkatle incele ve avukatın veya USCIS\'in resmi kanalları aracılığıyla kendin dosyala.'
  });
}
