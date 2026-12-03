import { PDF_URL } from '../../src/data/eta9142b-field-map.js';
import { fillEta9142bPdf } from '../../src/services/eta9142b-pdf.service.js';
import { handleFillPdfRequest } from '../_lib/government-form-handler.js';

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  await handleFillPdfRequest(req, res, {
    formNumber: 'ETA-9142B',
    pdfUrl: PDF_URL,
    filler: fillEta9142bPdf,
    downloadFilename: 'ETA-9142B-draft.pdf'
  });
}
