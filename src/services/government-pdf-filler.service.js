/**
 * Generic engine behind every "fill the real government PDF" feature in
 * this app (ETA-9141, ETA-9142B, ETA-9165, ...). Fills only the text
 * fields a form-specific field map says are unambiguous, optionally
 * checks a small set of confidently-identified checkboxes (e.g. a
 * single-select Attorney/Agent/None toggle), and always prepends a cover
 * page listing every checkbox/radio question that was NOT touched so the
 * user knows exactly what to finish by hand. See docs/eta9141-pdf-filling.md
 * for the reasoning — the short version is that a wrong checkbox on an
 * official government form is worse than a blank one, so this never
 * guesses at checkbox semantics it can't confirm from the field name
 * alone.
 */
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/**
 * @param {Uint8Array} pdfBytes
 * @param {object} draftData
 * @param {object} config
 * @param {Record<string,string>} config.textFieldMap draft key -> exact PDF field name
 * @param {Record<string,string[]>} [config.fanoutGroups] draft key -> list of textFieldMap keys it should also fill
 * @param {Array<{draftKey:string, optionToField:Record<string,string>}>} [config.checkboxGroups]
 *   confidently-mapped single-select checkbox groups, e.g. { draftKey: 'representativeType', optionToField: { agent: 'Agent', attorney: 'Attorney' } }
 * @param {string} config.coverTitle
 * @param {Array<{en:string, tr:string}>} config.checkboxReminders
 */
export async function fillGovernmentPdf(pdfBytes, draftData = {}, config) {
  const { textFieldMap, fanoutGroups = {}, checkboxGroups = [], coverTitle, checkboxReminders = [] } = config;
  const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const form = pdf.getForm();
  const skippedFields = [];
  const touchedFields = [];

  function setText(fieldName, value) {
    if (value === undefined || value === null || value === '') return;
    try {
      const field = form.getTextField(fieldName);
      field.setFontSize(10); // several of these forms default to auto-sizing, which can render long text absurdly large
      field.setText(String(value));
      touchedFields.push(field);
    } catch {
      skippedFields.push(fieldName);
    }
  }

  function setCheckbox(fieldName, checked) {
    try {
      const box = form.getCheckBox(fieldName);
      if (checked) box.check();
      else box.uncheck();
      touchedFields.push(box);
    } catch {
      skippedFields.push(fieldName);
    }
  }

  const fanoutSuffixKeys = new Set(Object.values(fanoutGroups).flat());

  for (const [draftKey, pdfFieldName] of Object.entries(textFieldMap)) {
    if (fanoutSuffixKeys.has(draftKey)) continue;
    setText(pdfFieldName, draftData[draftKey]);
  }

  for (const [baseKey, suffixKeys] of Object.entries(fanoutGroups)) {
    const value = draftData[baseKey];
    if (value === undefined || value === null || value === '') continue;
    for (const suffixKey of suffixKeys) {
      setText(textFieldMap[suffixKey], value);
    }
  }

  for (const group of checkboxGroups) {
    const chosen = draftData[group.draftKey];
    if (!chosen) continue;
    const fieldName = group.optionToField[chosen];
    if (fieldName) setCheckbox(fieldName, true);
  }

  await addCoverPage(pdf, coverTitle, checkboxReminders);

  // Only regenerate appearances for the fields we actually touched, then
  // save with updateFieldAppearances:false. Some government PDFs (e.g.
  // USCIS's XFA-hybrid I-129) have unrelated fields — ones we never set —
  // that pdf-lib's blanket updateFieldAppearances() cannot read (observed:
  // a "rich text field" it doesn't support) and would throw on. Updating
  // only what we touched avoids that without needing to know in advance
  // which untouched fields are landmines.
  if (touchedFields.length > 0) {
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    for (const field of touchedFields) {
      try {
        field.updateAppearances(font);
      } catch {
        // If even the field we touched can't get an appearance stream,
        // leave it as-is rather than failing the whole document — the
        // value is still set, most viewers will still show it via
        // NeedAppearances fallback.
      }
    }
  }

  const bytes = await pdf.save({ updateFieldAppearances: false });
  return { bytes, skippedFields };
}

async function addCoverPage(pdf, title, checkboxReminders) {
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

  drawLine(`DRAFT — Prepared by H2B Navigator (${title})`, { bold: true, size: 15, gap: 22 });
  drawLine(`Generated ${new Date().toISOString().slice(0, 10)}. Not submitted to any government agency.`, { size: 10, gap: 20 });

  drawWrapped(
    'This cover page was added by H2B Navigator and is not part of the official form. The text fields on ' +
      'the following pages were filled with information you entered, exactly as typed. Review every field ' +
      'carefully before relying on this document, and file it yourself (or through your attorney/agent) ' +
      'through the official government system — this platform never files anything for you.'
  );
  y -= 10;

  if (checkboxReminders.length > 0) {
    drawLine('You still need to check these boxes yourself (not filled automatically):', { bold: true, size: 11, gap: 18 });
    for (const item of checkboxReminders) {
      drawWrapped(`• ${item.en}`, { size: 9 });
      y -= 2;
      if (y < 60) break; // avoid drawing off the bottom of the cover page on very long lists
    }
  }

  y -= 10;
  drawWrapped(
    'H2B Navigator is an independent educational tool, not a government agency or a law firm, and ' +
      'does not guarantee any approval. See h2b.emreacur.com/#/disclaimer for the full disclaimer.',
    { size: 8 }
  );
}
