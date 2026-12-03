import { h } from '../../utils/dom.js';
import { getStoredLocale } from '../../i18n/index.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';

/**
 * Generic "fill the real government PDF" workspace page. Each concrete
 * form (ETA-9141, ETA-9142B, ...) provides its own field schema, draft
 * service, and API endpoint but shares this exact UI/behavior: render
 * fields from the schema, save/clear a LocalStorage draft, flag missing
 * required fields, and POST the draft to the API to download a filled PDF.
 */
export function renderGovernmentFormWorkspace(mountEl, config) {
  const { sections, draftService, apiPath, titleEn, titleTr, checkboxReminderCount, downloadFilename, introEn, introTr } = config;
  const locale = getStoredLocale();
  const isTr = locale === 'tr';
  const draft = { ...draftService.getDraft() };
  for (const section of sections) {
    for (const field of section.fields) {
      if (draft[field.key] === undefined && field.default !== undefined) draft[field.key] = field.default;
    }
  }

  const statusBox = h('div', { role: 'status', 'aria-live': 'polite' });
  const missingBox = h('div');
  const inputsByKey = {};

  const sectionsEl = sections.map((section) =>
    h('fieldset', { class: 'card', style: 'margin-bottom: 1.5rem;' }, [
      h('legend', { style: 'font-weight: 700; padding: 0 0.5rem;' }, isTr ? section.titleTr : section.title),
      h('div', { class: 'grid grid-2' }, section.fields.map((field) => {
        const id = `gfw-${field.key}`;
        let input;
        if (field.type === 'select') {
          input = h('select', { id, onInput: markDirty }, field.options.map(([value, label]) =>
            h('option', { value, selected: draft[field.key] === value }, label)
          ));
        } else if (field.type === 'textarea') {
          input = h('textarea', { id, rows: '4', onInput: markDirty }, draft[field.key] ?? '');
        } else {
          input = h('input', { id, type: 'text', value: draft[field.key] ?? '', onInput: markDirty });
        }
        inputsByKey[field.key] = input;
        return h('div', { class: 'field' }, [
          h('label', { for: id }, [isTr ? field.labelTr : field.label, field.required ? h('span', { style: 'color: var(--color-error);' }, ' *') : null]),
          input,
          field.hint ? h('span', { class: 'field-hint' }, field.hint) : null
        ]);
      }))
    ])
  );

  function markDirty() {
    statusBox.textContent = isTr ? 'Kaydedilmemiş değişiklikler var.' : 'You have unsaved changes.';
  }

  function readFormValues() {
    const values = {};
    for (const [key, input] of Object.entries(inputsByKey)) values[key] = input.value;
    return values;
  }

  function findMissingRequired(values) {
    const missing = [];
    for (const section of sections) {
      for (const field of section.fields) {
        if (field.required && !values[field.key]?.trim()) missing.push(isTr ? field.labelTr : field.label);
      }
    }
    return missing;
  }

  const saveBtn = h('button', {
    type: 'button',
    class: 'btn btn-secondary',
    onClick: () => {
      draftService.saveDraft(readFormValues());
      statusBox.textContent = isTr ? 'Taslak bu tarayıcıda kaydedildi.' : 'Draft saved in this browser.';
    }
  }, isTr ? 'Taslağı Kaydet' : 'Save Draft');

  const clearBtn = h('button', {
    type: 'button',
    class: 'btn btn-ghost',
    onClick: () => {
      if (window.confirm(isTr ? 'Taslak silinsin mi? Bu işlem geri alınamaz.' : 'Clear this draft? This cannot be undone.')) {
        draftService.clearDraft();
        window.location.reload();
      }
    }
  }, isTr ? 'Taslağı Temizle' : 'Clear Draft');

  const generateBtn = h('button', { type: 'submit', class: 'btn btn-primary' }, isTr ? 'Doldurulmuş PDF Oluştur' : 'Generate Filled PDF');

  const form = h('form', {
    onSubmit: async (e) => {
      e.preventDefault();
      const values = readFormValues();
      draftService.saveDraft(values);
      const missing = findMissingRequired(values);
      missingBox.innerHTML = '';
      if (missing.length > 0) {
        missingBox.append(
          h('div', { class: 'alert alert-warning' }, [
            h('p', { style: 'margin: 0 0 0.4rem 0' }, isTr ? 'Eksik zorunlu alanlar (form yine de oluşturulacak, ama eksik yerler boş kalacak):' : 'Missing required fields (the PDF will still be generated, but these will be blank):'),
            h('ul', { style: 'margin: 0' }, missing.map((m) => h('li', {}, m)))
          ])
        );
      }
      generateBtn.disabled = true;
      generateBtn.textContent = isTr ? 'Oluşturuluyor…' : 'Generating…';
      try {
        const res = await fetch(apiPath, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ draftData: values })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${res.status}`);
        }
        const pdfSource = res.headers.get('X-Pdf-Source');
        const cachedAt = res.headers.get('X-Pdf-Cached-At');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = downloadFilename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (pdfSource === 'cache') {
          const dateStr = cachedAt ? new Date(cachedAt).toLocaleDateString() : '?';
          statusBox.textContent = isTr
            ? `PDF oluşturuldu ve indirildi. (Canlı site şu an erişilemediği için ${dateStr} tarihinde önbelleğe alınmış resmi forma dayanıyor.)`
            : `PDF generated and downloaded. (Live site wasn't reachable, so this used an official copy cached on ${dateStr}.)`;
        } else {
          statusBox.textContent = isTr ? 'PDF oluşturuldu ve indirildi (canlı siteden).' : 'PDF generated and downloaded (fetched live).';
        }
      } catch (err) {
        statusBox.textContent = (isTr ? 'Hata: ' : 'Error: ') + err.message;
      } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = isTr ? 'Doldurulmuş PDF Oluştur' : 'Generate Filled PDF';
      }
    }
  }, [
    ...sectionsEl,
    h('div', { style: 'display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; margin-top: 1rem;' }, [generateBtn, saveBtn, clearBtn]),
    statusBox,
    missingBox
  ]);

  const body = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 900px;' }, [
    h('h1', {}, isTr ? titleTr : titleEn),
    h('div', { class: 'alert alert-info', style: 'margin-bottom: 1.5rem;' }, [h('p', { style: 'margin: 0' }, isTr ? introTr : introEn)]),
    h('p', { class: 'field-hint' }, isTr
      ? `Oluşturulan PDF, ${checkboxReminderCount} onay kutusu grubunu otomatik işaretlemez — bunları PDF üzerinde elle tamamlaman gerekir.`
      : `The generated PDF does not fill ${checkboxReminderCount} checkbox groups automatically — you'll need to complete those by hand on the PDF.`
    ),
    form
  ]);

  renderPublicLayout(mountEl, isTr ? titleTr : titleEn, body);
}
