-- ============================================================
-- FIX RLS INFINITE RECURSION USING SECURITY DEFINER HELPER
-- ============================================================

-- 1. Helper function that bypasses recursive RLS checks
create or replace function public.is_conversation_participant(_conversation_id uuid, _user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = _conversation_id and user_id = _user_id
  );
$$;

-- 2. Drop existing recursive policies
drop policy if exists "Participants can view conversation participants" on public.conversation_participants;
drop policy if exists "Users can join or add participants to conversations" on public.conversation_participants;
drop policy if exists "Participants can view conversations" on public.conversations;
drop policy if exists "Participants can update conversations" on public.conversations;
drop policy if exists "Participants can read messages" on public.messages;
drop policy if exists "Participants can send messages as themselves" on public.messages;

-- 3. Re-create non-recursive policies for CONVERSATION_PARTICIPANTS
create policy "Participants can view conversation participants"
  on public.conversation_participants for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

create policy "Users can join or add participants to conversations"
  on public.conversation_participants for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    or public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

-- 4. Re-create non-recursive policies for CONVERSATIONS
create policy "Participants can view conversations"
  on public.conversations for select
  to authenticated
  using (
    public.is_conversation_participant(id, (select auth.uid()))
  );

create policy "Participants can update conversations"
  on public.conversations for update
  to authenticated
  using (
    public.is_conversation_participant(id, (select auth.uid()))
  );

-- 5. Re-create non-recursive policies for MESSAGES
create policy "Participants can read messages"
  on public.messages for select
  to authenticated
  using (
    public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

create policy "Participants can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and public.is_conversation_participant(conversation_id, (select auth.uid()))
  );
