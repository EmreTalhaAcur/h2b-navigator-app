import { PDF_URL } from '../../src/data/eta9141-field-map.js';
import { fillEta9141Pdf } from '../../src/services/eta9141-pdf.service.js';
import { handleFillPdfRequest } from '../_lib/government-form-handler.js';

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  await handleFillPdfRequest(req, res, {
    formNumber: 'ETA-9141',
    pdfUrl: PDF_URL,
    filler: fillEta9141Pdf,
    downloadFilename: 'ETA-9141-draft.pdf'
  });
}
