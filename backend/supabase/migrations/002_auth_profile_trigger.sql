alter table student_details
  add column if not exists gender text
  check (gender in ('Female','Male','Transgender','Prefer not to say','Other'));

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_name text;
begin
  requested_name := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1));

  insert into public.profiles (id, full_name, email, role)
  values (new.id, requested_name, coalesce(new.email, ''), 'student')
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        updated_at = now();

  insert into public.student_details (student_id)
  values (new.id)
  on conflict (student_id) do nothing;

  return new;
exception
  when others then
    raise warning 'Could not initialize profile for auth user %: %', new.id, sqlerrm;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- Backfill existing auth users when this trigger is introduced after user creation.
insert into public.profiles (id, full_name, email, role)
select
  au.id,
  coalesce(
    nullif(trim(au.raw_user_meta_data->>'full_name'), ''),
    split_part(coalesce(au.email, ''), '@', 1)
  ),
  coalesce(au.email, ''),
  'student'
from auth.users au
on conflict (id) do update
set
  full_name = case
    when btrim(public.profiles.full_name) = '' then excluded.full_name
    else public.profiles.full_name
  end,
  email = excluded.email,
  updated_at = now();

insert into public.student_details (student_id)
select au.id
from auth.users au
on conflict (student_id) do nothing;
