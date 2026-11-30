# Private Pilot Workspace Initialization Instructions

This is for the human operator (the person running this deployment) to set
up the real Lake George, NY restaurant / Türkiye worker pilot case
described in the master specification. **Do not put any of this
information into a committed file, a public page, a demo account, or a
seed script.** It must only ever exist in the live Supabase database,
entered by hand through the authenticated app once the workspace-creation
UI is built out (see `docs/architecture.md` for what remains), or directly
via the Supabase dashboard as an interim measure.

## Steps (once the employer dashboard / workspace-creation flow exists)

1. Sign in as the employer (Diana) using a real email address via the
   magic-link flow.
2. Create a new workspace. Use a real or working name — it does not need
   to be the legal business name yet, since that is explicitly "not yet
   confirmed" per the spec.
3. Create the application record with:
   - Industry: Restaurant / Hospitality
   - Worksite city/state: Lake George, NY
   - Employment start/end dates: initially June 1 – October 31, 2027,
     clearly marked as unconfirmed planning assumptions (editable)
   - Proposed hourly wage: $20 (marked as not automatically sufficient —
     see the risk engine, which will flag this against any later-confirmed
     applicable wage requirement)
   - Expected weekly hours: 60 (marked as not confirmed/guaranteed, with
     the overtime-verification risk flag active)
   - Housing cost: $600/month
   - Worker count: 1 (editable)
   - Application status: "planning" — do **not** mark any government form
     submitted or approved at creation.
4. Record the historical case events from the spec (worker's 2026-09-29
   contact, employer's 2026-10-12 and 2026-11-26 statements, worker's
   2026-11-20 follow-up) as **notes**, dated accurately, not as completed
   tasks or milestones. Convert the relative dates in the original spec
   text to the absolute dates given there — they are already absolute in
   the spec (2026-09-29, 2026-10-12, 2026-11-20, 2026-11-26).
5. Mark Stage 0 (Review Previous Application) as the first task, with
   status "in progress" or "ready to start" — never pre-mark it complete,
   since the spec explicitly says the previous case's outcome is unknown
   and must not be assumed denied, withdrawn, expired, or reusable.
6. Invite the worker (Emre Talha Acur) by email using the invitation flow;
   do not create their account manually with a guessed password.
7. Record the worker's prior visa history (J-1 Work and Travel, 2023) as a
   profile fact, and ensure the risk engine's rule that this does *not*
   make the worker an H-2B returning worker is visible on the dashboard
   (see `src/services/risk.service.js`, `workerClassifiedAsReturningWorker`
   check).
8. Double-check before saving anything: no passport number, no date of
   birth, no document scan, and no FEIN value has been entered anywhere —
   the schema has no column for them, but also avoid putting them in free-
   text notes (the note UI should warn against this — see spec section 18).

## Verification

After setup, confirm:

- The public site (and its JS bundle / network tab) shows no trace of
  "Diana," "Emre Talha Acur," "Lake George," or the message history.
- Only the employer and invited worker accounts can see the workspace
  (test by attempting access from an unrelated account and confirming
  denial — see `docs/security-model.md`).
