alter table public.editorial_entries
  add column if not exists publish_at timestamptz,
  add column if not exists title_en text,
  add column if not exists description_en text,
  add column if not exists body_en text;

drop policy if exists "Published editorial entries are public" on public.editorial_entries;
create policy "Published editorial entries are public"
  on public.editorial_entries for select
  to anon, authenticated
  using (
    (status = 'published' and (publish_at is null or publish_at <= now()))
    or (select public.is_admin_user())
  );

create table if not exists public.site_settings (
  id boolean primary key default true check (id),
  availability boolean not null default true,
  email text not null default '',
  whatsapp text not null default '',
  location text not null default 'Lomé, Togo',
  cv_path text not null default '',
  socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, availability, location)
values (true, true, 'Lomé, Togo')
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

create policy "Site settings are publicly readable"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  to authenticated
  using ((select public.is_admin_user()))
  with check ((select public.is_admin_user()));

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

create table if not exists public.projects (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind text not null check (kind in ('physical', 'web')),
  title_fr text not null check (char_length(title_fr) between 1 and 180),
  title_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  alt_fr text not null default '',
  alt_en text not null default '',
  status text not null default 'done' check (status in ('done', 'in_progress')),
  category text not null default '',
  image text not null default '',
  process text not null default '',
  material text not null default '',
  tech text[] not null default '{}',
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  details_fr jsonb not null default '{}'::jsonb check (jsonb_typeof(details_fr) = 'object'),
  details_en jsonb not null default '{}'::jsonb check (jsonb_typeof(details_en) = 'object'),
  links jsonb not null default '{}'::jsonb check (jsonb_typeof(links) = 'object'),
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_public_order_idx
  on public.projects (published, sort_order, id);

alter table public.projects enable row level security;

create policy "Published projects are public"
  on public.projects for select
  to anon, authenticated
  using (published or (select public.is_admin_user()));

create policy "Admins can create projects"
  on public.projects for insert
  to authenticated
  with check ((select public.is_admin_user()));

create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using ((select public.is_admin_user()))
  with check ((select public.is_admin_user()));

create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using ((select public.is_admin_user()));

grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  subject text not null check (char_length(btrim(subject)) between 1 and 120),
  message text not null check (char_length(btrim(message)) between 1 and 5000),
  privacy_consent boolean not null default false,
  consented_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'processed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_email_created_idx
  on public.contact_messages (lower(email), created_at desc);
create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

create or replace function public.limit_contact_message_rate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(lower(btrim(new.email)), 0)
  );

  select count(*)::integer into recent_count
  from public.contact_messages
  where lower(email) = lower(btrim(new.email))
    and created_at > now() - interval '15 minutes';

  if recent_count >= 3 then
    raise exception 'Too many contact messages. Please try again later.';
  end if;

  return new;
end;
$$;

create trigger limit_contact_message_rate
  before insert on public.contact_messages
  for each row execute function public.limit_contact_message_rate();

alter table public.contact_messages enable row level security;

create policy "Visitors can submit contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 120
    and char_length(email) between 3 and 254
    and position('@' in email) > 1
    and char_length(btrim(subject)) between 1 and 120
    and char_length(btrim(message)) between 1 and 5000
    and privacy_consent
  );

create policy "Admins can manage contact messages"
  on public.contact_messages for all
  to authenticated
  using ((select public.is_admin_user()))
  with check ((select public.is_admin_user()));

revoke all on public.contact_messages from anon, authenticated;
grant insert (name, email, subject, message, privacy_consent) on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_log_created_idx on public.activity_log (created_at desc);
alter table public.activity_log enable row level security;

create policy "Admins can read activity log"
  on public.activity_log for select
  to authenticated
  using ((select public.is_admin_user()));

grant select on public.activity_log to authenticated;

create or replace function public.log_site_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb;
  new_row jsonb;
  selected_row jsonb;
  action_name text;
  target_name text;
  target_key text;
begin
  old_row = case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  new_row = case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  selected_row = case when tg_op = 'DELETE' then old_row else new_row end;
  target_key = coalesce(selected_row ->> 'id', selected_row ->> 'slug', selected_row ->> 'name', 'settings');
  target_name = coalesce(selected_row ->> 'title_fr', selected_row ->> 'title', selected_row ->> 'subject', tg_table_name);

  if tg_op = 'DELETE' then
    action_name = 'deleted';
  elsif tg_op = 'INSERT' then
    if tg_table_name = 'contact_messages' then
      action_name = 'message_received';
    elsif selected_row ->> 'published' = 'true' or selected_row ->> 'status' = 'published' then
      action_name = 'published';
    else
      action_name = 'created';
    end if;
  elsif (
    (old_row ->> 'published' is distinct from new_row ->> 'published' and new_row ->> 'published' = 'true')
    or (old_row ->> 'status' is distinct from new_row ->> 'status' and new_row ->> 'status' = 'published')
  ) then
    action_name = 'published';
  else
    action_name = 'updated';
  end if;

  insert into public.activity_log (user_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    action_name,
    tg_table_name,
    target_key,
    jsonb_build_object('label', target_name)
  );

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger log_editorial_activity
  after insert or update or delete on public.editorial_entries
  for each row execute function public.log_site_activity();
create trigger log_project_activity
  after insert or update or delete on public.projects
  for each row execute function public.log_site_activity();
create trigger log_settings_activity
  after insert or update on public.site_settings
  for each row execute function public.log_site_activity();
create trigger log_contact_activity
  after insert on public.contact_messages
  for each row execute function public.log_site_activity();

create table if not exists public.media_meta (
  object_path text primary key,
  alt_text text not null default '' check (char_length(alt_text) <= 250),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.media_meta enable row level security;

create policy "Admins can manage media metadata"
  on public.media_meta for all
  to authenticated
  using ((select public.is_admin_user()))
  with check ((select public.is_admin_user()));

grant select, insert, update, delete on public.media_meta to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'editorial-media',
  'editorial-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', true, 10485760, array['application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Documents are publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'documents');

create policy "Admins can upload documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents' and (select public.is_admin_user()));

create policy "Admins can update documents"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'documents' and (select public.is_admin_user()))
  with check (bucket_id = 'documents' and (select public.is_admin_user()));

create policy "Admins can delete documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documents' and (select public.is_admin_user()));

create trigger set_project_updated_at
  before update on public.projects
  for each row execute function public.set_editorial_entry_updated_at();
create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_editorial_entry_updated_at();
create trigger set_contact_message_updated_at
  before update on public.contact_messages
  for each row execute function public.set_editorial_entry_updated_at();
create trigger set_media_meta_updated_at
  before update on public.media_meta
  for each row execute function public.set_editorial_entry_updated_at();
