-- Phase 11: persistent, append-only administrator audit trail.
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  action text not null check (length(action) between 1 and 80),
  details text not null check (length(details) <= 400),
  actor text not null default 'admin' check (actor in ('admin', 'system')),
  ip_hash text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs (created_at desc);
create index if not exists admin_audit_logs_action_created_at_idx
  on public.admin_audit_logs (action, created_at desc);

alter table public.admin_audit_logs enable row level security;
revoke all on table public.admin_audit_logs from anon, authenticated;
grant select, insert on table public.admin_audit_logs to service_role;

create or replace function public.prevent_admin_audit_log_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'admin_audit_logs is append-only';
end;
$$;

revoke all on function public.prevent_admin_audit_log_mutation() from public, anon, authenticated;

drop trigger if exists admin_audit_logs_prevent_mutation on public.admin_audit_logs;
create trigger admin_audit_logs_prevent_mutation
before update or delete on public.admin_audit_logs
for each row execute function public.prevent_admin_audit_log_mutation();
