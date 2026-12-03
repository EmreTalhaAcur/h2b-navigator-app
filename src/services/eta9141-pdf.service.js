/**
 * Fills the real ETA-9141 PDF's text fields with employer-entered data and
 * prepends a cover page listing what was NOT filled (checkboxes — see
 * src/data/eta9141-field-map.js for why) plus the standard draft
 * disclaimer. Never flattens the form — the output stays editable so the
 * employer or their attorney can review and finish it before filing.
 *
 * This never submits anything anywhere. It is purely local PDF
 * manipulation of a copy of the official form.
 */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { TEXT_FIELD_MAP, FANOUT_GROUPS, REPRESENTATIVE_CHECKBOX, CHECKBOX_REMINDERS } from '../data/eta9141-field-map.js';

const FANOUT_SUFFIX_KEYS = new Set(Object.values(FANOUT_GROUPS).flat());

/**
 * @param {Uint8Array} pdfBytes the official ETA-9141 PDF, fetched fresh
 * @param {object} draftData keys matching src/data/eta9141-field-map.js (plus optional `representativeType`: 'agent' | 'attorney')
 * @returns {Promise<{bytes: Uint8Array, skippedFields: string[]}>}
 */
export async function fillEta9141Pdf(pdfBytes, draftData = {}) {
  const pdf = await PDFDocument.load(pdfBytes);
  const form = pdf.getForm();
  const skippedFields = [];

  function setText(fieldName, value) {
    if (value === undefined || value === null || value === '') return;
    try {
      const field = form.getTextField(fieldName);
      // Several fields in the real PDF default to auto font sizing (DA
      // font size 0), which can render longer text absurdly large in a
      // multiline cell. A fixed, modest size reads correctly everywhere
      // this form's cells are big enough for text at all.
      field.setFontSize(10);
      field.setText(String(value));
    } catch {
      skippedFields.push(fieldName);
    }
  }

  function setCheckbox(fieldName, checked) {
    try {
      const box = form.getCheckBox(fieldName);
      if (checked) box.check();
      else box.uncheck();
    } catch {
      skippedFields.push(fieldName);
    }
  }

  for (const [draftKey, pdfFieldName] of Object.entries(TEXT_FIELD_MAP)) {
    if (FANOUT_SUFFIX_KEYS.has(draftKey)) continue; // handled via the fan-out loop below
    setText(pdfFieldName, draftData[draftKey]);
  }

  for (const [baseKey, suffixKeys] of Object.entries(FANOUT_GROUPS)) {
    const value = draftData[baseKey];
    if (value === undefined || value === null || value === '') continue;
    for (const suffixKey of suffixKeys) {
      setText(TEXT_FIELD_MAP[suffixKey], value);
    }
  }

  if (draftData.representativeType === 'agent') {
    setCheckbox(REPRESENTATIVE_CHECKBOX.agent, true);
  } else if (draftData.representativeType === 'attorney') {
    setCheckbox(REPRESENTATIVE_CHECKBOX.attorney, true);
  }

  await addCoverPage(pdf);

  const bytes = await pdf.save();
  return { bytes, skippedFields };
}

async function addCoverPage(pdf) {
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.insertPage(0, [612, 792]); // US Letter

  let y = 740;
  const left = 54;
  const lineHeight = 14;

  function drawLine(text, { bold = false, size = 10, color = rgb(0.09, 0.16, 0.29), gap = lineHeight } = {}) {
    page.drawText(text, { x: left, y, size, font: bold ? boldFont : font, color });
    y -= gap;
  }

  function drawWrapped(text, { size = 9, maxCharsPerLine = 95 } = {}) {
    const words = text.split(' ');
    let line = '';
    for (const word of words) {
      if ((line + ' ' + word).trim().length > maxCharsPerLine) {
        drawLine(line.trim(), { size, gap: 12 });
        line = word;
      } else {
        line = `${line} ${word}`;
      }
    }
    if (line.trim()) drawLine(line.trim(), { size, gap: 12 });
  }

  drawLine('DRAFT — Prepared by H2B Navigator', { bold: true, size: 16, gap: 22 });
  drawLine(`Generated ${new Date().toISOString().slice(0, 10)}. Not submitted to any government agency.`, { size: 10, gap: 20 });

  drawWrapped(
    'This cover page was added by H2B Navigator and is not part of the official ETA-9141 form. ' +
      'The text fields on the following pages were filled with information you entered, exactly as ' +
      'typed. Review every field carefully before relying on this document, and file it yourself ' +
      '(or through your attorney/agent) through the official FLAG system at flag.dol.gov — this ' +
      'platform never files anything for you.'
  );
  y -= 10;

  drawLine('You still need to check these boxes yourself (not filled automatically):', { bold: true, size: 11, gap: 18 });
  for (const item of CHECKBOX_REMINDERS) {
    drawWrapped(`• ${item.en}`, { size: 9 });
    y -= 2;
  }

  y -= 10;
  drawWrapped(
    'H2B Navigator is an independent educational tool, not a government agency or a law firm, and ' +
      'does not guarantee any approval. See h2b.emreacur.com/#/disclaimer for the full disclaimer.',
    { size: 8 }
  );
}
