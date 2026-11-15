-- ============================================================
-- AUTO-CONFIRM USERS FOR INSTANT LOGIN & RATE-LIMIT PREVENTION
-- ============================================================

-- Function to automatically set email_confirmed_at on signup
create or replace function public.auto_confirm_user()
returns trigger
language plpgsql
security definer
as $$
begin
  new.email_confirmed_at = coalesce(new.email_confirmed_at, now());
  return new;
end;
$$;

-- Drop trigger if already exists and re-create
drop trigger if exists trg_auto_confirm_user on auth.users;
create trigger trg_auto_confirm_user
  before insert on auth.users
  for each row execute function public.auto_confirm_user();

-- Immediately confirm any previously registered unconfirmed test accounts
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;
