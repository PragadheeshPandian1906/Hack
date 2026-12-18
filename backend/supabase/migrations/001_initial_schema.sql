create extension if not exists "pgcrypto";

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'application_status'
  ) then
    create type application_status as enum ('Draft','Submitted','Under Review','Documents Required','Approved','Rejected');
  end if;
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'verification_status'
  ) then
    create type verification_status as enum ('Pending','Verified','Rejected');
  end if;
end
$$;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists student_details (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references profiles(id) on delete cascade,
  date_of_birth date,
  address text,
  state text,
  district text,
  pincode text,
  institution text,
  university text,
  degree text,
  department text,
  current_year integer,
  semester integer,
  cgpa numeric(4,2),
  percentage numeric(5,2),
  annual_family_income numeric,
  parent_occupation text,
  achievements text,
  sports_achievements text,
  extra_activities text,
  gender text check (gender in ('Female','Male','Transgender','Prefer not to say','Other')),
  updated_at timestamptz not null default now()
);

create table if not exists scholarships (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text not null,
  description text not null,
  category text,
  award_amount numeric,
  minimum_cgpa numeric,
  maximum_family_income numeric,
  eligibility_criteria jsonb not null default '{}'::jsonb,
  required_documents jsonb not null default '[]'::jsonb,
  opening_date date,
  deadline date,
  application_url text,
  terms text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists student_documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  document_type text not null,
  file_name text not null,
  storage_path text not null,
  verification_status verification_status not null default 'Pending',
  uploaded_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  scholarship_id uuid not null references scholarships(id) on delete cascade,
  status application_status not null default 'Draft',
  submitted_at timestamptz,
  admin_comments text,
  rejection_reason text,
  submitted_snapshot jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(student_id, scholarship_id)
);

create table if not exists application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  document_id uuid not null references student_documents(id) on delete cascade,
  unique(application_id, document_id)
);

create table if not exists saved_scholarships (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  scholarship_id uuid not null references scholarships(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(student_id, scholarship_id)
);

create table if not exists chatbot_messages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_scholarships_active_deadline on scholarships(is_active, deadline);
create index if not exists idx_applications_student on applications(student_id);
create index if not exists idx_applications_status on applications(status);
create index if not exists idx_documents_student on student_documents(student_id);

alter table profiles enable row level security;
alter table student_details enable row level security;
alter table scholarships enable row level security;
alter table student_documents enable row level security;
alter table applications enable row level security;
alter table application_documents enable row level security;
alter table saved_scholarships enable row level security;
alter table chatbot_messages enable row level security;
alter table notifications enable row level security;

create or replace function is_admin() returns boolean language sql security definer stable as $$
  select exists(select 1 from profiles where id=auth.uid() and role='admin');
$$;

drop policy if exists "profiles own read" on profiles;
drop policy if exists "profiles own insert" on profiles;
drop policy if exists "profiles own update" on profiles;
drop policy if exists "student details own" on student_details;
drop policy if exists "scholarships public read" on scholarships;
drop policy if exists "scholarships admin write" on scholarships;
drop policy if exists "documents own" on student_documents;
drop policy if exists "applications own" on applications;
drop policy if exists "application documents own" on application_documents;
drop policy if exists "saved own" on saved_scholarships;
drop policy if exists "chat own" on chatbot_messages;
drop policy if exists "notifications own" on notifications;
drop policy if exists "students private documents" on storage.objects;

create policy "profiles own read" on profiles for select using (id=auth.uid() or is_admin());
create policy "profiles own insert" on profiles for insert with check (id=auth.uid() and role='student');
create policy "profiles own update" on profiles for update using (id=auth.uid()) with check (id=auth.uid() and role=(select role from profiles where id=auth.uid()));
create policy "student details own" on student_details for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid() or is_admin());
create policy "scholarships public read" on scholarships for select using (is_active=true or is_admin());
create policy "scholarships admin write" on scholarships for all using (is_admin()) with check (is_admin());
create policy "documents own" on student_documents for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid() or is_admin());
create policy "applications own" on applications for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid() or is_admin());
create policy "application documents own" on application_documents for all using (
  exists(select 1 from applications a where a.id=application_id and (a.student_id=auth.uid() or is_admin()))
) with check (
  exists(select 1 from applications a where a.id=application_id and (a.student_id=auth.uid() or is_admin()))
);
create policy "saved own" on saved_scholarships for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid());
create policy "chat own" on chatbot_messages for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid());
create policy "notifications own" on notifications for all using (student_id=auth.uid() or is_admin()) with check (student_id=auth.uid());

insert into storage.buckets (id,name,public) values ('student-documents','student-documents',false) on conflict (id) do nothing;
create policy "students private documents" on storage.objects for all
  using (bucket_id='student-documents' and (storage.foldername(name))[1]=auth.uid()::text)
  with check (bucket_id='student-documents' and (storage.foldername(name))[1]=auth.uid()::text);
