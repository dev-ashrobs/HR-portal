-- e-khushi HR portal: database schema for Supabase
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- BEFORE RUNNING: replace OWNER_EMAIL_HERE (near the bottom) with the Google email the owner signs in with.

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  currency text not null default '₹' check (length(currency) between 1 and 4),
  owner_email text not null,
  site_url text not null default 'https://www.e-khushi.com'
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  phone text not null default '' check (length(phone) <= 20),
  email text not null default '',
  area text not null default '' check (length(area) <= 60),
  role text not null default 'staff' check (role in ('owner','manager','staff')),
  status text not null default 'applied' check (status in ('applied','shortlisted','active','declined')),
  manager_id uuid references public.profiles(id) on delete set null,
  rate numeric(10,2) not null default 0 check (rate >= 0),
  capacity numeric(5,1) not null default 0 check (capacity between 0 and 80),
  active boolean not null default true,
  lang text not null default 'en' check (lang in ('en','hi')),
  msg_opt_in boolean not null default true,
  phone_verified boolean not null default false,
  demo_path text not null default '' check (length(demo_path) <= 300),
  demo_link text not null default '' check (demo_link = '' or (demo_link ~* '^https://' and length(demo_link) <= 500)),
  demo_seconds int check (demo_seconds is null or demo_seconds between 0 and 7200),
  demo_at timestamptz,
  created_at timestamptz not null default now()
);

-- Payment details are kept apart so only the person and the owner can read them.
create table if not exists public.payment_details (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  upi text not null default '' check (length(upi) <= 60),
  bank_name text not null default '' check (length(bank_name) <= 80),
  bank_acc text not null default '' check (bank_acc ~ '^[0-9]{0,18}$'),
  bank_ifsc text not null default '' check (bank_ifsc ~ '^([A-Z]{4}0[A-Z0-9]{6})?$'),
  updated_at timestamptz not null default now()
);

