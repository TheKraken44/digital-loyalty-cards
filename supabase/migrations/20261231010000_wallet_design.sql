create table if not exists wallet_design (
  id int primary key default 1 check (id = 1),
  color text, title text, how_text text, logo_url text, hero_url text
);
alter table wallet_design enable row level security;
revoke all on wallet_design from anon, authenticated;
grant all on wallet_design to service_role;
insert into storage.buckets (id, name, public) values ('wallet', 'wallet', true) on conflict (id) do nothing;
