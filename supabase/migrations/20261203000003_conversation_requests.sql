-- ============================================================
-- BAATCHIT — CONVERSATION REQUESTS, ATOMIC MATCHING & AVAILABILITY
-- ============================================================

-- 1. CONVERSATION REQUESTS TABLE
create table if not exists public.conversation_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  topic_id text not null,
  topic text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled', 'expired')),
  conversation_id uuid references public.conversations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint chk_conversation_requests_distinct_users check (requester_id <> recipient_id)
);

create index if not exists idx_conv_req_recipient_status
  on public.conversation_requests (recipient_id, status, created_at desc);

create index if not exists idx_conv_req_requester_status
  on public.conversation_requests (requester_id, status, created_at desc);

-- Prevent duplicate or simultaneous conflicting pending requests between the same pair
create unique index if not exists idx_conv_req_unique_pending_pair
  on public.conversation_requests (least(requester_id, recipient_id), greatest(requester_id, recipient_id))
  where status = 'pending';

create or replace trigger trg_conversation_requests_updated_at
  before update on public.conversation_requests
  for each row execute function public.update_updated_at_column();

-- 2. ROW LEVEL SECURITY FOR CONVERSATION_REQUESTS
alter table public.conversation_requests enable row level security;

drop policy if exists "Users can view their own conversation requests" on public.conversation_requests;
create policy "Users can view their own conversation requests"
  on public.conversation_requests for select
  to authenticated
  using (
    requester_id = (select auth.uid())
    or recipient_id = (select auth.uid())
  );

drop policy if exists "Users can create conversation requests as requester" on public.conversation_requests;
create policy "Users can create conversation requests as requester"
  on public.conversation_requests for insert
  to authenticated
  with check (
    requester_id = (select auth.uid())
    and requester_id <> recipient_id
  );

drop policy if exists "Participants can update their conversation requests" on public.conversation_requests;
create policy "Participants can update their conversation requests"
  on public.conversation_requests for update
  to authenticated
  using (
    requester_id = (select auth.uid())
    or recipient_id = (select auth.uid())
  )
  with check (
    requester_id = (select auth.uid())
    or recipient_id = (select auth.uid())
  );

-- 3. TIGHTEN CONVERSATION CREATION & PARTICIPANT INSERTION RLS
-- Direct conversations must be created through accept_conversation_request (respond_to_conversation_request),
-- or a user can only insert themselves into conversation_participants.
drop policy if exists "Users can join or add participants to conversations" on public.conversation_participants;
create policy "Users can join conversations as themselves"
  on public.conversation_participants for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
  );

-- 4. RPC: CHECK BUSY USERS (PRIVACY-PRESERVING)
create or replace function public.get_busy_user_ids(p_user_ids uuid[])
returns table(user_id uuid)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  return query
  select distinct cp.user_id
  from public.conversation_participants cp
  join public.conversations c on c.id = cp.conversation_id
  where c.status = 'active'
    and cp.user_id = any(p_user_ids);
end;
$$;

-- 5. RPC: SEND CONVERSATION REQUEST (VALIDATES BOTH USERS & PREVENTS CONFLICTS)
create or replace function public.send_conversation_request(
  p_recipient_id uuid,
  p_topic_id text,
  p_topic text
)
returns public.conversation_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_requester_id uuid := auth.uid();
  v_existing public.conversation_requests;
  v_created public.conversation_requests;
begin
  if v_requester_id is null then
    raise exception 'Authentication required';
  end if;

  if v_requester_id = p_recipient_id then
    raise exception 'You cannot send a conversation request to yourself.';
  end if;

  if not exists (select 1 from public.profiles where id = v_requester_id) then
    raise exception 'Your profile does not exist.';
  end if;

  if not exists (select 1 from public.profiles where id = p_recipient_id) then
    raise exception 'Recipient profile does not exist.';
  end if;

  -- Lock pair deterministically to prevent race conditions
  perform pg_advisory_xact_lock(
    hashtext(least(v_requester_id::text, p_recipient_id::text)),
    hashtext(greatest(v_requester_id::text, p_recipient_id::text))
  );

  -- Check if requester is already in an active conversation
  if exists (
    select 1
    from public.conversation_participants cp
    join public.conversations c on c.id = cp.conversation_id
    where cp.user_id = v_requester_id and c.status = 'active'
  ) then
    raise exception 'You are already in an active conversation. End it before starting a new one.';
  end if;

  -- Check if recipient is already in an active conversation
  if exists (
    select 1
    from public.conversation_participants cp
    join public.conversations c on c.id = cp.conversation_id
    where cp.user_id = p_recipient_id and c.status = 'active'
  ) then
    raise exception 'This user is currently in another active conversation.';
  end if;

  -- Check for existing pending request between this pair
  select * into v_existing
  from public.conversation_requests
  where least(requester_id, recipient_id) = least(v_requester_id, p_recipient_id)
    and greatest(requester_id, recipient_id) = greatest(v_requester_id, p_recipient_id)
    and status = 'pending'
  limit 1;

  if v_existing.id is not null then
    if v_existing.requester_id = v_requester_id then
      raise exception 'You already have a pending request with this user.';
    else
      raise exception 'This user has already sent you a conversation request. Please accept or decline it.';
    end if;
  end if;

  insert into public.conversation_requests (
    requester_id,
    recipient_id,
    topic_id,
    topic,
    status
  )
  values (
    v_requester_id,
    p_recipient_id,
    coalesce(nullif(trim(p_topic_id), ''), 'general'),
    coalesce(nullif(trim(p_topic), ''), 'Open Conversation'),
    'pending'
  )
  returning * into v_created;

  return v_created;
