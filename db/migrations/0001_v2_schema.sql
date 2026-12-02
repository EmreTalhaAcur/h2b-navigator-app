-- H2B Navigator V2 — government monitoring & workflow backend schema.
--
-- Design note: the live deployment is explicitly single-user (see
-- AGENTS.md's "Pivot" section) with no authentication. This schema
-- therefore has NO employers/workers/multi-tenant tables and NO RLS —
-- there is exactly one `application` row, and the handful of write
-- endpoints that exist are protected by a shared secret header checked in
-- application code, not by per-row authorization. The government
-- monitoring tables (government_sources, source_snapshots,
-- government_updates, form_versions, processing_time_snapshots,
-- cap_updates) hold public information anyway — they describe the state
-- of official government pages, not anything personal.
--
-- Applied for real against the live Prisma Postgres database on
-- 2026-12-02 via scripts/migrate.js (see that file for the simple
-- migration-tracking mechanism).

create table if not exists schema_migrations (
  id text primary key,
  applied_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- application: singleton row holding the one H-2B case this deployment
-- tracks. Mirrors (and will eventually replace) the LocalStorage-only
-- personal-state.service.js fields, once the frontend is wired to the API.
-- ---------------------------------------------------------------------
create table if not exists application (
  id integer primary key default 1,
  season_label text,
  worksite_city text,
  worksite_state text,
  worker_nationality text,
  worker_count integer default 1 check (worker_count > 0),
  application_type text check (application_type in ('out_of_country', 'change_of_status', 'unknown')),
  previous_h2b_participation text check (previous_h2b_participation in ('none', 'yes', 'unknown')),
  application_method text check (application_method in ('employer_managed', 'attorney_managed', 'unknown')),
  employment_start_date date,
  employment_end_date date,
  target_arrival_date date,
  proposed_hourly_wage numeric(8,2),
  expected_weekly_hours numeric(5,2),
  housing_cost numeric(10,2),
  industry text,
  updated_at timestamptz not null default now(),
  constraint singleton check (id = 1)
);
insert into application (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- workflow_steps: one row per roadmap stage key (see src/data/roadmap.js),
-- using the V2 status enum. Prerequisite gating logic lives in
-- src/services/workflow-engine.service.js (pure JS, runs both client-side
-- and in the serverless functions under api/).
-- ---------------------------------------------------------------------
create table if not exists workflow_steps (
  stage_key text primary key,
  status text not null default 'NOT_STARTED' check (status in (
    'NOT_STARTED','READY','IN_PROGRESS','SUBMITTED','WAITING_FOR_GOVERNMENT',
    'ACTION_REQUIRED','APPROVED','DENIED','BLOCKED','COMPLETED','NOT_APPLICABLE'
  )),
  responsible text,
  started_at timestamptz,
  target_completion_date date,
  actual_completion_date timestamptz,
  case_tracking_number text,
  notes text,
  updated_at timestamptz not null default now()
);

create table if not exists workflow_step_history (
  id uuid primary key default gen_random_uuid(),
  stage_key text not null references workflow_steps(stage_key) on delete cascade,
  old_status text,
  new_status text not null,
  note text,
  changed_at timestamptz not null default now()
);
create index if not exists idx_workflow_step_history_stage on workflow_step_history (stage_key, changed_at desc);

-- ---------------------------------------------------------------------
-- eta9141_records: the detailed PWD preparation module (section 4 of the
-- V2 spec). Single active draft/submission per deployment, but kept as a
-- table (not a fixed-id singleton) so a future season can start a new one
-- without losing history.
-- ---------------------------------------------------------------------
create table if not exists eta9141_records (
  id uuid primary key default gen_random_uuid(),
  visa_classification text default 'H-2B',
  employer_legal_name text,
  dba text,
  poc_name text,
  poc_email text,
  poc_phone text,
  employer_address jsonb,
  fein text, -- business tax ID, not a personal identifier; required by the real ETA-9141 form
  naics_code text,
  attorney_agent_info jsonb,
  job_title text,
  job_duties text,
  min_education text,
  min_experience text,
  training_requirements text,
  special_skills text,
  suggested_soc_code text,
  supervision_info text,
  worksite_info jsonb,
  additional_worksites jsonb default '[]'::jsonb,
  wage_source_info jsonb,
  record_status text not null default 'draft' check (record_status in ('draft', 'ready_to_submit', 'submitted')),
  -- Post-submission tracking:
  flag_case_number text,
  submission_date date,
  current_case_status text,
  estimated_decision_range_start date,
  estimated_decision_range_end date,
  rfi_received boolean default false,
  rfi_response_deadline date,
  determination_date date,
  determined_hourly_wage numeric(8,2),
  pwd_validity_start date,
  pwd_validity_end date,
  pwd_document_id uuid, -- references documents(id), added below after that table exists
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- documents: METADATA ONLY. Actual file bytes live in Vercel Blob; this
-- row just records the blob URL/pathname so the UI can link to it. We
-- never store passport scans or other prohibited sensitive documents here
-- (see PRIVACY.md) — this is for things like the PWD determination PDF.
-- ---------------------------------------------------------------------
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  filename text not null,
  blob_url text not null,
  blob_pathname text,
  content_type text,
  size_bytes integer,
  related_stage_key text,
  uploaded_at timestamptz not null default now()
);

alter table eta9141_records
  add constraint fk_eta9141_pwd_document foreign key (pwd_document_id) references documents(id) on delete set null;

-- ---------------------------------------------------------------------
-- government_sources / source_snapshots / government_updates: the
-- monitoring engine (section 6 of the V2 spec).
-- ---------------------------------------------------------------------
create table if not exists government_sources (
  id text primary key, -- short slug, e.g. 'flag-h2b-program'
  agency text not null,
  title text not null,
  url text not null,
  category text not null check (category in ('dol_flag', 'omb_reginfo', 'uscis', 'federal_register', 'other')),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists source_snapshots (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references government_sources(id) on delete cascade,
  checked_at timestamptz not null default now(),
  fetch_success boolean not null,
  http_status integer,
  content_hash text,
  raw_excerpt text,
  parsed_data jsonb,
  parsing_status text not null default 'unparsed' check (parsing_status in ('parsed', 'partial', 'unparsed', 'failed')),
  error_message text
);
create index if not exists idx_source_snapshots_source_time on source_snapshots (source_id, checked_at desc);

create table if not exists government_updates (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references government_sources(id) on delete cascade,
  detected_at timestamptz not null default now(),
  change_summary text not null,
  previous_value jsonb,
  current_value jsonb,
  severity text not null default 'informational' check (severity in ('informational', 'low', 'medium', 'high', 'critical')),
  acknowledged boolean not null default false
);
create index if not exists idx_government_updates_source_time on government_updates (source_id, detected_at desc);

-- ---------------------------------------------------------------------
-- form_versions (section 8)
-- ---------------------------------------------------------------------
create table if not exists form_versions (
  form_number text primary key,
  official_name text,
  edition_date date,
  printed_expiration_date date,
  omb_control_number text,
  omb_approval_status text check (omb_approval_status in ('approved', 'pending_renewal', 'expired', 'unknown')),
  pending_renewal boolean default false,
  accepted_filing_versions jsonb default '[]'::jsonb,
  pdf_url text,
  instructions_url text,
  last_verified_at date,
  document_hash text,
  source_id text references government_sources(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- processing_time_snapshots (section 7)
-- ---------------------------------------------------------------------
create table if not exists processing_time_snapshots (
  id uuid primary key default gen_random_uuid(),
  agency text not null,
  process_type text not null check (process_type in ('pwd', 'labor_certification', 'i129_regular', 'i129_premium')),
  reporting_period text, -- e.g. '2026-10' for "receipt month"
  pending_count integer,
  raw_value text,
  published_date date,
  source_id text references government_sources(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_processing_time_snapshots_type on processing_time_snapshots (process_type, published_date desc);

-- ---------------------------------------------------------------------
-- cap_updates (section 9)
-- ---------------------------------------------------------------------
create table if not exists cap_updates (
  id uuid primary key default gen_random_uuid(),
  fiscal_year integer not null,
  allocation_period text not null check (allocation_period in ('first_half', 'second_half', 'supplemental')),
  status text not null check (status in (
    'officially_announced','cap_reached','filing_information_available',
    'verification_required','historical_information','no_current_verified_information'
  )),
  announcement_date date,
  source_id text references government_sources(id),
  created_at timestamptz not null default now(),
  unique (fiscal_year, allocation_period, status, announcement_date)
);

-- ---------------------------------------------------------------------
-- risk_alerts (section 10) — persisted history of what the deterministic
-- risk engine (src/services/risk.service.js) has flagged, so the daily
-- report can say "new today" vs. "still open since Nov 20".
-- ---------------------------------------------------------------------
create table if not exists risk_alerts (
  id uuid primary key default gen_random_uuid(),
  code text not null, -- stable rule identifier, matches risk.service.js trigger
  severity text not null check (severity in ('low', 'moderate', 'high', 'critical', 'unknown')),
  title text not null,
  explanation text not null,
  recommended_action text,
  related_stage_key text,
  status text not null default 'active' check (status in ('active', 'resolved')),
  first_detected_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique (code, status)
);

-- ---------------------------------------------------------------------
-- notifications (section 11)
-- ---------------------------------------------------------------------
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  notification_type text not null,
  title text not null,
  body text,
  dedupe_key text not null, -- prevents re-notifying for the exact same change
  related_entity jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  email_queued boolean not null default false,
  email_sent_at timestamptz,
  unique (dedupe_key)
);

-- ---------------------------------------------------------------------
-- daily_reports (section 12)
-- ---------------------------------------------------------------------
create table if not exists daily_reports (
  id uuid primary key default gen_random_uuid(),
  report_date date not null,
  locale text not null check (locale in ('en', 'tr')),
  summary jsonb not null,
  had_changes boolean not null default false,
  created_at timestamptz not null default now(),
  unique (report_date, locale)
);

-- ---------------------------------------------------------------------
-- expenses (section 13)
-- ---------------------------------------------------------------------
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  description text,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'USD',
  cost_type text not null check (cost_type in ('estimated', 'verified_official_fee', 'actual_paid', 'reimbursable', 'reimbursed', 'employer_paid_by_law')),
  payer text not null default 'employer' check (payer in ('employer', 'worker')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  official_source_id text references government_sources(id),
  expense_date date,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- audit_logs (section 15)
-- ---------------------------------------------------------------------
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text not null check (actor in ('owner', 'cron', 'system')),
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_time on audit_logs (created_at desc);