-- Invites: the owner or a manager adds someone by Google email before they sign in.
create table if not exists public.invites (
  email text primary key check (email = lower(email) and position('@' in email) > 1),
  name text not null default '',
  phone text not null default '',
  role text not null default 'staff' check (role in ('manager','staff')),
  manager_id uuid references public.profiles(id) on delete set null,
  rate numeric(10,2) not null default 0 check (rate >= 0),
  capacity numeric(5,1) not null default 0 check (capacity between 0 and 80),
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.work_logs (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  hours numeric(4,2) not null check (hours > 0 and hours <= 16),
  project text not null check (length(project) between 1 and 80),
  items int not null default 0 check (items >= 0),
  link text not null check (link ~* '^https://' and length(link) <= 500),
  note text not null default '' check (length(note) <= 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  approved_hours numeric(4,2) check (approved_hours is null or (approved_hours >= 0 and approved_hours <= 16)),
  rate numeric(10,2),
  review_note text not null default '' check (length(review_note) <= 300),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  paid boolean not null default false,
  paid_at timestamptz
);
-- Outbox: every WhatsApp/SMS message waits here until the dispatch function sends it.
create table if not exists public.outbox (
  id bigint generated always as identity primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  phone text not null,
  kind text not null,
  lang text not null default 'en',
  vars jsonb not null default '{}',
  body text not null,
  dedupe text unique,
  status text not null default 'queued' check (status in ('queued','sent','failed','skipped')),
  attempts int not null default 0,
  error text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists outbox_queue_idx on public.outbox(status, created_at);
create index if not exists work_logs_staff_idx on public.work_logs(staff_id, date);
create index if not exists profiles_manager_idx on public.profiles(manager_id);

-- ---------- Helper functions (bypass RLS safely, read only the caller's own row) ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and status = 'active' and active
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(my_role() = 'owner', false) $$;
create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(my_role() = 'manager', false) $$;
create or replace function public.my_manager_id() returns uuid
language sql stable security definer set search_path = public as $$ select manager_id from profiles where id = auth.uid() $$;
create or replace function public.manages(staff uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_manager() and exists (select 1 from profiles where id = staff and manager_id = auth.uid())
$$;
create or replace function public.staff_rate(staff uuid) returns numeric
language sql stable security definer set search_path = public as $$ select rate from profiles where id = staff $$;

-- Phone numbers are stored as +<country><number>. A 10-digit number is taken as Indian (+91).
create or replace function public.norm_phone(p text) returns text language sql immutable as $$
  select case
    when p is null or regexp_replace(p, '[^0-9+]', '', 'g') = '' then ''
    when regexp_replace(p, '[^0-9]', '', 'g') ~ '^[6-9][0-9]{9}$' then '+91' || regexp_replace(p, '[^0-9]', '', 'g')
    when regexp_replace(p, '[^0-9]', '', 'g') ~ '^0[6-9][0-9]{9}$' then '+91' || substr(regexp_replace(p, '[^0-9]', '', 'g'), 2)
    when regexp_replace(p, '[^0-9+]', '', 'g') ~ '^\+[1-9][0-9]{7,14}$' then regexp_replace(p, '[^0-9+]', '', 'g')
    else regexp_replace(p, '[^0-9+]', '', 'g') end
$$;

-- ---------- Sign-up: decide role and status, never trust the client ----------
create or replace function public.profiles_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv invites; mail text;
begin
  if new.id is distinct from auth.uid() then raise exception 'You can only create your own profile'; end if;
  select lower(email) into mail from auth.users where id = auth.uid();
  new.email := coalesce(mail, '');
  new.created_at := now(); new.active := true; new.phone := norm_phone(new.phone); new.phone_verified := false;
  new.demo_path := ''; new.demo_link := ''; new.demo_seconds := null; new.demo_at := null;
  select * into inv from invites where email = new.email;
  if new.email <> '' and new.email = (select lower(owner_email) from settings where id = 1) then
    new.role := 'owner'; new.status := 'active'; new.manager_id := null; new.rate := 0; new.capacity := 0;
  elsif found then
    new.role := inv.role; new.status := 'active'; new.manager_id := inv.manager_id;
    new.rate := inv.rate; new.capacity := inv.capacity;
    if new.name = '' then new.name := inv.name; end if;
    if new.phone = '' then new.phone := norm_phone(inv.phone); end if;
    delete from invites where email = new.email;
  else
    if new.role not in ('staff','manager') then new.role := 'staff'; end if;
    new.status := 'applied'; new.manager_id := null; new.rate := 0; new.capacity := 0;
  end if;
  return new;
end $$;
drop trigger if exists profiles_before_insert on public.profiles;
create trigger profiles_before_insert before insert on public.profiles for each row execute function public.profiles_before_insert();

-- Who may change which profile fields
create or replace function public.profiles_before_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null and current_user not in ('authenticated','anon') then return new; end if;  -- admin / SQL editor
  if current_setting('ekh.sync_phone', true) = 'on' then return new; end if;   -- set only by sync_phone_verified()
  new.phone := norm_phone(new.phone);
  if new.phone <> old.phone then new.phone_verified := false; end if;
  if is_owner() then
    if old.id = auth.uid() and (new.role <> 'owner' or new.status <> 'active' or not new.active) then
      raise exception 'The owner cannot remove their own owner access';
    end if;
    new.phone_verified := case when new.phone = old.phone then old.phone_verified else false end;
    return new;
  end if;
  new.id := old.id; new.email := old.email; new.created_at := old.created_at;
  new.phone_verified := case when new.phone = old.phone then old.phone_verified else false end;
  if old.id = auth.uid() then
    -- people may edit their own contact details, language, message consent, and (while applying) their demo video
    new.role := old.role; new.status := old.status; new.manager_id := old.manager_id;
    new.rate := old.rate; new.capacity := old.capacity; new.active := old.active;
    if old.status not in ('applied','shortlisted') then
      new.demo_path := old.demo_path; new.demo_link := old.demo_link; new.demo_seconds := old.demo_seconds; new.demo_at := old.demo_at;
    elsif new.demo_path is distinct from old.demo_path or new.demo_link is distinct from old.demo_link then
      if new.demo_path <> '' and new.demo_path not like auth.uid()::text || '/%' then raise exception 'Video must be in your own folder'; end if;
      new.demo_at := now();
    else
      new.demo_at := old.demo_at; new.demo_seconds := old.demo_seconds;
    end if;
    return new;
  end if;
  if is_manager() and old.role = 'staff' and (old.manager_id = auth.uid() or old.manager_id is null) then
    new.role := old.role; new.name := old.name; new.phone := old.phone; new.area := old.area; new.active := old.active;
    new.lang := old.lang; new.msg_opt_in := old.msg_opt_in; new.phone_verified := old.phone_verified;
    new.demo_path := old.demo_path; new.demo_link := old.demo_link; new.demo_seconds := old.demo_seconds; new.demo_at := old.demo_at;
    if new.manager_id is not null and new.manager_id <> auth.uid() then raise exception 'Managers can only add people to their own team'; end if;
    if new.status <> old.status and not (old.status in ('applied','shortlisted') and new.status in ('shortlisted','active','declined')) then
      raise exception 'Managers can only shortlist, approve or decline applications'; end if;
    if new.status = 'declined' then new.manager_id := null; end if;
    if new.status in ('applied','shortlisted') and new.manager_id is not null then new.status := 'active'; end if;
    return new;
  end if;
  raise exception 'Not allowed';
end $$;

-- Marks the caller's phone as verified once Supabase Auth has confirmed it by OTP.
create or replace function public.sync_phone_verified() returns boolean
language plpgsql security definer set search_path = public as $$
declare ap text; ok boolean;
begin
  select phone, phone_confirmed_at is not null into ap, ok from auth.users where id = auth.uid();
  if not coalesce(ok, false) then return false; end if;
  perform set_config('ekh.sync_phone', 'on', true);
  update profiles set phone = norm_phone('+' || ltrim(ap, '+')), phone_verified = true where id = auth.uid();
  perform set_config('ekh.sync_phone', 'off', true);
  return true;
end $$;
grant execute on function public.sync_phone_verified() to authenticated;
drop trigger if exists profiles_before_update on public.profiles;
create trigger profiles_before_update before update on public.profiles for each row execute function public.profiles_before_update();

-- Work logs: staff submit and fix, managers review, the owner pays
create or replace function public.work_logs_before_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null and current_user not in ('authenticated','anon') then return new; end if;  -- admin / SQL editor
  if tg_op = 'INSERT' then
    if new.staff_id <> auth.uid() then raise exception 'You can only add your own work'; end if;
    if not exists (select 1 from profiles where id = auth.uid() and status = 'active' and active and role = 'staff' and manager_id is not null)
      then raise exception 'You need to be in a team before adding work'; end if;
    if new.date > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Date cannot be in the future'; end if;
    new.status := 'pending'; new.approved_hours := null; new.rate := null; new.review_note := '';
    new.reviewed_by := null; new.reviewed_at := null; new.paid := false; new.paid_at := null; new.submitted_at := now();
    return new;
  end if;
  new.id := old.id; new.staff_id := old.staff_id;
  if is_owner() then
    if new.status <> old.status then
      new.reviewed_by := auth.uid(); new.reviewed_at := now();
      if new.status = 'approved' then new.rate := staff_rate(new.staff_id); new.approved_hours := coalesce(new.approved_hours, new.hours);
      else new.approved_hours := null; new.rate := null; new.paid := false; end if;
    end if;
    if new.paid and not old.paid then
      if new.status <> 'approved' then raise exception 'Only approved work can be paid'; end if;
      new.paid_at := now();
    end if;
    if not new.paid then new.paid_at := null; end if;
    return new;
  end if;
  if old.staff_id = auth.uid() then
    if old.status not in ('pending','rejected') then raise exception 'Approved work cannot be changed'; end if;
    if new.date > (now() at time zone 'Asia/Kolkata')::date then raise exception 'Date cannot be in the future'; end if;
    new.status := 'pending'; new.approved_hours := null; new.rate := null; new.review_note := old.review_note;
    new.reviewed_by := null; new.reviewed_at := null; new.paid := false; new.paid_at := null; new.submitted_at := now();
    return new;
  end if;
  if manages(old.staff_id) then
    if old.paid then raise exception 'Paid work cannot be changed'; end if;
    new.date := old.date; new.hours := old.hours; new.project := old.project; new.items := old.items;
    new.link := old.link; new.note := old.note; new.submitted_at := old.submitted_at;
    new.paid := false; new.paid_at := null;
    if new.status = 'approved' then
      new.rate := staff_rate(new.staff_id); new.approved_hours := coalesce(new.approved_hours, new.hours);
      new.reviewed_by := auth.uid(); new.reviewed_at := now();
    elsif new.status = 'rejected' then
      if coalesce(trim(new.review_note), '') = '' then raise exception 'Add a note when rejecting'; end if;
      new.approved_hours := null; new.rate := null; new.reviewed_by := auth.uid(); new.reviewed_at := now();
    else
      new.approved_hours := null; new.rate := null; new.reviewed_by := null; new.reviewed_at := null; new.review_note := '';
    end if;
    return new;
  end if;
  raise exception 'Not allowed';
end $$;
drop trigger if exists work_logs_before_write on public.work_logs;
create trigger work_logs_before_write before insert or update on public.work_logs for each row execute function public.work_logs_before_write();

create or replace function public.invites_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.email := lower(trim(new.email)); new.invited_by := auth.uid(); new.created_at := now();
  if not is_owner() then new.role := 'staff'; new.manager_id := auth.uid(); end if;
  return new;
end $$;
drop trigger if exists invites_before_insert on public.invites;
create trigger invites_before_insert before insert on public.invites for each row execute function public.invites_before_insert();

-- ---------- Row level security ----------
alter table public.settings enable row level security;
alter table public.profiles enable row level security;
alter table public.payment_details enable row level security;
alter table public.invites enable row level security;
alter table public.work_logs enable row level security;
alter table public.outbox enable row level security;

drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select to authenticated using (true);
drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings for update to authenticated using (is_owner()) with check (is_owner());

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (
  id = auth.uid() or is_owner() or id = my_manager_id()
  or (is_manager() and (role = 'manager' or manager_id = auth.uid() or (role = 'staff' and manager_id is null and status <> 'declined')))
);
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or is_owner() or (is_manager() and role = 'staff' and (manager_id = auth.uid() or manager_id is null)))
  with check (id = auth.uid() or is_owner() or (is_manager() and role = 'staff' and (manager_id = auth.uid() or manager_id is null)));
drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles for delete to authenticated using (is_owner() and id <> auth.uid());

drop policy if exists pay_rw on public.payment_details;
create policy pay_rw on public.payment_details for all to authenticated
  using (profile_id = auth.uid() or is_owner()) with check (profile_id = auth.uid() or is_owner());

drop policy if exists invites_read on public.invites;
create policy invites_read on public.invites for select to authenticated using (is_owner() or (is_manager() and manager_id = auth.uid()));
drop policy if exists invites_insert on public.invites;
create policy invites_insert on public.invites for insert to authenticated with check (is_owner() or is_manager());
drop policy if exists invites_delete on public.invites;
create policy invites_delete on public.invites for delete to authenticated using (is_owner() or (is_manager() and manager_id = auth.uid()));

drop policy if exists logs_read on public.work_logs;
create policy logs_read on public.work_logs for select to authenticated using (staff_id = auth.uid() or is_owner() or manages(staff_id));
drop policy if exists logs_insert on public.work_logs;
create policy logs_insert on public.work_logs for insert to authenticated with check (staff_id = auth.uid());
drop policy if exists logs_update on public.work_logs;
create policy logs_update on public.work_logs for update to authenticated
  using (staff_id = auth.uid() or is_owner() or manages(staff_id)) with check (staff_id = auth.uid() or is_owner() or manages(staff_id));
drop policy if exists logs_delete on public.work_logs;
create policy logs_delete on public.work_logs for delete to authenticated using ((staff_id = auth.uid() and status = 'pending') or is_owner());

drop policy if exists outbox_read on public.outbox;
create policy outbox_read on public.outbox for select to authenticated using (is_owner());

grant usage on schema public to authenticated;
grant select on public.outbox to authenticated;
grant select, insert, update, delete on public.profiles, public.payment_details, public.invites, public.work_logs to authenticated;
grant select, update on public.settings to authenticated;
revoke all on public.settings, public.profiles, public.payment_details, public.invites, public.work_logs, public.outbox from anon;

-- ---------- Messages (WhatsApp / SMS) ----------
create or replace function public.render_msg(kind text, lang text, v jsonb) returns text
language plpgsql immutable as $$
declare t text; k text; val text;
begin
  t := case lang when 'hi' then case kind
      when 'apply_thanks' then 'नमस्ते {name}, e-khushi में अर्ज़ी देने के लिए धन्यवाद! अगला कदम: {url} पर अपना 10 मिनट का डेमो वीडियो अपलोड करें ताकि हम आपको शॉर्टलिस्ट कर सकें।'
      when 'welcome_invited' then 'नमस्ते {name}, e-khushi में स्वागत है! आप टीम में हैं। {url} पर अपना काम जोड़ें।'
      when 'owner_new_applicant' then 'नई अर्ज़ी: {name} ({role}) जुड़ना चाहते हैं। {url}'
      when 'demo_received' then '{name} ने डेमो वीडियो भेजा है। {url} पर देखें।'
      when 'shortlisted' then 'खुशखबरी {name}! e-khushi में आप शॉर्टलिस्ट हुए हैं। जल्द ही आपका रोल पक्का करेंगे।'
      when 'approved' then 'स्वागत है {name}! e-khushi में आपकी अर्ज़ी मंज़ूर हो गई है।'
      when 'added_team' then '{name}, अब आप {manager} की टीम में हैं। {url} पर काम जोड़ना शुरू करें।'
      when 'declined' then 'नमस्ते {name}, e-khushi में रुचि के लिए धन्यवाद। अभी हम आपकी अर्ज़ी आगे नहीं बढ़ा पा रहे हैं।'
      when 'work_rejected' then '{name}, {date} का आपका काम सुधारना है: {note}। {url} पर बदलें।'
      when 'paid' then '{name}, आपका e-khushi भुगतान आपके UPI/बैंक में भेज दिया गया है। धन्यवाद!'
      when 'remind_log' then 'नमस्ते {name}, {url} पर आज का काम और Drive लिंक जोड़ना न भूलें।'
      when 'remind_review' then '{name}, {n} एंट्री आपकी जाँच का इंतज़ार कर रही हैं: {url}'
      when 'remind_demo' then 'नमस्ते {name}, आपका डेमो वीडियो अभी बाकी है। शॉर्टलिस्ट होने के लिए {url} पर अपलोड करें।'
      when 'payday_owner' then 'आज भुगतान का दिन है: {n} लोगों को {amount} देना है ({cycle})। {url}'
    end else case kind
      when 'apply_thanks' then 'Hi {name}, thanks for applying to e-khushi! Next step: upload your 10-minute demo video at {url} so we can shortlist you.'
      when 'welcome_invited' then 'Hi {name}, welcome to e-khushi! You are in the team. Add your work at {url}'
      when 'owner_new_applicant' then 'New application: {name} wants to join as {role}. {url}'
      when 'demo_received' then '{name} uploaded their demo video. Review it at {url}'
      when 'shortlisted' then 'Good news {name}! You are shortlisted at e-khushi. We will confirm your role soon.'
      when 'approved' then 'Welcome aboard {name}! Your e-khushi application is approved.'
      when 'added_team' then '{name}, you are now in {manager}''s team. Start adding your work at {url}'
      when 'declined' then 'Hi {name}, thank you for your interest in e-khushi. We cannot take your application forward right now.'
      when 'work_rejected' then '{name}, your work from {date} needs a fix: {note}. Update it at {url}'
      when 'paid' then '{name}, your e-khushi payment has been sent to your UPI/bank. Thank you!'
      when 'remind_log' then 'Hi {name}, do not forget to add today''s work and Drive link at {url}'
      when 'remind_review' then '{name}, {n} submissions are waiting for your check at {url}'
      when 'remind_demo' then 'Hi {name}, your demo video is still pending. Upload it at {url} to get shortlisted.'
      when 'payday_owner' then 'Payday: {amount} to pay to {n} people for {cycle}. See {url}'
    end end;
  if t is null then return null; end if;
  for k, val in select key, value from jsonb_each_text(v) loop
    t := replace(t, '{' || k || '}', coalesce(val, ''));
  end loop;
  return regexp_replace(t, '\{\w+\}', '', 'g');
end $$;

-- Queue one message for a person (skipped when they have no phone or opted out). dedupe stops repeats.
create or replace function public.enqueue(pid uuid, k text, v jsonb, dd text) returns void
language plpgsql security definer set search_path = public as $$
declare p profiles; body text;
begin
  select * into p from profiles where id = pid;
  if not found or not p.msg_opt_in or p.phone !~ '^\+[1-9][0-9]{7,14}$' then return; end if;
  v := v || jsonb_build_object('name', split_part(p.name, ' ', 1), 'url', (select site_url from settings where id = 1));
  body := render_msg(k, p.lang, v);
  if body is null then return; end if;
  insert into outbox(profile_id, phone, kind, lang, vars, body, dedupe) values (pid, p.phone, k, p.lang, v, body, dd)
  on conflict (dedupe) do nothing;
end $$;
revoke all on function public.enqueue(uuid, text, jsonb, text) from public, authenticated, anon;

create or replace function public.owner_id() returns uuid
language sql stable security definer set search_path = public as $$ select id from profiles where role = 'owner' and status = 'active' order by created_at limit 1 $$;

create or replace function public.profiles_after_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'applied' then
      perform enqueue(new.id, 'apply_thanks', '{}', 'apply:' || new.id);
      perform enqueue(owner_id(), 'owner_new_applicant', jsonb_build_object('role', new.role, 'name', new.name), 'newapp:' || new.id);
    elsif new.status = 'active' and new.role <> 'owner' then
      perform enqueue(new.id, 'welcome_invited', '{}', 'welcome:' || new.id);
    end if;
    return new;
  end if;
  if new.status is distinct from old.status then
    if new.status = 'shortlisted' then perform enqueue(new.id, 'shortlisted', '{}', 'short:' || new.id);
    elsif new.status = 'active' and old.status in ('applied','shortlisted') then perform enqueue(new.id, 'approved', '{}', 'approved:' || new.id);
    elsif new.status = 'declined' then perform enqueue(new.id, 'declined', '{}', 'declined:' || new.id);
    end if;
  end if;
  if new.manager_id is not null and new.manager_id is distinct from old.manager_id and new.status = 'active' then
    perform enqueue(new.id, 'added_team', jsonb_build_object('manager', (select split_part(name, ' ', 1) from profiles where id = new.manager_id)),
      'team:' || new.id || ':' || new.manager_id);
  end if;
  if new.demo_at is distinct from old.demo_at and new.demo_at is not null then
    perform enqueue(owner_id(), 'demo_received', jsonb_build_object('name', new.name), 'demo:' || new.id || ':' || extract(epoch from new.demo_at)::bigint);
    if new.manager_id is not null then
      perform enqueue(new.manager_id, 'demo_received', jsonb_build_object('name', new.name), 'demom:' || new.id || ':' || extract(epoch from new.demo_at)::bigint);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists profiles_after_write on public.profiles;
create trigger profiles_after_write after insert or update on public.profiles for each row execute function public.profiles_after_write();

create or replace function public.work_logs_after_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'rejected' and old.status <> 'rejected' then
    perform enqueue(new.staff_id, 'work_rejected', jsonb_build_object('date', to_char(new.date, 'DD Mon'), 'note', left(new.review_note, 120)),
      'rej:' || new.id || ':' || extract(epoch from new.reviewed_at)::bigint);
  end if;
  if new.paid and not old.paid then
    perform enqueue(new.staff_id, 'paid', '{}', 'paid:' || new.staff_id || ':' || (now() at time zone 'Asia/Kolkata')::date);
  end if;
  return new;
end $$;
drop trigger if exists work_logs_after_update on public.work_logs;
create trigger work_logs_after_update after update on public.work_logs for each row execute function public.work_logs_after_update();

-- Daily reminders. supabase/cron.sql runs these on a schedule.
create or replace function public.enqueue_evening_reminders() returns int
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Kolkata')::date; r record; n int := 0;
begin
  if extract(isodow from d) <> 7 then
    for r in select p.id from profiles p where p.role = 'staff' and p.status = 'active' and p.active and p.manager_id is not null
      and not exists (select 1 from work_logs w where w.staff_id = p.id and w.date = d) loop
      perform enqueue(r.id, 'remind_log', '{}', 'rlog:' || r.id || ':' || d); n := n + 1;
    end loop;
  end if;
  for r in select p.manager_id as id, count(*) as c from work_logs w join profiles p on p.id = w.staff_id
      where w.status = 'pending' and w.submitted_at < now() - interval '12 hours' and p.manager_id is not null group by p.manager_id loop
    perform enqueue(r.id, 'remind_review', jsonb_build_object('n', r.c), 'rrev:' || r.id || ':' || d); n := n + 1;
  end loop;
  for r in select p.id from profiles p where p.status = 'applied' and p.demo_at is null and p.created_at < now() - interval '1 day'
      and ((d - (p.created_at at time zone 'Asia/Kolkata')::date) % 2) = 1 and p.created_at > now() - interval '15 days' loop
    perform enqueue(r.id, 'remind_demo', '{}', 'rdemo:' || r.id || ':' || d); n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.enqueue_payday_reminder() returns int
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Kolkata')::date; cut date; amt numeric; people int; cur text; cyc text;
begin
  if extract(day from d) not in (1, 16) then return 0; end if;
  cut := d;   -- the cycle that just closed ended yesterday
  select coalesce(sum(coalesce(approved_hours, hours) * coalesce(rate, 0)), 0), count(distinct staff_id) into amt, people
    from work_logs where status = 'approved' and not paid and date < cut;
  if people = 0 then return 0; end if;
  select currency into cur from settings where id = 1;
  cyc := case when extract(day from d) = 1 then '16–' || to_char(d - 1, 'DD Mon') else '1–15 ' || to_char(d, 'Mon') end;
  perform enqueue(owner_id(), 'payday_owner', jsonb_build_object('n', people, 'amount', cur || to_char(amt, 'FM99,99,99,990.00'), 'cycle', cyc), 'payday:' || d);
  return 1;
end $$;
revoke all on function public.enqueue_evening_reminders(), public.enqueue_payday_reminder() from public, authenticated, anon;

-- ---------- Demo videos (Supabase Storage) ----------
-- Private bucket. Each person uploads into a folder named after their user id.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('demo-videos', 'demo-videos', false, 524288000, array['video/mp4','video/quicktime','video/webm','video/x-matroska','video/3gpp'])
on conflict (id) do nothing;

drop policy if exists demo_insert on storage.objects;
create policy demo_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'demo-videos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists demo_update on storage.objects;
create policy demo_update on storage.objects for update to authenticated
  using (bucket_id = 'demo-videos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists demo_delete on storage.objects;
create policy demo_delete on storage.objects for delete to authenticated
  using (bucket_id = 'demo-videos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists demo_read on storage.objects;
create policy demo_read on storage.objects for select to authenticated using (
  bucket_id = 'demo-videos' and (
    (storage.foldername(name))[1] = auth.uid()::text or public.is_owner()
    or (public.is_manager() and exists (select 1 from public.profiles p where p.id::text = (storage.foldername(objects.name))[1]
        and p.role = 'staff' and (p.manager_id = auth.uid() or (p.manager_id is null and p.status <> 'declined'))))));

-- ---------- Live updates ----------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.work_logs, public.profiles; exception when duplicate_object then null; end;
  end if;
end $$;

-- ---------- Owner ----------
insert into public.settings (id, currency, owner_email) values (1, '₹', lower('OWNER_EMAIL_HERE'))
on conflict (id) do nothing;
