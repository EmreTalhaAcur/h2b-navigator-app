import { h } from '../../utils/dom.js';
import { renderPublicLayout } from '../../layouts/public-layout.js';
import { getStoredLocale } from '../../i18n/index.js';
import { api } from '../../services/api-client.js';

const SEVERITY_BADGE = { informational: 'badge-neutral', low: 'badge-info', medium: 'badge-warning', high: 'badge-error', critical: 'badge-error' };

export function renderDailyReportsPage(mountEl) {
  const locale = getStoredLocale();
  const container = h('div', { class: 'container', style: 'padding: 2.5rem 0 4rem; max-width: 820px;' }, [
    h('h1', {}, locale === 'tr' ? 'Günlük Raporlar' : 'Daily Reports'),
    h('p', { class: 'field-hint' }, locale === 'tr'
      ? 'Her gün otomatik olarak oluşturulan rapor: resmi kaynaklardaki değişiklikler ve mevcut riskler. Hiçbir LLM tahmini kullanılmaz — yalnızca saklanan doğrulanmış veriler özetlenir.'
      : 'Generated automatically once per day: government source changes and current risk flags. No LLM guessing — purely a summary of stored, verified data.'),
    h('div', { id: 'daily-reports-body' }, h('p', { class: 'field-hint' }, 'Loading…'))
  ]);
  renderPublicLayout(mountEl, locale === 'tr' ? 'Günlük Raporlar' : 'Daily Reports', container);
  loadAndRender(container.querySelector('#daily-reports-body'), locale);
}

async function loadAndRender(body, locale) {
  const result = await api.getDailyReports(locale);
  body.innerHTML = '';

  if (!result.ok || !Array.isArray(result.data) || result.data.length === 0) {
    body.append(h('div', { class: 'alert alert-warning' }, h('p', { style: 'margin: 0' },
      'No daily report is available yet. Reports are generated automatically once per day by a scheduled job — check back after it has run at least once.'
    )));
    return;
  }

  body.append(h('div', { class: 'card-stack' }, result.data.map((report) => renderReportCard(report))));
}

function renderReportCard(report) {
  const summary = report.summary ?? {};
  const risks = summary.allRisks ?? summary.tumRiskler ?? [];
  const updates = summary.governmentUpdatesToday ?? summary.bugunkuResmiGuncellemeler ?? [];
  const note = summary.note ?? summary.not;

  return h('div', { class: 'card' }, [
    h('div', { style: 'display:flex; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;' }, [
      h('h3', { style: 'margin: 0' }, new Date(report.report_date).toLocaleDateString()),
      h('span', { class: `badge ${report.had_changes ? 'badge-warning' : 'badge-neutral'}` }, report.had_changes ? 'Changes detected' : 'No changes')
    ]),
    note ? h('p', { class: 'field-hint' }, note) : null,
    updates.length > 0
      ? h('div', {}, [h('h4', {}, 'Government updates'), h('ul', { class: 'checklist' }, updates.map((u) => h('li', {}, `${u.source ?? u.kaynak}: ${u.summary ?? u.ozet}`)))])
      : null,
    risks.length > 0
      ? h('div', {}, [
          h('h4', {}, 'Risk flags'),
          h('ul', { class: 'checklist' }, risks.map((r) => h('li', {}, [h('span', { class: `badge ${SEVERITY_BADGE[r.severity] ?? 'badge-neutral'}` }, r.severity), ' ' + r.title])))
        ])
      : h('p', { class: 'field-hint' }, 'No risk flags.')
  ]);
}
