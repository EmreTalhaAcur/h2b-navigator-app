import { PDF_URL } from '../../src/data/eta9165-field-map.js';
import { fillEta9165Pdf } from '../../src/services/eta9165-pdf.service.js';
import { handleFillPdfRequest } from '../_lib/government-form-handler.js';

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  await handleFillPdfRequest(req, res, {
    formNumber: 'ETA-9165',
    pdfUrl: PDF_URL,
    filler: fillEta9165Pdf,
    downloadFilename: 'ETA-9165-draft.pdf'
  });
}
