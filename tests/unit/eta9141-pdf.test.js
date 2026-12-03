import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { fillEta9141Pdf } from '../../src/services/eta9141-pdf.service.js';
import { TEXT_FIELD_MAP } from '../../src/data/eta9141-field-map.js';

/**
 * Builds a small synthetic PDF with a handful of real field names from
 * TEXT_FIELD_MAP (not the full 200-field government form — downloading and
 * committing that is unnecessary for testing the fill *logic*, which is
 * what matters here: correct value routing, fan-out expansion, and
 * graceful handling of fields that don't exist in a given PDF).
 */
async function buildFixturePdf(fieldNames) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([600, 800]);
  const form = pdf.getForm();
  let y = 700;
  for (const name of fieldNames) {
    const field = form.createTextField(name);
    field.addToPage(page, { x: 50, y, width: 300, height: 20 });
    y -= 30;
  }
  const checkboxA = form.createCheckBox('Agent');
  checkboxA.addToPage(page, { x: 400, y: 700, width: 20, height: 20 });
  const checkboxB = form.createCheckBox('Attorney');
  checkboxB.addToPage(page, { x: 400, y: 670, width: 20, height: 20 });
  return pdf.save();
}

describe('fillEta9141Pdf', () => {
  it('fills a plain text field with the exact value provided', async () => {
    const fixture = await buildFixturePdf([TEXT_FIELD_MAP.employerLegalName, TEXT_FIELD_MAP.jobTitle]);
    const { bytes, skippedFields } = await fillEta9141Pdf(fixture, {
      employerLegalName: 'Sunrise Diner LLC',
      jobTitle: 'Seasonal Line Cook'
    });

    const filled = await PDFDocument.load(bytes);
    // Page 0 is the cover page this service always inserts; the fixture's
    // one content page (with the actual fields) is now page 1.
    expect(filled.getPageCount()).toBe(2);
    const form = filled.getForm();
    expect(form.getTextField(TEXT_FIELD_MAP.employerLegalName).getText()).toBe('Sunrise Diner LLC');
    expect(form.getTextField(TEXT_FIELD_MAP.jobTitle).getText()).toBe('Seasonal Line Cook');
    expect(skippedFields).toEqual([]);
  });

  it('expands a fan-out field (special skills) into every duplicated PDF field', async () => {
    const { specialSkillLicense_1, specialSkillLicense_2, specialSkillLicense_3 } = TEXT_FIELD_MAP;
    const fixture = await buildFixturePdf([specialSkillLicense_1, specialSkillLicense_2, specialSkillLicense_3]);
    const { bytes } = await fillEta9141Pdf(fixture, { specialSkillLicense: 'Food handler certification' });

    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(specialSkillLicense_1).getText()).toBe('Food handler certification');
    expect(form.getTextField(specialSkillLicense_2).getText()).toBe('Food handler certification');
    expect(form.getTextField(specialSkillLicense_3).getText()).toBe('Food handler certification');
  });

  it('checks the Agent or Attorney checkbox based on representativeType', async () => {
    const fixture = await buildFixturePdf([]);
    const { bytes } = await fillEta9141Pdf(fixture, { representativeType: 'attorney' });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getCheckBox('Attorney').isChecked()).toBe(true);
    expect(form.getCheckBox('Agent').isChecked()).toBe(false);
  });

  it('never throws when a mapped field is absent from this particular PDF, and reports it as skipped', async () => {
    const fixture = await buildFixturePdf([TEXT_FIELD_MAP.employerLegalName]);
    const { skippedFields } = await fillEta9141Pdf(fixture, {
      employerLegalName: 'Sunrise Diner LLC',
      jobTitle: 'Seasonal Line Cook' // this field name does not exist in the fixture
    });
    expect(skippedFields).toContain(TEXT_FIELD_MAP.jobTitle);
  });

  it('leaves a field blank when no value is provided, rather than writing "undefined"', async () => {
    const fixture = await buildFixturePdf([TEXT_FIELD_MAP.employerLegalName]);
    const { bytes } = await fillEta9141Pdf(fixture, {});
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField(TEXT_FIELD_MAP.employerLegalName).getText()).toBeFalsy();
  });

  it('always prepends exactly one cover page explaining what was and was not filled', async () => {
    const fixture = await buildFixturePdf([TEXT_FIELD_MAP.employerLegalName]);
    const { bytes } = await fillEta9141Pdf(fixture, { employerLegalName: 'Sunrise Diner LLC' });
    const filled = await PDFDocument.load(bytes);
    expect(filled.getPageCount()).toBe(2);
  });
});
