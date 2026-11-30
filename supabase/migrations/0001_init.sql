-- H2B Navigator — initial schema
-- This migration has NOT been applied to any live Supabase project by this
-- build. Review it, then apply with `supabase db push` or the SQL editor.
--
-- Design notes:
--  * Every table that can hold workspace-scoped or private data has RLS
--    enabled with a default-deny posture — access is granted only through
--    explicit policies based on workspace membership.
--  * We never store passport numbers, SSNs, full dates of birth, document
--    scans, DS-160 answers, or full USCIS receipt numbers (see PRIVACY.md).
--  * "Approved" is never a single global status — application_stages and
--    milestones always name the stage/agency the status refers to.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'tr')),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "profiles: read own" on profiles
  for select using (id = auth.uid());

create policy "profiles: update own" on profiles
  for update using (id = auth.uid());

create policy "profiles: insert own" on profiles
  for insert with check (id = auth.uid());

-- Users may view the display_name of other members of a workspace they
-- share. Implemented as a separate, narrower policy once workspace_members
-- exists below (see policy "profiles: read co-members" at the end of file).

-- ---------------------------------------------------------------------
-- workspaces
-- ---------------------------------------------------------------------
create table workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  name text not null,
  description text,
  status text not null default 'planning' check (status in ('planning', 'active', 'paused', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

alter table workspaces enable row level security;

create table workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'employer', 'worker', 'admin')),
  membership_status text not null default 'active' check (membership_status in ('active', 'removed')),
  joined_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

alter table workspace_members enable row level security;

-- Helper: is the current user an active member of a workspace?
create or replace function is_workspace_member(ws_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from workspace_members
    where workspace_id = ws_id
      and user_id = auth.uid()
      and membership_status = 'active'
  );
$$;

create or replace function workspace_member_role(ws_id uuid)
returns text
language sql
security definer
stable
as $$
  select role from workspace_members
  where workspace_id = ws_id and user_id = auth.uid() and membership_status = 'active'
  limit 1;
$$;

create policy "workspaces: members can read" on workspaces
  for select using (is_workspace_member(id));

create policy "workspaces: owner can update" on workspaces
  for update using (owner_id = auth.uid());

create policy "workspaces: authenticated users can create" on workspaces
  for insert with check (owner_id = auth.uid());

create policy "workspace_members: members can read roster" on workspace_members
  for select using (is_workspace_member(workspace_id));

create policy "workspace_members: owner manages membership" on workspace_members
  for all using (
    exists (select 1 from workspaces w where w.id = workspace_id and w.owner_id = auth.uid())
  )
  with check (
    -- Prevent self-elevation: a non-owner can never insert/update their own
    -- membership row, and role changes must come through the owner path.
    exists (select 1 from workspaces w where w.id = workspace_id and w.owner_id = auth.uid())
  );

-- Now that workspace_members exists, allow reading co-members' profile basics.
create policy "profiles: read co-members" on profiles
  for select using (
    exists (
      select 1 from workspace_members mine
      join workspace_members theirs on theirs.workspace_id = mine.workspace_id
      where mine.user_id = auth.uid()
        and mine.membership_status = 'active'
        and theirs.user_id = profiles.id
        and theirs.membership_status = 'active'
    )
  );

-- ---------------------------------------------------------------------
-- workspace_invitations
-- ---------------------------------------------------------------------
create table workspace_invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  invited_email text not null,
  assigned_role text not null check (assigned_role in ('employer', 'worker')),
  token_hash text not null unique, -- store only a hash of the invitation token, never the raw token
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

alter table workspace_invitations enable row level security;

create policy "workspace_invitations: owner/employer can manage" on workspace_invitations
  for all using (
    exists (
      select 1 from workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
    )
  );

-- Invitation acceptance (matching token hash + non-expired + matching email)
-- is performed through a SECURITY DEFINER Edge Function, not direct table
-- access, so the invited user never needs standing SELECT/UPDATE rights on
-- this table before they are a member. See supabase/functions/accept-invite.

-- ---------------------------------------------------------------------
-- applications
-- ---------------------------------------------------------------------
create table applications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  employer_display_name text,
  industry text,
  worksite_city text,
  worksite_state text,
  job_title text,
  employment_start_date date,
  employment_end_date date,
  target_arrival_date date,
  worker_count integer default 1 check (worker_count > 0),
  proposed_hourly_wage numeric(8,2),
  expected_weekly_hours numeric(5,2),
  housing_cost numeric(10,2),
  temporary_need_type text check (temporary_need_type in ('seasonal', 'peakload', 'intermittent', 'one_time_occurrence')),
  application_status text not null default 'planning' check (
    application_status in ('planning', 'active', 'paused', 'approved_at_stage', 'denied_at_stage', 'withdrawn', 'archived')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (employment_end_date is null or employment_start_date is null or employment_end_date > employment_start_date)
);

