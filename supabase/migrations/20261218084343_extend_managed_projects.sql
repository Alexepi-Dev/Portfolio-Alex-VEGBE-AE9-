alter table public.projects
  drop constraint if exists projects_id_check,
  add constraint projects_id_format_check
    check (id ~ '^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$'),
  add column if not exists width integer not null default 1200
    check (width between 1 and 10000),
  add column if not exists height integer not null default 675
    check (height between 1 and 10000),
  add column if not exists process_fr text not null default '',
  add column if not exists process_en text not null default '',
  add column if not exists material_fr text not null default '',
  add column if not exists material_en text not null default '';

update public.projects
set process_fr = process
where process_fr = '';

update public.projects
set material_fr = material
where material_fr = '';
