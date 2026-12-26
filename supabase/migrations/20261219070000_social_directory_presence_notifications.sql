-- SOVARION social directory, presence and notification layer.
-- This file records the SQL already applied to the linked Supabase project.
-- Do not expose service_role/secret keys in the game client.

alter table public.profiles add column if not exists handle text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_handle_format_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_handle_format_check
      check (handle is null or handle ~ '^[a-z0-9_]{3,24}$');
  end if;
end $$;

create unique index if not exists profiles_handle_unique_idx
  on public.profiles (lower(handle))
  where handle is not null;

create table if not exists public.player_directory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique,
  display_name text,
  avatar_url text,
  updated_at timestamptz not null default now()
);
alter table public.player_directory enable row level security;
drop policy if exists player_directory_authenticated_search on public.player_directory;
create policy player_directory_authenticated_search
  on public.player_directory for select to authenticated using (true);
grant select on public.player_directory to authenticated;

create or replace function private.sync_player_directory()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  resolved_handle text;
begin
  resolved_handle := coalesce(
    new.handle,
    'player_' || substr(replace(new.id::text, '-', ''), 1, 12)
  );
  insert into public.player_directory(user_id, handle, display_name, avatar_url, updated_at)
  values(new.id, resolved_handle, new.display_name, new.avatar_url, now())
  on conflict(user_id) do update
    set handle = excluded.handle,
        display_name = excluded.display_name,
        avatar_url = excluded.avatar_url,
        updated_at = now();
  return new;
end;
$$;
revoke all on function private.sync_player_directory() from public, anon, authenticated;

drop trigger if exists profiles_sync_player_directory on public.profiles;
create trigger profiles_sync_player_directory
after insert or update of handle, display_name, avatar_url
on public.profiles for each row
execute function private.sync_player_directory();

insert into public.player_directory(user_id, handle, display_name, avatar_url, updated_at)
select id,
       coalesce(handle, 'player_' || substr(replace(id::text, '-', ''), 1, 12)),
       display_name, avatar_url, now()
from public.profiles
on conflict(user_id) do update
set handle = excluded.handle,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

create table if not exists public.player_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'online'
    check(status in ('online', 'away', 'busy', 'offline')),
  last_seen_at timestamptz not null default now()
);
alter table public.player_presence enable row level security;
drop policy if exists player_presence_read_authenticated on public.player_presence;
drop policy if exists player_presence_read_self_and_friends on public.player_presence;
create policy player_presence_read_self_and_friends
on public.player_presence for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and (
        (f.requester_id = (select auth.uid()) and f.addressee_id = player_presence.user_id)
        or
        (f.addressee_id = (select auth.uid()) and f.requester_id = player_presence.user_id)
      )
  )
);
drop policy if exists player_presence_insert_self on public.player_presence;
create policy player_presence_insert_self
on public.player_presence for insert to authenticated
with check(user_id = (select auth.uid()));
drop policy if exists player_presence_update_self on public.player_presence;
create policy player_presence_update_self
on public.player_presence for update to authenticated
using(user_id = (select auth.uid()))
with check(user_id = (select auth.uid()));
grant select, insert, update on public.player_presence to authenticated;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check(kind in ('friend_request', 'friend_accepted', 'new_message')),
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx
  on public.notifications(user_id, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists notifications_select_self on public.notifications;
create policy notifications_select_self
on public.notifications for select to authenticated
using(user_id = (select auth.uid()));
drop policy if exists notifications_update_self on public.notifications;
create policy notifications_update_self
on public.notifications for update to authenticated
using(user_id = (select auth.uid()))
with check(user_id = (select auth.uid()));
grant select on public.notifications to authenticated;
grant update(is_read) on public.notifications to authenticated;

create or replace function private.notify_friendship_activity()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  if tg_op = 'INSERT' and new.status = 'pending' then
    insert into public.notifications(user_id, actor_id, kind, reference_id)
    values(new.addressee_id, new.requester_id, 'friend_request', new.id);
  elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status = 'accepted' then
    insert into public.notifications(user_id, actor_id, kind, reference_id)
    values(new.requester_id, new.addressee_id, 'friend_accepted', new.id);
  end if;
  return new;
end;
$$;
revoke all on function private.notify_friendship_activity() from public, anon, authenticated;
drop trigger if exists friendships_notify_activity on public.friendships;
create trigger friendships_notify_activity
after insert or update of status on public.friendships
for each row execute function private.notify_friendship_activity();

create or replace function private.notify_new_message()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  insert into public.notifications(user_id, actor_id, kind, reference_id)
  select cm.user_id, new.sender_id, 'new_message', new.id
  from public.conversation_members cm
  where cm.conversation_id = new.conversation_id
    and cm.user_id <> new.sender_id;
  return new;
end;
$$;
revoke all on function private.notify_new_message() from public, anon, authenticated;
drop trigger if exists messages_notify_new_message on public.messages;
create trigger messages_notify_new_message
after insert on public.messages
for each row execute function private.notify_new_message();
