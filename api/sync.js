import { query, isAuthorizedWrite } from './_lib/db.js';
import { WORKFLOW_STATUS } from '../src/services/workflow-engine.service.js';

/**
 * Best-effort mirror of the browser's LocalStorage personal state into
 * Postgres, so server-side jobs (the daily report cron) can see it too.
 * LocalStorage stays authoritative for the live dashboard — this never
 * blocks or slows down the UI; the frontend calls it fire-and-forget and
 * ignores failures (see src/services/personal-state.service.js).
 *
 * Protected by a shared secret because this is the one endpoint that
 * mutates the single `application` row from the public internet. The
 * secret is also shipped in the public frontend bundle (VITE_WRITE_SECRET)
 * — this is obscurity, not real authorization. It exists only to deter
 * casual drive-by tampering with non-sensitive planning data, consistent
 * with this deployment's single-user, low-sensitivity threat model (see
 * AGENTS.md / PRIVACY.md). Do not store anything sensitive through it.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!isAuthorizedWrite(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const body = req.body ?? {};
  const { application, stages } = body;

  if (application && typeof application === 'object') {
    await query(
      `update application set
        employment_start_date = $1,
        employment_end_date = $2,
        target_arrival_date = $3,
        proposed_hourly_wage = $4,
        expected_weekly_hours = $5,
        housing_cost = $6,
        worksite_state = $7,
        industry = $8,
        updated_at = now()
       where id = 1`,
      [
        application.employmentStartDate || null,
        application.employmentEndDate || null,
        application.targetArrivalDate || null,
        application.proposedHourlyWage ?? null,
        application.expectedWeeklyHours ?? null,
        application.housingCost ?? null,
        application.worksiteState || null,
        application.industry || null
      ]
    );
  }

  if (stages && typeof stages === 'object') {
    for (const [stageKey, stageState] of Object.entries(stages)) {
      const status = mapLegacyStatus(stageState?.status);
      const { rows: existingRows } = await query('select status from workflow_steps where stage_key = $1', [stageKey]);
      const existingStatus = existingRows[0]?.status;

      await query(
        `insert into workflow_steps (stage_key, status, notes, actual_completion_date)
         values ($1, $2, $3, $4)
         on conflict (stage_key) do update set
           status = excluded.status,
           notes = excluded.notes,
           actual_completion_date = excluded.actual_completion_date,
           updated_at = now()`,
        [stageKey, status, stageState?.note ?? null, stageState?.completedAt ?? null]
      );

      if (existingStatus && existingStatus !== status) {
        await query(
          'insert into workflow_step_history (stage_key, old_status, new_status, note) values ($1,$2,$3,$4)',
          [stageKey, existingStatus, status, stageState?.note ?? null]
        );
      }
    }
  }

  await query("insert into audit_logs (actor, action, entity_type, metadata) values ('owner','sync',$1,$2)", [
    'application+workflow_steps',
    JSON.stringify({ stageCount: stages ? Object.keys(stages).length : 0 })
  ]);

  res.status(200).json({ ok: true });
}

// The frontend's LocalStorage status strings predate the V2 WORKFLOW_STATUS
// enum (see src/services/personal-state.service.js) — translate rather
// than require a breaking frontend migration just for the sync mirror.
function mapLegacyStatus(status) {
  const map = {
    not_started: WORKFLOW_STATUS.NOT_STARTED,
    completed: WORKFLOW_STATUS.COMPLETED,
    not_applicable: WORKFLOW_STATUS.NOT_APPLICABLE,
    cancelled: WORKFLOW_STATUS.NOT_APPLICABLE
  };
  return map[status] ?? status ?? WORKFLOW_STATUS.NOT_STARTED;
}
