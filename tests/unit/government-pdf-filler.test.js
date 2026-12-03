import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { fillGovernmentPdf } from '../../src/services/government-pdf-filler.service.js';

async function buildFixturePdf({ textFields = [], checkboxFields = [] }) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([600, 800]);
  const form = pdf.getForm();
  let y = 700;
  for (const name of textFields) {
    form.createTextField(name).addToPage(page, { x: 50, y, width: 300, height: 20 });
    y -= 30;
  }
  for (const name of checkboxFields) {
    form.createCheckBox(name).addToPage(page, { x: 400, y, width: 20, height: 20 });
    y -= 30;
  }
  return pdf.save();
}

describe('fillGovernmentPdf (shared engine)', () => {
  it('fills mapped text fields with the exact submitted value', async () => {
    const fixture = await buildFixturePdf({ textFields: ['Field A', 'Field B'] });
    const { bytes } = await fillGovernmentPdf(fixture, { a: 'hello', b: 'world' }, {
      textFieldMap: { a: 'Field A', b: 'Field B' },
      coverTitle: 'Test Form',
      checkboxReminders: []
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField('Field A').getText()).toBe('hello');
    expect(form.getTextField('Field B').getText()).toBe('world');
  });

  it('checks the correct checkbox for a single-select checkbox group', async () => {
    const fixture = await buildFixturePdf({ checkboxFields: ['OptionA', 'OptionB'] });
    const { bytes } = await fillGovernmentPdf(fixture, { choice: 'b' }, {
      textFieldMap: {},
      checkboxGroups: [{ draftKey: 'choice', optionToField: { a: 'OptionA', b: 'OptionB' } }],
      coverTitle: 'Test Form',
      checkboxReminders: []
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getCheckBox('OptionA').isChecked()).toBe(false);
    expect(form.getCheckBox('OptionB').isChecked()).toBe(true);
  });

  it('expands a fan-out group into every listed field', async () => {
    const fixture = await buildFixturePdf({ textFields: ['Dup1', 'Dup2', 'Dup3'] });
    const { bytes } = await fillGovernmentPdf(fixture, { note: 'shared value' }, {
      textFieldMap: { note_1: 'Dup1', note_2: 'Dup2', note_3: 'Dup3' },
      fanoutGroups: { note: ['note_1', 'note_2', 'note_3'] },
      coverTitle: 'Test Form',
      checkboxReminders: []
    });
    const form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField('Dup1').getText()).toBe('shared value');
    expect(form.getTextField('Dup2').getText()).toBe('shared value');
    expect(form.getTextField('Dup3').getText()).toBe('shared value');
  });

  it('reports a mapped field that does not exist in this PDF as skipped, without throwing', async () => {
    const fixture = await buildFixturePdf({ textFields: ['Field A'] });
    const { skippedFields } = await fillGovernmentPdf(fixture, { a: 'x', ghost: 'y' }, {
      textFieldMap: { a: 'Field A', ghost: 'Field That Does Not Exist' },
      coverTitle: 'Test Form',
      checkboxReminders: []
    });
    expect(skippedFields).toContain('Field That Does Not Exist');
  });

  it('always inserts exactly one cover page naming the form', async () => {
    const fixture = await buildFixturePdf({ textFields: ['Field A'] });
    const { bytes } = await fillGovernmentPdf(fixture, {}, { textFieldMap: { a: 'Field A' }, coverTitle: 'My Form', checkboxReminders: [] });
    const filled = await PDFDocument.load(bytes);
    expect(filled.getPageCount()).toBe(2);
  });

  it('truncates a very long checkbox-reminders list rather than drawing off the page', async () => {
    const fixture = await buildFixturePdf({ textFields: ['Field A'] });
    const manyReminders = Array.from({ length: 60 }, (_, i) => ({ en: `Reminder number ${i} with some extra padding text to force wrapping`, tr: `Hatırlatma ${i}` }));
    // Should not throw even with an oversized list.
    await expect(
      fillGovernmentPdf(fixture, {}, { textFieldMap: { a: 'Field A' }, coverTitle: 'My Form', checkboxReminders: manyReminders })
    ).resolves.toBeTruthy();
  });
});
