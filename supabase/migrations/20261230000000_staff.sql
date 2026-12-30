create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin_hash text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table staff enable row level security;
revoke all on staff from anon, authenticated;
grant all on staff to service_role;
alter table events add column if not exists actor text;
