import { query } from '../_lib/db.js';
import { evaluateRisks } from '../../src/services/risk.service.js';
import { roadmapStages } from '../../src/data/roadmap.js';

/**
 * Composes one bilingual (EN employer-facing / TR worker-facing) daily
 * report from: the DB mirror of the personal application/workflow state
 * (best-effort, may be stale if the dashboard hasn't been opened recently
 * — see api/sync.js), yesterday's vs. today's government_updates, and the
 * deterministic risk engine. No LLM involved — purely templated from
 * verified stored data, per AGENTS.md's "never fabricate" rule.
 */
export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  const expected = process.env.CRON_SECRET;
  const authHeader = req.headers.authorization || '';
  if (!expected || authHeader !== `Bearer ${expected}`) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);

  const { rows: appRows } = await query('select * from application where id = 1');
  const app = appRows[0] ?? {};

  const { rows: stepRows } = await query('select stage_key, status from workflow_steps');
  const statusesByKey = Object.fromEntries(stepRows.map((r) => [r.stage_key, r.status]));

  const { rows: updatesToday } = await query(
    `select source_id, change_summary, detected_at from government_updates where detected_at::date = $1::date order by detected_at desc`,
    [today]
  );

  const risks = evaluateRisks({
    employmentStartDate: app.employment_start_date,
    proposedHourlyWage: app.proposed_hourly_wage ? Number(app.proposed_hourly_wage) : null,
    weeklyHours: app.expected_weekly_hours ? Number(app.expected_weekly_hours) : null,
    state: app.worksite_state,
    industry: app.industry
  });

  const completedCount = Object.values(statusesByKey).filter((s) => s === 'COMPLETED' || s === 'APPROVED').length;
  const nextStage = roadmapStages
    .slice()
    .sort((a, b) => a.order - b.order)
    .find((s) => !['COMPLETED', 'APPROVED', 'NOT_APPLICABLE'].includes(statusesByKey[s.key]));

  const summaryEn = {
    reportDate: today,
    hadChanges: updatesToday.length > 0,
    governmentUpdatesToday: updatesToday.map((u) => ({ source: u.source_id, summary: u.change_summary })),
    applicationStatus: {
      employmentStartDate: app.employment_start_date,
      completedStages: completedCount,
      totalStages: roadmapStages.length,
      nextAction: nextStage ? { stageKey: nextStage.key, title: nextStage.title } : null
    },
    criticalRisks: risks.filter((r) => r.severity === 'high' || r.severity === 'critical'),
    allRisks: risks,
    note: updatesToday.length === 0 ? 'No government source changes detected today.' : undefined
  };

  const summaryTr = {
    raporTarihi: today,
    degisiklikVarMi: updatesToday.length > 0,
    bugunkuResmiGuncellemeler: updatesToday.map((u) => ({ kaynak: u.source_id, ozet: u.change_summary })),
    basvuruDurumu: {
      istihdamBaslangicTarihi: app.employment_start_date,
      tamamlananAsamalar: completedCount,
      toplamAsama: roadmapStages.length,
      sonrakiAdim: nextStage ? { asamaAnahtari: nextStage.key, baslik: nextStage.title } : null
    },
    kritikRiskler: risks.filter((r) => r.severity === 'high' || r.severity === 'critical'),
    tumRiskler: risks,
    not: updatesToday.length === 0 ? 'Bugün resmi kaynaklarda bir değişiklik tespit edilmedi.' : undefined
  };

  for (const [locale, summary] of [['en', summaryEn], ['tr', summaryTr]]) {
    await query(
      `insert into daily_reports (report_date, locale, summary, had_changes)
       values ($1, $2, $3, $4)
       on conflict (report_date, locale) do update set summary = excluded.summary, had_changes = excluded.had_changes`,
      [today, locale, JSON.stringify(summary), updatesToday.length > 0]
    );
  }

  await query("insert into audit_logs (actor, action, entity_type, metadata) values ('cron','daily_report_generated','daily_reports',$1)", [
    JSON.stringify({ reportDate: today, hadChanges: updatesToday.length > 0 })
  ]);

  res.status(200).json({ ok: true, reportDate: today, hadChanges: updatesToday.length > 0 });
}
