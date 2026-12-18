create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  session_id text not null check (char_length(session_id) between 32 and 80),
  page text not null check (char_length(page) between 1 and 512 and left(page, 1) = '/'),
  referrer text not null default '' check (char_length(referrer) <= 253),
  source text not null check (source in ('linkedin', 'whatsapp', 'google', 'direct', 'autre')),
  device text not null check (device in ('mobile', 'desktop', 'tablet')),
  browser text not null default 'unknown' check (char_length(browser) <= 40),
  country text not null default '' check (char_length(country) <= 100),
  city text not null default '' check (char_length(city) <= 100),
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400),
  duration_finalized boolean not null default false
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null check (char_length(session_id) between 32 and 80),
  name text not null check (name in (
    'cv_download',
    'contact_click',
    'whatsapp_click',
    'email_click',
    'project_click',
    'form_submit'
  )),
  label text not null default '' check (char_length(label) <= 180)
);

create index if not exists visits_created_at_idx on public.visits (created_at desc);
create index if not exists visits_last_seen_at_idx on public.visits (last_seen_at desc);
create index if not exists visits_page_created_at_idx on public.visits (page, created_at desc);
create index if not exists visits_source_created_at_idx on public.visits (source, created_at desc);
create index if not exists visits_session_created_at_idx on public.visits (session_id, created_at desc);
create index if not exists events_created_at_idx on public.events (created_at desc);
create index if not exists events_name_created_at_idx on public.events (name, created_at desc);

alter table public.visits enable row level security;
alter table public.events enable row level security;

revoke all on public.visits, public.events from public, anon, authenticated;
grant insert (id, session_id, page, referrer, source, device, browser, country, city, duration_seconds)
  on public.visits to anon, authenticated;
grant insert (id, session_id, name, label) on public.events to anon, authenticated;
grant select on public.visits, public.events to authenticated;

drop policy if exists "Visitors can insert visits" on public.visits;
create policy "Visitors can insert visits"
  on public.visits for insert
  to anon, authenticated
  with check (not duration_finalized);

drop policy if exists "Admins can read visits" on public.visits;
create policy "Admins can read visits"
  on public.visits for select
  to authenticated
  using ((select public.is_admin_user()));

drop policy if exists "Visitors can insert analytics events" on public.events;
create policy "Visitors can insert analytics events"
  on public.events for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read analytics events" on public.events;
create policy "Admins can read analytics events"
  on public.events for select
  to authenticated
  using ((select public.is_admin_user()));

