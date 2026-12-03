import { fillGovernmentPdf } from './government-pdf-filler.service.js';
import { TEXT_FIELD_MAP, CHECKBOX_REMINDERS } from '../data/eta9165-field-map.js';

export async function fillEta9165Pdf(pdfBytes, draftData = {}) {
  return fillGovernmentPdf(pdfBytes, draftData, {
    textFieldMap: TEXT_FIELD_MAP,
    coverTitle: 'ETA-9165',
    checkboxReminders: CHECKBOX_REMINDERS
  });
}
