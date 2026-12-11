-- e-khushi: schedules for sending messages and daily reminders.
-- Run this AFTER schema.sql and AFTER deploying the "dispatch" Edge Function (see README).
-- Replace YOUR-PROJECT-REF and YOUR-DISPATCH-SECRET (the same secret you set with `supabase secrets set DISPATCH_SECRET=...`).

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Keep the secret in Supabase Vault, not in the job text.
select vault.create_secret('YOUR-DISPATCH-SECRET', 'dispatch_secret');

-- Send queued messages every 2 minutes.
select cron.schedule('ekh-dispatch', '*/2 * * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/dispatch',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-dispatch-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'dispatch_secret')),
    body := '{}'::jsonb)
  where exists (select 1 from public.outbox where status = 'queued');
$$);

-- Evening reminders at 7:30 PM India time (14:00 UTC): add today's work, reviews waiting, demo video pending.
select cron.schedule('ekh-evening', '0 14 * * *', $$ select public.enqueue_evening_reminders(); $$);

-- Payday reminder to the owner at 9:00 AM India time (03:30 UTC) on the 1st and 16th.
select cron.schedule('ekh-payday', '30 3 1,16 * *', $$ select public.enqueue_payday_reminder(); $$);

-- Tidy up: forget sent messages after 90 days.
select cron.schedule('ekh-cleanup', '0 21 * * *', $$ delete from public.outbox where status in ('sent','skipped') and created_at < now() - interval '90 days'; $$);
