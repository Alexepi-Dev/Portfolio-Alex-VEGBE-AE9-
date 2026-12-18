alter table public.site_settings
  add column if not exists phone text not null default '';

update public.site_settings
set email = case when btrim(email) = '' then 'alexvegbe@gmail.com' else email end,
    phone = case when btrim(phone) = '' then '+228 92597664' else phone end
where id = true;

update public.projects
set tech = array['react', 'javascript']
where id in ('lettres', 'pret')
  and cardinality(tech) = 0;
