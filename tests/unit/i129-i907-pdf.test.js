import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { fillI129Pdf } from '../../src/services/i129-pdf.service.js';
import { fillI907Pdf } from '../../src/services/i907-pdf.service.js';
import { TEXT_FIELD_MAP as I129_MAP, CLASSIFICATION_BASIS_CHECKBOXES, TEMPORARY_NEED_TYPE_CHECKBOXES } from '../../src/data/i129-field-map.js';
import { TEXT_FIELD_MAP as I907_MAP } from '../../src/data/i907-field-map.js';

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

describe('fillI129Pdf', () => {
  it('fills petitioner/job fields and the classification basis + temporary-need checkboxes', async () => {
    const fixture = await buildFixturePdf(
      [I129_MAP.companyName, I129_MAP.jobTitle, I129_MAP.classificationSymbol],
      [CLASSIFICATION_BASIS_CHECKBOXES.new_employment, TEMPORARY_NEED_TYPE_CHECKBOXES.seasonal]
    );
    const { bytes, skippedFields } = await fillI129Pdf(fixture, {
      companyName: 'Sunrise Diner LLC',
      jobTitle: 'Seasonal Line Cook',
      classificationSymbol: 'H-2B',
      classificationBasis: 'new_employment',
      temporaryNeedType: 'seasonal'
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(I129_MAP.companyName).getText()).toBe('Sunrise Diner LLC');
    expect(form.getCheckBox(CLASSIFICATION_BASIS_CHECKBOXES.new_employment).isChecked()).toBe(true);
    expect(form.getCheckBox(TEMPORARY_NEED_TYPE_CHECKBOXES.seasonal).isChecked()).toBe(true);
    expect(skippedFields).toEqual([]);
  });

  it('never includes a field for SSN, date of birth, passport number, A-Number, or receipt number', () => {
    // Word-boundary-anchored so "preparerBusinessName" (contains the
    // substring "ssn" inside "BusineSSName") doesn't false-positive.
    const forbiddenKey = /\bssn\b|dateofbirth|passportnumber|alien\s*number|receiptnumber/i;
    for (const key of Object.keys(I129_MAP)) {
      expect(key, `draft key "${key}" looks like a prohibited identifier`).not.toMatch(forbiddenKey);
    }
    for (const pdfFieldName of Object.values(I129_MAP)) {
      expect(pdfFieldName, `mapped PDF field "${pdfFieldName}" looks like a prohibited identifier`).not.toMatch(/_SSN\[|AlienRegistrationNumber|ReceiptNumberof|PassportorTravDoc|DateOfBirth/);
    }
  });
});

describe('fillI907Pdf', () => {
  it('fills petitioner and request fields', async () => {
    const fixture = await buildFixturePdf([I907_MAP.companyName, I907_MAP.formNumberBeingExpedited, I907_MAP.classificationRequested]);
    const { bytes, skippedFields } = await fillI907Pdf(fixture, {
      companyName: 'Sunrise Diner LLC',
      formNumberBeingExpedited: 'I-129',
      classificationRequested: 'H-2B'
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(I907_MAP.companyName).getText()).toBe('Sunrise Diner LLC');
    expect(skippedFields).toEqual([]);
  });

  it('never includes a field for the A-Number or the pending petition receipt number', () => {
    for (const pdfFieldName of Object.values(I907_MAP)) {
      expect(pdfFieldName).not.toMatch(/AlienRegistrationNumber|ReceiptNumberof/i);
    }
  });
});
