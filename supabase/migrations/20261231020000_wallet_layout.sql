alter table wallet_design
  add column if not exists layout text,
  add column if not exists pattern text,
  add column if not exists accent text;