alter table applications enable row level security;

create policy "applications: members can read" on applications
  for select using (is_workspace_member(workspace_id));

create policy "applications: employer/owner can write" on applications
  for all using (workspace_member_role(workspace_id) in ('owner', 'employer'))
  with check (workspace_member_role(workspace_id) in ('owner', 'employer'));

-- ---------------------------------------------------------------------
-- application_stages
-- ---------------------------------------------------------------------
create table application_stages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  stage_key text not null,
  status text not null default 'not_started' check (
    status in ('not_started','ready_to_start','in_progress','submitted','waiting_for_government',
               'waiting_for_employer','waiting_for_worker','additional_info_required','blocked',
               'completed','not_applicable','cancelled')
  ),
  assigned_role text check (assigned_role in ('employer', 'worker', 'shared', 'government')),
  started_at timestamptz,
  completed_at timestamptz,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  unique (application_id, stage_key)
);

alter table application_stages enable row level security;

create policy "application_stages: members can read" on application_stages
  for select using (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  );

create policy "application_stages: members can write" on application_stages
  for all using (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  )
  with check (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  );

-- ---------------------------------------------------------------------
-- tasks, task_dependencies, checklist_items
-- ---------------------------------------------------------------------
create table tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  stage_id uuid references application_stages(id) on delete set null,
  title text not null,
  description text,
  assigned_to uuid references auth.users(id),
  assigned_role text check (assigned_role in ('employer', 'worker', 'shared')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'not_started' check (
    status in ('not_started','ready_to_start','in_progress','submitted','waiting_for_government',
               'waiting_for_employer','waiting_for_worker','additional_info_required','blocked',
               'completed','not_applicable','cancelled')
  ),
  visibility text not null default 'shared' check (visibility in ('shared', 'employer_only', 'worker_only')),
  due_date date,
  completed_at timestamptz,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table tasks enable row level security;

create index idx_tasks_workspace on tasks (workspace_id);
create index idx_tasks_application on tasks (application_id);
create index idx_tasks_due_date on tasks (due_date);

create policy "tasks: readable by workspace members respecting visibility" on tasks
  for select using (
    is_workspace_member(workspace_id)
    and (
      visibility = 'shared'
      or (visibility = 'employer_only' and workspace_member_role(workspace_id) in ('owner', 'employer', 'admin'))
      or (visibility = 'worker_only' and workspace_member_role(workspace_id) in ('owner', 'worker', 'admin'))
    )
  );

create policy "tasks: members can write" on tasks
  for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));

create table task_dependencies (
  task_id uuid not null references tasks(id) on delete cascade,
  prerequisite_task_id uuid not null references tasks(id) on delete cascade,
  primary key (task_id, prerequisite_task_id),
  check (task_id <> prerequisite_task_id)
);

alter table task_dependencies enable row level security;

create policy "task_dependencies: members can read/write" on task_dependencies
  for all using (
    exists (select 1 from tasks t where t.id = task_id and is_workspace_member(t.workspace_id))
  )
  with check (
    exists (select 1 from tasks t where t.id = task_id and is_workspace_member(t.workspace_id))
  );

create table checklist_items (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  item_key text not null,
  label text not null,
  is_completed boolean not null default false,
  completed_by uuid references auth.users(id),
  completed_at timestamptz,
  unique (task_id, item_key)
);

alter table checklist_items enable row level security;

create policy "checklist_items: follow parent task visibility" on checklist_items
  for all using (
    exists (
      select 1 from tasks t where t.id = task_id
        and is_workspace_member(t.workspace_id)
        and (
          t.visibility = 'shared'
          or (t.visibility = 'employer_only' and workspace_member_role(t.workspace_id) in ('owner','employer','admin'))
          or (t.visibility = 'worker_only' and workspace_member_role(t.workspace_id) in ('owner','worker','admin'))
        )
    )
  )
  with check (
    exists (select 1 from tasks t where t.id = task_id and is_workspace_member(t.workspace_id))
  );

-- ---------------------------------------------------------------------
-- document_requests
-- ---------------------------------------------------------------------
create table document_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  category text not null,
  description text,
  requested_by uuid references auth.users(id),
  assigned_to uuid references auth.users(id),
  status text not null default 'not_requested' check (
    status in ('not_requested','requested','preparing','shared_securely_outside_platform','employer_confirmed_receipt','not_applicable')
  ),
  due_date date,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table document_requests enable row level security;

create policy "document_requests: members can read/write" on document_requests
  for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------
-- notes, comments
-- ---------------------------------------------------------------------
create table notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  visibility text not null default 'shared' check (visibility in ('shared', 'employer_only', 'worker_only')),
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table notes enable row level security;