create or replace function public.finish_visit(
  p_visit_id uuid,
  p_session_id text,
  p_duration_seconds integer,
  p_is_final boolean default false,
  p_country text default '',
  p_city text default ''
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_duration_seconds is null or p_duration_seconds < 0 or p_duration_seconds > 86400 then
    raise exception 'Invalid visit duration.';
  end if;

  if char_length(coalesce(p_country, '')) > 100 or char_length(coalesce(p_city, '')) > 100 then
    raise exception 'Invalid visit location.';
  end if;

  update public.visits
  set duration_seconds = greatest(duration_seconds, p_duration_seconds),
      duration_finalized = duration_finalized or coalesce(p_is_final, false),
      last_seen_at = case when not duration_finalized then now() else last_seen_at end,
      country = case when country = '' then coalesce(p_country, '') else country end,
      city = case when city = '' then coalesce(p_city, '') else city end
  where id = p_visit_id
    and session_id = p_session_id;
end;
$$;

revoke all on function public.finish_visit(uuid, text, integer, boolean, text, text) from public;
grant execute on function public.finish_visit(uuid, text, integer, boolean, text, text) to anon, authenticated;

create or replace view public.analytics_daily
with (security_invoker = true)
as
with sessions as (
  select
    (created_at at time zone 'UTC')::date as visit_date,
    session_id,
    count(*)::bigint as page_views,
    sum(duration_seconds)::bigint as duration_seconds
  from public.visits
  group by (created_at at time zone 'UTC')::date, session_id
)
select
  visit_date,
  count(*)::bigint as unique_visitors,
  sum(page_views)::bigint as page_views,
  coalesce(round(avg(duration_seconds)::numeric, 1), 0) as average_duration_seconds,
  coalesce(round(100.0 * count(*) filter (where page_views = 1) / nullif(count(*), 0), 1), 0) as bounce_rate
from sessions
group by visit_date;

create or replace view public.analytics_sources
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as visit_date,
  source,
  count(*)::bigint as page_views,
  count(distinct session_id)::bigint as unique_visitors
from public.visits
group by (created_at at time zone 'UTC')::date, source;

create or replace view public.analytics_devices
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as visit_date,
  device,
  count(*)::bigint as page_views,
  count(distinct session_id)::bigint as unique_visitors
from public.visits
group by (created_at at time zone 'UTC')::date, device;

create or replace view public.analytics_locations
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as visit_date,
  coalesce(nullif(country, ''), 'Inconnu') as country,
  coalesce(nullif(city, ''), 'Inconnue') as city,
  count(*)::bigint as page_views,
  count(distinct session_id)::bigint as unique_visitors
from public.visits
group by
  (created_at at time zone 'UTC')::date,
  coalesce(nullif(country, ''), 'Inconnu'),
  coalesce(nullif(city, ''), 'Inconnue');

create or replace view public.analytics_browsers
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as visit_date,
  browser,
  count(*)::bigint as page_views,
  count(distinct session_id)::bigint as unique_visitors
from public.visits
group by (created_at at time zone 'UTC')::date, browser;

create or replace view public.analytics_top_pages
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as visit_date,
  page,
  count(*)::bigint as page_views,
  count(distinct session_id)::bigint as unique_visitors
from public.visits
group by (created_at at time zone 'UTC')::date, page;

create or replace view public.analytics_event_totals
with (security_invoker = true)
as
select
  (created_at at time zone 'UTC')::date as event_date,
  name,
  count(*)::bigint as total
from public.events
group by (created_at at time zone 'UTC')::date, name;

create or replace view public.analytics_live_visitors
with (security_invoker = true)
as
select count(distinct session_id)::bigint as active_visitors
from public.visits
where last_seen_at >= now() - interval '5 minutes';

grant select on
  public.analytics_daily,
  public.analytics_sources,
  public.analytics_devices,
  public.analytics_locations,
  public.analytics_browsers,
  public.analytics_top_pages,
  public.analytics_event_totals,
  public.analytics_live_visitors
to authenticated;

create or replace function public.analytics_period_summary(p_start date, p_end date)
returns table (
  unique_visitors bigint,
  page_views bigint,
  average_duration_seconds numeric,
  bounce_rate numeric
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not coalesce(public.is_admin_user(), false) then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;

  if p_start is null or p_end is null or p_end < p_start then
    raise exception 'Invalid analytics date range.';
  end if;

  return query
  with sessions as (
    select
      session_id,
      count(*)::bigint as page_views,
      sum(duration_seconds)::bigint as duration_seconds
    from public.visits
    where created_at >= (p_start::timestamp at time zone 'UTC')
      and created_at < ((p_end + 1)::timestamp at time zone 'UTC')
    group by session_id
  )
  select
    count(*)::bigint,
    coalesce(sum(sessions.page_views), 0)::bigint,
    coalesce(round(avg(sessions.duration_seconds)::numeric, 1), 0),
    coalesce(round(100.0 * count(*) filter (where sessions.page_views = 1) / nullif(count(*), 0), 1), 0)
  from sessions;
end;
$$;

revoke all on function public.analytics_period_summary(date, date) from public, anon;
grant execute on function public.analytics_period_summary(date, date) to authenticated;

do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1
      from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'visits'
    )
  then
    execute 'alter publication supabase_realtime add table public.visits';
  end if;
end;
$$;

notify pgrst, 'reload schema';
