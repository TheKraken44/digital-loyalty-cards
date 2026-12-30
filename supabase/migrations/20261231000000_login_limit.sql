-- Counts a login attempt and says whether it may go on, in one atomic statement.
-- 5 attempts per IP per 15 minutes, then locked for 15 minutes.
create or replace function register_login_attempt(p_ip text)
returns boolean language sql as $$
  insert into login_attempts as a (ip, count, first_at, locked_until)
  values (p_ip, 1, now(), null)
  on conflict (ip) do update set
    count = case
      when a.locked_until > now() then a.count
      when a.locked_until is not null or a.first_at < now() - interval '15 minutes' then 1
      else a.count + 1 end,
    first_at = case
      when a.locked_until > now() then a.first_at
      when a.locked_until is not null or a.first_at < now() - interval '15 minutes' then now()
      else a.first_at end,
    locked_until = case
      when a.locked_until > now() then a.locked_until
      when a.locked_until is null and a.first_at >= now() - interval '15 minutes' and a.count >= 5
        then now() + interval '15 minutes'
      else null end
  returning locked_until is null;
$$;

-- A successful staff login gives back its own attempt only, never the others.
create or replace function forgive_login_attempt(p_ip text)
returns void language sql as $$
  update login_attempts set count = greatest(count - 1, 0) where ip = p_ip;
$$;

revoke all on function register_login_attempt(text), forgive_login_attempt(text) from public, anon, authenticated;
grant execute on function register_login_attempt(text), forgive_login_attempt(text) to service_role;