end;
$$;

-- 6. RPC: RESPOND TO CONVERSATION REQUEST (ACCEPT / DECLINE / CANCEL)
create or replace function public.respond_to_conversation_request(
  p_request_id uuid,
  p_action text
)
returns public.conversation_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.conversation_requests;
  v_conv_id uuid;
  v_updated public.conversation_requests;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_action not in ('accept', 'decline', 'cancel') then
    raise exception 'Invalid action: %', p_action;
  end if;

  select * into v_req
  from public.conversation_requests
  where id = p_request_id
  for update;

  if v_req.id is null then
    raise exception 'Conversation request not found.';
  end if;

  if v_req.status <> 'pending' then
    raise exception 'This conversation request has already been %.', v_req.status;
  end if;

  if p_action = 'cancel' then
    if v_req.requester_id <> v_uid then
      raise exception 'Only the requester can cancel this request.';
    end if;

    update public.conversation_requests
    set status = 'cancelled',
        responded_at = now()
    where id = p_request_id
    returning * into v_updated;

    return v_updated;
  end if;

  if p_action = 'decline' then
    if v_req.recipient_id <> v_uid then
      raise exception 'Only the recipient can decline this request.';
    end if;

    update public.conversation_requests
    set status = 'declined',
        responded_at = now()
    where id = p_request_id
    returning * into v_updated;

    return v_updated;
  end if;

  -- p_action = 'accept'
  if v_req.recipient_id <> v_uid then
    raise exception 'Only the recipient can accept this request.';
  end if;

  -- Validate both profiles still exist
  if not exists (select 1 from public.profiles where id = v_req.requester_id)
     or not exists (select 1 from public.profiles where id = v_req.recipient_id) then
    raise exception 'One or both participants no longer exist.';
  end if;

  -- Ensure neither participant is already in an active conversation
  if exists (
    select 1
    from public.conversation_participants cp
    join public.conversations c on c.id = cp.conversation_id
    where cp.user_id = v_req.requester_id and c.status = 'active'
  ) then
    raise exception 'The requester is already in another active conversation.';
  end if;

  if exists (
    select 1
    from public.conversation_participants cp
    join public.conversations c on c.id = cp.conversation_id
    where cp.user_id = v_req.recipient_id and c.status = 'active'
  ) then
    raise exception 'You are already in an active conversation.';
  end if;

  -- Atomically create one conversation and add both participants
  insert into public.conversations (topic, topic_id, status)
  values (v_req.topic, v_req.topic_id, 'active')
  returning id into v_conv_id;

  insert into public.conversation_participants (conversation_id, user_id)
  values
    (v_conv_id, v_req.requester_id),
    (v_conv_id, v_req.recipient_id);

  -- Expire any other pending requests involving either participant
  update public.conversation_requests
  set status = 'expired',
      responded_at = now()
  where id <> p_request_id
    and status = 'pending'
    and (
      requester_id in (v_req.requester_id, v_req.recipient_id)
      or recipient_id in (v_req.requester_id, v_req.recipient_id)
    );

  update public.conversation_requests
  set status = 'accepted',
      conversation_id = v_conv_id,
      responded_at = now()
  where id = p_request_id
  returning * into v_updated;

  return v_updated;
end;
$$;

-- 7. RPC: END CONVERSATION (VALIDATES PARTICIPANT)
create or replace function public.end_conversation(p_conversation_id uuid)
returns public.conversations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_updated public.conversations;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if not public.is_conversation_participant(p_conversation_id, v_uid) then
    raise exception 'You are not a participant of this conversation.';
  end if;

  update public.conversations
  set status = 'ended',
      updated_at = now()
  where id = p_conversation_id
  returning * into v_updated;

  return v_updated;
end;
$$;

-- 8. REALTIME REPLICATION & REPLICA IDENTITY
alter table public.conversation_requests replica identity full;
alter table public.conversations replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'conversation_requests'
  ) then
    alter publication supabase_realtime add table public.conversation_requests;
  end if;
end $$;

-- 9. EXPLICIT PERMISSIONS & SCHEMA CACHE RELOAD
grant select, insert, update on public.conversation_requests to authenticated;
grant execute on function public.get_busy_user_ids(uuid[]) to authenticated;
grant execute on function public.send_conversation_request(uuid, text, text) to authenticated;
grant execute on function public.respond_to_conversation_request(uuid, text) to authenticated;
grant execute on function public.end_conversation(uuid) to authenticated;

notify pgrst, 'reload schema';

