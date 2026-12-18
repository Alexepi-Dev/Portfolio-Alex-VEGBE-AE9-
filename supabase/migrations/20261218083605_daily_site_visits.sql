create table public.site_visits (
  visit_date date not null,
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (visit_date, visitor_hash)
);

create index site_visits_visit_date_idx
  on public.site_visits (visit_date desc);

alter table public.site_visits enable row level security;
revoke all on table public.site_visits from public, anon, authenticated;
grant insert (visit_date, visitor_hash) on public.site_visits to anon, authenticated;
grant select (visit_date, visitor_hash) on public.site_visits to authenticated;

create policy "Visitors can register a daily visit"
  on public.site_visits for insert
  to anon, authenticated
  with check (
    visit_date = (now() at time zone 'UTC')::date
    and visitor_hash ~ '^[0-9a-f]{64}$'
  );

create policy "Admins can read daily visits"
  on public.site_visits for select
  to authenticated
  using ((select public.is_admin_user()));

create view public.site_visit_daily_counts
  with (security_invoker = true)
as
  select visit_date, count(*)::integer as unique_visitors
  from public.site_visits
  group by visit_date;

revoke all on public.site_visit_daily_counts from public, anon, authenticated;
grant select on public.site_visit_daily_counts to authenticated;
