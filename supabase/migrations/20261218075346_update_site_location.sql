alter table public.site_settings
  alter column location set default 'Kara, Togo';

update public.site_settings
set location = 'Kara, Togo'
where id = true
  and location = 'Lomé, Togo';
