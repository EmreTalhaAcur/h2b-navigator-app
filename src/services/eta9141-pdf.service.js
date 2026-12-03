/**
 * ETA-9141-specific wrapper over the shared PDF-filling engine. See
 * src/services/government-pdf-filler.service.js for how filling works and
 * why checkboxes are mostly left for manual completion.
 */
import { fillGovernmentPdf } from './government-pdf-filler.service.js';
import { TEXT_FIELD_MAP, FANOUT_GROUPS, REPRESENTATIVE_CHECKBOX, CHECKBOX_REMINDERS } from '../data/eta9141-field-map.js';

export async function fillEta9141Pdf(pdfBytes, draftData = {}) {
  return fillGovernmentPdf(pdfBytes, draftData, {
    textFieldMap: TEXT_FIELD_MAP,
    fanoutGroups: FANOUT_GROUPS,
    checkboxGroups: [{ draftKey: 'representativeType', optionToField: REPRESENTATIVE_CHECKBOX }],
    coverTitle: 'ETA-9141',
    checkboxReminders: CHECKBOX_REMINDERS
  });
}
