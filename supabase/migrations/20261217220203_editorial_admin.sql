create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin_user() from public;
grant execute on function public.is_admin_user() to anon, authenticated;

create policy "Admins can read their own access"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.editorial_entries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('actualites', 'articles')),
  slug text not null,
  title text not null check (char_length(title) between 1 and 180),
  description text not null check (char_length(description) between 1 and 360),
  date date not null default current_date,
  category text not null default '',
  tags text[] not null default '{}',
  cover text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (type, slug),
  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create index if not exists editorial_entries_publication_idx
  on public.editorial_entries (type, status, date desc);

create or replace function public.set_editorial_entry_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_editorial_entry_updated_at on public.editorial_entries;
create trigger set_editorial_entry_updated_at
  before update on public.editorial_entries
  for each row execute function public.set_editorial_entry_updated_at();

alter table public.editorial_entries enable row level security;

create policy "Published editorial entries are public"
  on public.editorial_entries for select
  to anon, authenticated
  using (status = 'published' or (select public.is_admin_user()));

create policy "Admins can create editorial entries"
  on public.editorial_entries for insert
  to authenticated
  with check ((select public.is_admin_user()));

create policy "Admins can update editorial entries"
  on public.editorial_entries for update
  to authenticated
  using ((select public.is_admin_user()))
  with check ((select public.is_admin_user()));

create policy "Admins can delete editorial entries"
  on public.editorial_entries for delete
  to authenticated
  using ((select public.is_admin_user()));

grant select on public.editorial_entries to anon, authenticated;
grant insert, update, delete on public.editorial_entries to authenticated;
grant select on public.admin_users to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'editorial-media',
  'editorial-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Editorial images are publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'editorial-media');

create policy "Admins can upload editorial images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'editorial-media' and (select public.is_admin_user()));

create policy "Admins can update editorial images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'editorial-media' and (select public.is_admin_user()))
  with check (bucket_id = 'editorial-media' and (select public.is_admin_user()));

create policy "Admins can delete editorial images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'editorial-media' and (select public.is_admin_user()));
