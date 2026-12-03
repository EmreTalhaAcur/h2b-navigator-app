import { fillGovernmentPdf } from './government-pdf-filler.service.js';
import { TEXT_FIELD_MAP, TEMPORARY_NEED_CHECKBOXES, REPRESENTATIVE_CHECKBOXES, EMPLOYER_TYPE_CHECKBOXES, CHECKBOX_REMINDERS } from '../data/eta9142b-field-map.js';

export async function fillEta9142bPdf(pdfBytes, draftData = {}) {
  return fillGovernmentPdf(pdfBytes, draftData, {
    textFieldMap: TEXT_FIELD_MAP,
    checkboxGroups: [
      { draftKey: 'temporaryNeedType', optionToField: TEMPORARY_NEED_CHECKBOXES },
      { draftKey: 'representativeType', optionToField: REPRESENTATIVE_CHECKBOXES },
      { draftKey: 'employerType', optionToField: EMPLOYER_TYPE_CHECKBOXES }
    ],
    coverTitle: 'ETA-9142B',
    checkboxReminders: CHECKBOX_REMINDERS
  });
}
