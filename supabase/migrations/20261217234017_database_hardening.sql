create index if not exists activity_log_user_id_idx
  on public.activity_log (user_id);

create index if not exists media_meta_updated_by_idx
  on public.media_meta (updated_by);

revoke execute on function public.limit_contact_message_rate() from public, anon, authenticated;
revoke execute on function public.log_site_activity() from public, anon, authenticated;
