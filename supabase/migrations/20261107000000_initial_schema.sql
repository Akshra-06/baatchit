-- ============================================================
-- BAATCHIT DATABASE FOUNDATION & ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable pgcrypto for UUIDs if not already enabled
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  bio text,
  avatar_url text,
  preferred_language text not null default 'hi',
  region text,
  state text,
  is_onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for username lookups
create index if not exists idx_profiles_username on public.profiles(username);

-- 2. USER LANGUAGES TABLE
create table if not exists public.user_languages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  language text not null,
  proficiency text not null default 'fluent',
  is_preferred boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_languages_user_id on public.user_languages(user_id);

-- 3. USER INTERESTS TABLE
create table if not exists public.user_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  interest text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_interests_user_id on public.user_interests(user_id);

-- 4. USER PREFERENCES TABLE
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  preferred_mood text not null default 'deep',
  translation_enabled boolean not null default true,
  translation_view text not null default 'both',
  regional_preference text not null default 'any',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_preferences_user_id on public.user_preferences(user_id);

-- 5. CONVERSATIONS TABLE
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  topic_id text,
  status text not null default 'active' check (status in ('active', 'ended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_conversations_status on public.conversations(status);

-- 6. CONVERSATION PARTICIPANTS TABLE
create table if not exists public.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);

create index if not exists idx_conv_part_conversation on public.conversation_participants(conversation_id);
create index if not exists idx_conv_part_user on public.conversation_participants(user_id);

-- 7. MESSAGES TABLE
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  original_text text not null,
  original_language text not null,
  translated_text text,
  translated_language text,
  translation_status text not null default 'completed',
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_conversation on public.messages(conversation_id, created_at);
create index if not exists idx_messages_sender on public.messages(sender_id);

-- ============================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

create or replace trigger trg_user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.update_updated_at_column();

create or replace trigger trg_conversations_updated_at
  before update on public.conversations
  for each row execute function public.update_updated_at_column();

-- Auto create profile & preferences upon user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Baatchit Member'),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    coalesce(new.raw_user_meta_data->>'preferred_language', 'hi')
  )
  on conflict (id) do update set
    display_name = coalesce(excluded.display_name, profiles.display_name);

  insert into public.user_preferences (user_id, preferred_mood, translation_enabled, translation_view, regional_preference)
  values (new.id, 'deep', true, 'both', 'any')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Trigger on auth.users (drop if exists to be idempotent)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- 1. PROFILES RLS
alter table public.profiles enable row level security;

create policy "Profiles viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. USER LANGUAGES RLS
alter table public.user_languages enable row level security;

create policy "Languages viewable by authenticated users"
  on public.user_languages for select
  to authenticated
  using (true);

create policy "Users can insert their own languages"
  on public.user_languages for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own languages"
  on public.user_languages for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own languages"
  on public.user_languages for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. USER INTERESTS RLS
alter table public.user_interests enable row level security;

create policy "Interests viewable by authenticated users"
  on public.user_interests for select
  to authenticated
  using (true);

create policy "Users can insert their own interests"
  on public.user_interests for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own interests"
  on public.user_interests for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own interests"
  on public.user_interests for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. USER PREFERENCES RLS (Strictly private)
alter table public.user_preferences enable row level security;

create policy "Users can only view their own preferences"
  on public.user_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own preferences"
  on public.user_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own preferences"
  on public.user_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. CONVERSATIONS RLS
alter table public.conversations enable row level security;

create policy "Participants can view conversations"
  on public.conversations for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants
      where public.conversation_participants.conversation_id = conversations.id
        and public.conversation_participants.user_id = (select auth.uid())
    )
  );

create policy "Authenticated users can create conversations"
  on public.conversations for insert
  to authenticated
  with check (true);

create policy "Participants can update conversations"
  on public.conversations for update
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants
      where public.conversation_participants.conversation_id = conversations.id
        and public.conversation_participants.user_id = (select auth.uid())
    )
  );

-- 6. CONVERSATION PARTICIPANTS RLS
alter table public.conversation_participants enable row level security;

create policy "Participants can view conversation participants"
  on public.conversation_participants for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.conversation_participants as cp
      where cp.conversation_id = conversation_participants.conversation_id
        and cp.user_id = (select auth.uid())
    )
  );

create policy "Users can join or add participants to conversations"
  on public.conversation_participants for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.conversation_participants as cp
      where cp.conversation_id = conversation_participants.conversation_id
        and cp.user_id = (select auth.uid())
    )
  );

-- 7. MESSAGES RLS
alter table public.messages enable row level security;

create policy "Participants can read messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_participants
      where public.conversation_participants.conversation_id = messages.conversation_id
        and public.conversation_participants.user_id = (select auth.uid())
    )
  );

create policy "Participants can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.conversation_participants
      where public.conversation_participants.conversation_id = messages.conversation_id
        and public.conversation_participants.user_id = (select auth.uid())
    )
  );

-- ============================================================
-- SUPABASE REALTIME REPLICATION SETUP
-- ============================================================

do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
