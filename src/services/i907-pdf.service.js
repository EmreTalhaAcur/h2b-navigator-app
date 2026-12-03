import { fillGovernmentPdf } from './government-pdf-filler.service.js';
import { TEXT_FIELD_MAP, CHECKBOX_REMINDERS } from '../data/i907-field-map.js';

export async function fillI907Pdf(pdfBytes, draftData = {}) {
  return fillGovernmentPdf(pdfBytes, draftData, {
    textFieldMap: TEXT_FIELD_MAP,
    coverTitle: 'I-907',
    checkboxReminders: CHECKBOX_REMINDERS
  });
}
