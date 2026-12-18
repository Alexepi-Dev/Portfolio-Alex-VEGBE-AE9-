create table if not exists public.admin_login_lockout (
  id boolean primary key default true check (id),
  failed_attempts integer not null default 0 check (failed_attempts between 0 and 3),
  window_started_at timestamptz,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

insert into public.admin_login_lockout (id)
values (true)
on conflict (id) do nothing;

alter table public.admin_login_lockout enable row level security;
revoke all on public.admin_login_lockout from public, anon, authenticated;
grant select, update on public.admin_login_lockout to service_role;

create or replace function public.record_admin_login_failure()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  current_attempts integer;
  current_window timestamptz;
  current_lock timestamptz;
begin
  select failed_attempts, window_started_at, locked_until
    into current_attempts, current_window, current_lock
  from public.admin_login_lockout
  where id = true
  for update;

  if current_lock > v_now then
    return pg_catalog.jsonb_build_object(
      'locked', true,
      'retry_after_seconds', pg_catalog.ceil(extract(epoch from current_lock - v_now))::integer
    );
  end if;

  if current_window is null or v_now >= current_window + interval '3 minutes' then
    current_attempts := 1;
    current_window := v_now;
  else
    current_attempts := current_attempts + 1;
  end if;

  if current_attempts >= 3 then
    current_lock := v_now + interval '5 minutes';
    insert into public.activity_log (action, target_type, details)
    values (
      'login_lockout',
      'admin_auth',
      pg_catalog.jsonb_build_object(
        'label', 'Blocage temporaire des connexions administrateur',
        'failed_attempts', current_attempts,
        'locked_until', current_lock
      )
    );
  else
    current_lock := null;
  end if;

  update public.admin_login_lockout
  set failed_attempts = current_attempts,
      window_started_at = current_window,
      locked_until = current_lock,
  updated_at = v_now
  where id = true;

  return pg_catalog.jsonb_build_object(
    'locked', current_lock is not null,
    'retry_after_seconds', case
      when current_lock is null then 0
      else pg_catalog.ceil(extract(epoch from current_lock - v_now))::integer
    end
  );
end;
$$;

create or replace function public.clear_admin_login_lockout()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.admin_login_lockout
  set failed_attempts = 0,
      window_started_at = null,
      locked_until = null,
      updated_at = pg_catalog.clock_timestamp()
  where id = true;
$$;

revoke all on function public.record_admin_login_failure() from public, anon, authenticated;
revoke all on function public.clear_admin_login_lockout() from public, anon, authenticated;
grant execute on function public.record_admin_login_failure() to service_role;
grant execute on function public.clear_admin_login_lockout() to service_role;
