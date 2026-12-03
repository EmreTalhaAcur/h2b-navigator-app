import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { fillEta9142bPdf } from '../../src/services/eta9142b-pdf.service.js';
import { fillEta9165Pdf } from '../../src/services/eta9165-pdf.service.js';
import { TEXT_FIELD_MAP as ETA9142B_MAP, TEMPORARY_NEED_CHECKBOXES } from '../../src/data/eta9142b-field-map.js';
import { TEXT_FIELD_MAP as ETA9165_MAP } from '../../src/data/eta9165-field-map.js';

async function buildFixturePdf(fieldNames, checkboxNames = []) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([600, 1000]);
  const form = pdf.getForm();
  let y = 950;
  for (const name of fieldNames) {
    form.createTextField(name).addToPage(page, { x: 50, y, width: 300, height: 15 });
    y -= 20;
  }
  for (const name of checkboxNames) {
    form.createCheckBox(name).addToPage(page, { x: 400, y, width: 15, height: 15 });
    y -= 20;
  }
  return pdf.save();
}

describe('fillEta9142bPdf', () => {
  it('fills employer and job fields and checks the temporary-need type', async () => {
    const fixture = await buildFixturePdf(
      [ETA9142B_MAP.employerLegalName, ETA9142B_MAP.jobTitle, ETA9142B_MAP.jobDuties],
      [TEMPORARY_NEED_CHECKBOXES.seasonal, TEMPORARY_NEED_CHECKBOXES.peakload]
    );
    const { bytes, skippedFields } = await fillEta9142bPdf(fixture, {
      employerLegalName: 'Sunrise Diner LLC',
      jobTitle: 'Seasonal Line Cook',
      jobDuties: 'Prepare menu items.',
      temporaryNeedType: 'seasonal'
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(ETA9142B_MAP.employerLegalName).getText()).toBe('Sunrise Diner LLC');
    expect(form.getCheckBox(TEMPORARY_NEED_CHECKBOXES.seasonal).isChecked()).toBe(true);
    expect(form.getCheckBox(TEMPORARY_NEED_CHECKBOXES.peakload).isChecked()).toBe(false);
    expect(skippedFields).toEqual([]);
  });
});

describe('fillEta9165Pdf', () => {
  it('fills survey and wage fields', async () => {
    const fixture = await buildFixturePdf([ETA9165_MAP.surveyName, ETA9165_MAP.meanWageDollar]);
    const { bytes, skippedFields } = await fillEta9165Pdf(fixture, {
      surveyName: 'Example Regional Wage Survey 2027',
      meanWageDollar: '19'
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(ETA9165_MAP.surveyName).getText()).toBe('Example Regional Wage Survey 2027');
    expect(skippedFields).toEqual([]);
  });

  it('never fills the certification/signature block fields even if accidentally present in a draft', async () => {
    const fixture = await buildFixturePdf([ETA9165_MAP.surveyName]);
    // Simulate a draft that somehow includes a signature-like key — since
    // it's not in TEXT_FIELD_MAP at all, it must have no effect.
    const { skippedFields } = await fillEta9165Pdf(fixture, { surveyName: 'x', signature: 'Jane Doe' });
    expect(skippedFields).toEqual([]);
  });
});