create policy "notes: readable respecting visibility" on notes
  for select using (
    is_workspace_member(workspace_id)
    and (
      visibility = 'shared'
      or (visibility = 'employer_only' and workspace_member_role(workspace_id) in ('owner', 'employer', 'admin'))
      or (visibility = 'worker_only' and workspace_member_role(workspace_id) in ('owner', 'worker', 'admin'))
    )
  );

create policy "notes: author or owner can write" on notes
  for insert with check (is_workspace_member(workspace_id) and author_id = auth.uid());

create policy "notes: author can update own" on notes
  for update using (author_id = auth.uid());

create policy "notes: author or owner can delete" on notes
  for delete using (
    author_id = auth.uid()
    or exists (select 1 from workspaces w where w.id = workspace_id and w.owner_id = auth.uid())
  );

create table comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table comments enable row level security;

create policy "comments: follow parent task visibility for read" on comments
  for select using (
    exists (
      select 1 from tasks t where t.id = task_id
        and is_workspace_member(t.workspace_id)
        and (
          t.visibility = 'shared'
          or (t.visibility = 'employer_only' and workspace_member_role(t.workspace_id) in ('owner','employer','admin'))
          or (t.visibility = 'worker_only' and workspace_member_role(t.workspace_id) in ('owner','worker','admin'))
        )
    )
  );

create policy "comments: members can insert own" on comments
  for insert with check (
    author_id = auth.uid()
    and exists (select 1 from tasks t where t.id = task_id and is_workspace_member(t.workspace_id))
  );

create policy "comments: author can update/delete own" on comments
  for update using (author_id = auth.uid());

create policy "comments: author can delete own" on comments
  for delete using (author_id = auth.uid());

