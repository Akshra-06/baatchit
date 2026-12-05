-- ============================================================
-- BAATCHIT — HYBRID MESSAGE TRANSLATION SCHEMA & RLS UPDATES
-- ============================================================

-- 1. Add translation metadata columns to public.messages
-- Existing columns reused:
--   original_text, original_language, translated_text,
--   translated_language, translation_status
alter table public.messages
  add column if not exists translation_provider text,
  add column if not exists translated_at timestamptz;

-- Allow pending/loading/completed/unavailable/none translation statuses cleanly
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'messages_translation_status_check'
      and conrelid = 'public.messages'::regclass
  ) then
    alter table public.messages drop constraint messages_translation_status_check;
  end if;
end $$;

alter table public.messages
  add constraint messages_translation_status_check
  check (translation_status in ('pending', 'loading', 'completed', 'unavailable', 'none'));

-- 2. Protect immutable original message columns from being overwritten on UPDATE
create or replace function public.protect_original_message_fields()
returns trigger
language plpgsql
as $$
begin
  new.id := old.id;
  new.conversation_id := old.conversation_id;
  new.sender_id := old.sender_id;
  new.original_text := old.original_text;
  new.original_language := old.original_language;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists trg_protect_original_message_fields on public.messages;
create trigger trg_protect_original_message_fields
  before update on public.messages
  for each row execute function public.protect_original_message_fields();

-- 3. RLS policy allowing conversation participants to update translation metadata
drop policy if exists "Participants can update message translations" on public.messages;
create policy "Participants can update message translations"
  on public.messages for update
  to authenticated
  using (
    public.is_conversation_participant(conversation_id, (select auth.uid()))
  )
  with check (
    public.is_conversation_participant(conversation_id, (select auth.uid()))
  );

grant update on public.messages to authenticated;

-- 4. Ensure Realtime emits full updated rows for messages
alter table public.messages replica identity full;

notify pgrst, 'reload schema';

