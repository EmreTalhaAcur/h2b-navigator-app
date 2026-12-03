import { fillGovernmentPdf } from './government-pdf-filler.service.js';
import {
  TEXT_FIELD_MAP, CLASSIFICATION_BASIS_CHECKBOXES, BENEFICIARY_TYPE_CHECKBOXES,
  TEMPORARY_NEED_TYPE_CHECKBOXES, TEMPORARY_NEED_BASIS_CHECKBOXES, CHECKBOX_REMINDERS
} from '../data/i129-field-map.js';

export async function fillI129Pdf(pdfBytes, draftData = {}) {
  return fillGovernmentPdf(pdfBytes, draftData, {
    textFieldMap: TEXT_FIELD_MAP,
    checkboxGroups: [
      { draftKey: 'classificationBasis', optionToField: CLASSIFICATION_BASIS_CHECKBOXES },
      { draftKey: 'beneficiaryType', optionToField: BENEFICIARY_TYPE_CHECKBOXES },
      { draftKey: 'temporaryNeedType', optionToField: TEMPORARY_NEED_TYPE_CHECKBOXES },
      { draftKey: 'temporaryNeedBasis', optionToField: TEMPORARY_NEED_BASIS_CHECKBOXES }
    ],
    coverTitle: 'I-129',
    checkboxReminders: CHECKBOX_REMINDERS
  });
}
