alter table scholarships
  add column if not exists gender_eligibility text not null default 'All genders',
  add column if not exists official_source_url text,
  add column if not exists official_application_url text,
  add column if not exists last_verified_date date,
  add column if not exists seed_record boolean not null default false,
  add column if not exists scholarship_type text,
  add column if not exists status text not null default 'Date not verified',
  add column if not exists eligible_courses jsonb not null default '[]'::jsonb,
  add column if not exists eligible_academic_years jsonb not null default '[]'::jsonb,
  add column if not exists eligible_states jsonb not null default '[]'::jsonb,
  add column if not exists eligible_institutions jsonb not null default '[]'::jsonb,
  add column if not exists community_criteria jsonb not null default '{}'::jsonb,
  add column if not exists disability_eligibility text not null default 'Not specified';

alter table scholarships
  drop constraint if exists scholarships_gender_eligibility_check,
  add constraint scholarships_gender_eligibility_check
  check (gender_eligibility in ('All genders','Women only','Men only','Transgender-specific','Other officially defined eligibility'));

alter table scholarships
  drop constraint if exists scholarships_status_check,
  add constraint scholarships_status_check
  check (status in ('Currently open','Upcoming','Closed','Date not verified'));

create table if not exists application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  old_status application_status,
  new_status application_status not null,
  changed_by uuid references profiles(id),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists document_verification_results (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references student_documents(id) on delete cascade,
  reviewer_id uuid references profiles(id),
  result verification_status not null,
  reason text,
  created_at timestamptz not null default now()
);

create unique index if not exists scholarships_unique_name_idx
  on scholarships (lower(btrim(name)));

alter table application_status_history enable row level security;
alter table document_verification_results enable row level security;

drop policy if exists "application history own or admin" on application_status_history;
drop policy if exists "application history admin insert" on application_status_history;
drop policy if exists "document verification own or admin" on document_verification_results;
drop policy if exists "document verification admin write" on document_verification_results;

create policy "application history own or admin" on application_status_history for select
  using (
    is_admin()
    or exists (
      select 1 from applications a
      where a.id = application_id
      and a.student_id = auth.uid()
    )
  );

create policy "application history admin insert" on application_status_history for insert
  with check (is_admin());

create policy "document verification own or admin" on document_verification_results for select
  using (
    is_admin()
    or exists (
      select 1 from student_documents d
      where d.id = document_id
      and d.student_id = auth.uid()
    )
  );

create policy "document verification admin write" on document_verification_results for all
  using (is_admin())
  with check (is_admin());
