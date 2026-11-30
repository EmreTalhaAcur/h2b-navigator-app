# Database

Schema: `supabase/migrations/0001_init.sql`. Seed data (public source
registry only, no personal data): `supabase/seed.sql`.

**This migration has been syntax- and constraint-validated against a real
PostgreSQL 16 instance (via a throwaway Docker container with stubbed
`auth.users`/`auth.uid()`) during this build, and confirmed to enable Row
Level Security on all 25 tables. It has not been applied to any live
Supabase project** — a human operator must run it there (see
`docs/deployment.md`).

## Tables

25 tables matching the master spec's section 30, plus one addition:

- `platform_admins` — a separate table (never a boolean flag on `profiles`)
  recording who has platform-admin rights. It has **no client-facing RLS
  policies at all** — only the Supabase service role or a
  `SECURITY DEFINER` function can read/write it. This is the mechanism that
  makes self-elevation to admin impossible from client code, per the
  spec's "users must not be able to assign themselves platform
  administrator permissions" requirement.

All other tables from the spec are present verbatim: `profiles`,
`workspaces`, `workspace_members`, `workspace_invitations`, `applications`,
`application_stages`, `tasks`, `task_dependencies`, `checklist_items`,
`document_requests`, `notes`, `comments`, `milestones`, `deadlines`,
`expenses`, `notifications`, `notification_preferences`,
`notification_deliveries`, `activity_logs`, `official_sources`,
`legal_content`, `legal_content_sources`, `cap_announcements`,
`processing_time_records`.

## Key design choices

- **Status enums are `check` constraints**, not free text, matching the
  workflow states and case outcomes in the spec (section 14).
- **`employment_end_date > employment_start_date`** is enforced at the
  database level on `applications`, not just in the UI.
- **Visibility-scoped tables** (`tasks`, `notes`, and `comments` via their
  parent task) use a `visibility` column (`shared` / `employer_only` /
  `worker_only`) checked against the querying user's role via
  `workspace_member_role()` inside the RLS policy itself — so an
  employer-only note is invisible to a worker even if they query the table
  directly through the API, not just hidden in the UI.
- **`is_workspace_member()` and `workspace_member_role()`** are
  `SECURITY DEFINER` SQL functions used throughout as the single source of
  truth for "can this user see/touch this row," so the authorization logic
  isn't duplicated across 20 policies with subtle differences.
- **No ORM.** Plain SQL migrations, per the spec's explicit instruction to
  avoid unstructured JSON for core relational data and to document
  migrations directly.
- **Indexes** are added on the columns actually queried for list/filter
  views: `tasks(workspace_id)`, `tasks(application_id)`, `tasks(due_date)`,
  `deadlines(application_id)`, `deadlines(due_date)`,
  `notifications(user_id, created_at desc)`,
  `activity_logs(workspace_id, created_at desc)`.
- **`updated_at` is maintained by a trigger**, not by application code, on
  every table that has the column.

## What a human operator still needs to do

1. Create the Supabase project.
2. Run `supabase db push` (or paste `0001_init.sql` into the SQL editor).
3. Run `supabase/seed.sql` (optional — it only inserts the public source
   registry).
4. Grant the first platform administrator by inserting directly into
   `platform_admins` via the Supabase dashboard or a trusted server-side
   script — **never** through client code or a migration that ships in
   version control with a real user id.
5. Write and run the database authorization tests referenced in
   `docs/acceptance-tests.md` (`supabase/tests/`) against the live project
   — this pass includes the RLS policy design and a manual verification
   that RLS is enabled everywhere, but does not include an automated
   pgTAP/Supabase test run against a live project, since no project
   exists yet to run it against.
