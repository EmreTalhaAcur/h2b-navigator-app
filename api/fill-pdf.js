import { handleFillPdfRequest } from './_lib/government-form-handler.js';

import { PDF_URL as ETA9141_URL } from '../src/data/eta9141-field-map.js';
import { fillEta9141Pdf } from '../src/services/eta9141-pdf.service.js';
import { PDF_URL as ETA9142B_URL } from '../src/data/eta9142b-field-map.js';
import { fillEta9142bPdf } from '../src/services/eta9142b-pdf.service.js';
import { PDF_URL as ETA9165_URL } from '../src/data/eta9165-field-map.js';
import { fillEta9165Pdf } from '../src/services/eta9165-pdf.service.js';
import { PDF_URL as I129_URL } from '../src/data/i129-field-map.js';
import { fillI129Pdf } from '../src/services/i129-pdf.service.js';
import { PDF_URL as I907_URL } from '../src/data/i907-field-map.js';
import { fillI907Pdf } from '../src/services/i907-pdf.service.js';

/**
 * Single serverless function handling every "fill the real government
 * PDF" form, dispatched by `req.query.form`. Consolidated from one
 * function per form specifically to stay under Vercel Hobby's 12-function-
 * per-deployment limit as the number of supported forms grew — see
 * docs/government-pdf-filling.md. Each form keeps its own field map,
 * filler service, and frontend workspace page; only the HTTP entry point
 * is shared.
 */
const FORMS = {
  'eta9141': { formNumber: 'ETA-9141', pdfUrl: ETA9141_URL, filler: fillEta9141Pdf, downloadFilename: 'ETA-9141-draft.pdf' },
  'eta9142b': { formNumber: 'ETA-9142B', pdfUrl: ETA9142B_URL, filler: fillEta9142bPdf, downloadFilename: 'ETA-9142B-draft.pdf' },
  'eta9165': { formNumber: 'ETA-9165', pdfUrl: ETA9165_URL, filler: fillEta9165Pdf, downloadFilename: 'ETA-9165-draft.pdf' },
  'i129': { formNumber: 'I-129', pdfUrl: I129_URL, filler: fillI129Pdf, downloadFilename: 'I-129-draft.pdf' },
  'i907': { formNumber: 'I-907', pdfUrl: I907_URL, filler: fillI907Pdf, downloadFilename: 'I-907-draft.pdf' }
};

export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  const formKey = req.query?.form;
  const config = FORMS[formKey];
  if (!config) {
    res.status(400).json({ error: `Unknown or missing form. Use one of: ${Object.keys(FORMS).join(', ')}` });
    return;
  }
  await handleFillPdfRequest(req, res, config);
}
