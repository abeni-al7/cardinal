-- Run once as the Neon project owner (docs/adr/0005). The API's role,
-- cardinal_api, has read_write access to tables in public and cannot run DDL.
create table if not exists cd_cases (
  id text primary key,
  doc jsonb not null,
  delete_hash bytea not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists cd_cases_expires on cd_cases (expires_at);