-- ---------------------------------------------------------------------
-- milestones, deadlines
-- ---------------------------------------------------------------------
create table milestones (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  stage_id uuid references application_stages(id) on delete set null,
  event_type text not null,
  event_date date not null,
  status text,
  source_type text not null check (source_type in ('regulatory_deadline','agency_processing_target','historical_observation','planning_estimate','user_entered','actual_recorded_event')),
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table milestones enable row level security;

create policy "milestones: members can read/write" on milestones
  for all using (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  )
  with check (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  );

create table deadlines (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  stage_id uuid references application_stages(id) on delete set null,
  deadline_type text not null check (deadline_type in ('regulatory_deadline','agency_processing_target','planning_estimate','user_entered')),
  title text not null,
  due_date date not null,
  responsible_role text check (responsible_role in ('employer', 'worker', 'shared', 'government')),
  source_id text,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed', 'overdue', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table deadlines enable row level security;

create index idx_deadlines_application on deadlines (application_id);
create index idx_deadlines_due_date on deadlines (due_date);

create policy "deadlines: members can read/write" on deadlines
  for all using (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  )
  with check (
    exists (select 1 from applications a where a.id = application_id and is_workspace_member(a.workspace_id))
  );

-- ---------------------------------------------------------------------
-- expenses
-- ---------------------------------------------------------------------
create table expenses (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  payer_role text not null check (payer_role in ('employer', 'worker')),
  category text not null,
  description text,
  amount numeric(10,2) not null check (amount >= 0),
  currency text not null default 'USD',
  cost_type text not null check (cost_type in ('estimated', 'verified_official_fee', 'actual_paid', 'reimbursable', 'reimbursed', 'employer_paid_by_law')),
  reimbursement_status text check (reimbursement_status in ('not_applicable', 'pending', 'reimbursed')),
  expense_date date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table expenses enable row level security;

create policy "expenses: members can read/write" on expenses
  for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------
-- notifications, notification_preferences, notification_deliveries
-- ---------------------------------------------------------------------
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace_id uuid references workspaces(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table notifications enable row level security;

create index idx_notifications_user on notifications (user_id, created_at desc);

create policy "notifications: read own only" on notifications
  for select using (user_id = auth.uid());

create policy "notifications: user can mark own read" on notifications
  for update using (user_id = auth.uid());

-- Inserts are performed by SECURITY DEFINER server-side functions/triggers,
-- not directly by clients, so no client-facing insert policy is defined.

create table notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_enabled boolean not null default false,
  in_app_enabled boolean not null default true,
  reminder_offsets integer[] not null default '{30,14,7,3,1,0}',
  timezone text not null default 'UTC'
);

alter table notification_preferences enable row level security;

create policy "notification_preferences: manage own" on notification_preferences
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references notifications(id) on delete cascade,
  channel text not null check (channel in ('email', 'in_app')),
  delivery_status text not null default 'pending' check (delivery_status in ('pending', 'sent', 'failed', 'skipped')),
  attempt_count integer not null default 0,
  provider_reference text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table notification_deliveries enable row level security;

create policy "notification_deliveries: read own via parent notification" on notification_deliveries
  for select using (
    exists (select 1 from notifications n where n.id = notification_id and n.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------
-- activity_logs
-- ---------------------------------------------------------------------
create table activity_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id),
  action_type text not null,
  entity_type text not null,
  entity_id uuid,
  safe_metadata jsonb not null default '{}'::jsonb, -- never store sensitive identifiers here
  created_at timestamptz not null default now()
);

alter table activity_logs enable row level security;

create index idx_activity_logs_workspace on activity_logs (workspace_id, created_at desc);

create policy "activity_logs: members can read" on activity_logs
  for select using (is_workspace_member(workspace_id));

-- Inserts come from SECURITY DEFINER triggers/functions on writes to other
-- tables, not directly from clients.

-- ---------------------------------------------------------------------
-- Platform admin helper
--
-- IMPORTANT: platform_admins is deliberately a separate table, never a flag
-- on `profiles`, and only ever modified by a service-role operation (e.g.
-- directly in the Supabase dashboard or via a trusted server-side script) —
-- never from client code. This is what prevents self-elevation to admin.
-- Defined here, before any policy references is_platform_admin(), because
-- PostgreSQL resolves functions referenced in a policy expression at the
-- time the policy is created.
-- ---------------------------------------------------------------------
create table platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

alter table platform_admins enable row level security;

-- No client-facing policies at all: only the service role (which bypasses
-- RLS) or a SECURITY DEFINER function may read/write this table.

create or replace function is_platform_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (select 1 from platform_admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- Public content tables: official_sources, legal_content,
-- legal_content_sources, cap_announcements, processing_time_records
-- These are readable by everyone (published content) but only writable by
-- platform admins. Draft content is only visible to admins.
-- ---------------------------------------------------------------------
create table official_sources (
  id text primary key,
  agency text not null,
  title text not null,
  url text not null,
  relevant_section text,
  publication_date date,
  effective_date date,
  last_verified_at date,
  verification_status text not null default 'unverified' check (
    verification_status in ('verified', 'review_required', 'stale', 'historical', 'superseded', 'unverified')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table official_sources enable row level security;

create policy "official_sources: public read" on official_sources
  for select using (true);

create policy "official_sources: admin write" on official_sources
  for all using (is_platform_admin()) with check (is_platform_admin());

create table legal_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null,
  locale text not null check (locale in ('en', 'tr')),
  title text not null,
  body text not null,
  version integer not null default 1,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published', 'archived')),
  verified_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (content_key, locale, version)
);

alter table legal_content enable row level security;

create policy "legal_content: public read published" on legal_content
  for select using (publication_status = 'published' or is_platform_admin());

create policy "legal_content: admin write" on legal_content
  for all using (is_platform_admin()) with check (is_platform_admin());

create table legal_content_sources (
  content_id uuid not null references legal_content(id) on delete cascade,
  source_id text not null references official_sources(id) on delete cascade,
  primary key (content_id, source_id)
);

alter table legal_content_sources enable row level security;

create policy "legal_content_sources: public read" on legal_content_sources
  for select using (true);

create policy "legal_content_sources: admin write" on legal_content_sources
  for all using (is_platform_admin()) with check (is_platform_admin());

create table cap_announcements (
  id uuid primary key default gen_random_uuid(),
  fiscal_year integer not null,
  allocation_period text not null check (allocation_period in ('first_half', 'second_half', 'supplemental')),
  announcement_type text not null,
  official_status text not null check (official_status in ('officially_announced','cap_reached','filing_information_available','verification_required','historical_information','no_current_verified_information')),
  announcement_date date,
  source_id text references official_sources(id),
  verified_at date,
  created_at timestamptz not null default now()
);

alter table cap_announcements enable row level security;

create policy "cap_announcements: public read" on cap_announcements
  for select using (true);

create policy "cap_announcements: admin write" on cap_announcements
  for all using (is_platform_admin()) with check (is_platform_admin());

create table processing_time_records (
  id uuid primary key default gen_random_uuid(),
  agency text not null,
  process_type text not null,
  value_type text not null check (value_type in ('regulatory_commitment', 'published_estimate', 'historical_observation')),
  published_value text not null,
  published_date date,
  source_id text references official_sources(id),
  verified_at date
);

alter table processing_time_records enable row level security;

create policy "processing_time_records: public read" on processing_time_records
  for select using (true);

create policy "processing_time_records: admin write" on processing_time_records
  for all using (is_platform_admin()) with check (is_platform_admin());

-- ---------------------------------------------------------------------
-- updated_at maintenance trigger (generic)
-- ---------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'profiles','workspaces','applications','application_stages','tasks',
    'document_requests','notes','comments','deadlines','official_sources',
    'legal_content'
  ])
  loop
    execute format('create trigger trg_%I_updated_at before update on %I for each row execute function set_updated_at();', t, t);
  end loop;
end $$;
