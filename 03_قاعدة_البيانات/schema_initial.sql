
-- ATAA initial schema (PostgreSQL / Supabase)
create extension if not exists pgcrypto;

create type campaign_status as enum ('draft','published','completed','paused','expired','archived');
create type donation_status as enum ('awaiting_receipt','under_review','approved','rejected','cancelled');
create type payment_method_type as enum ('bank','wallet','exchange','platform_account','other');

create table app_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text,
  phone_e164 text unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table roles (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text
);
create table permissions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text
);
create table user_roles (
  user_id uuid references app_users(id) on delete restrict,
  role_id uuid references roles(id) on delete restrict,
  primary key(user_id, role_id)
);
create table role_permissions (
  role_id uuid references roles(id) on delete cascade,
  permission_id uuid references permissions(id) on delete cascade,
  primary key(role_id, permission_id)
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  target_amount_yer bigint not null check(target_amount_yer > 0),
  confirmed_amount_yer bigint not null default 0 check(confirmed_amount_yer >= 0),
  status campaign_status not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  beneficiary_name text,
  beneficiary_disclosure text,
  created_by uuid references app_users(id),
  published_at timestamptz,
  closed_at timestamptz,
  close_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (confirmed_amount_yer <= target_amount_yer)
);

create table campaign_media (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  media_type text not null check(media_type in ('image','video')),
  storage_path text not null,
  sort_order int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create table payment_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  method_type payment_method_type not null,
  institution_name text,
  account_holder text,
  account_identifier text,
  branch_name text,
  instructions text,
  is_active boolean not null default true,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now()
);

create table campaign_payment_methods (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  payment_method_id uuid not null references payment_methods(id) on delete restrict,
  public_snapshot jsonb not null,
  is_enabled boolean not null default true,
  unique(campaign_id, payment_method_id)
);

create table donations (
  id uuid primary key default gen_random_uuid(),
  public_reference text unique not null,
  campaign_id uuid not null references campaigns(id) on delete restrict,
  donor_user_id uuid references app_users(id) on delete set null,
  donor_name text,
  is_goodwill_donor boolean not null default false,
  donor_phone text not null,
  amount_yer bigint not null check(amount_yer > 0),
  status donation_status not null default 'awaiting_receipt',
  payment_snapshot jsonb not null,
  receipt_storage_path text,
  receipt_sha256 text,
  rejection_reason text,
  reviewed_by uuid references app_users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((is_goodwill_donor = true) or (donor_name is not null and length(trim(donor_name)) > 0))
);

create table ledger_entries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete restrict,
  donation_id uuid references donations(id) on delete restrict,
  entry_type text not null check(entry_type in ('donation_confirmed','reversal','adjustment')),
  amount_yer bigint not null check(amount_yer <> 0),
  description text,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now()
);

create table audit_logs (
  id bigserial primary key,
  actor_user_id uuid references app_users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index idx_campaigns_public on campaigns(status, starts_at, ends_at);
create index idx_donations_review on donations(status, created_at);
create index idx_donations_campaign on donations(campaign_id, status);
create index idx_ledger_campaign on ledger_entries(campaign_id, created_at);
create index idx_audit_entity on audit_logs(entity_type, entity_id, created_at);

-- Important: production approval must be implemented in a SECURITY DEFINER
-- function or backend transaction that locks the campaign row, verifies
-- permission/status/goal, approves exactly once, inserts ledger entry,
-- updates confirmed_amount_yer, and closes campaign at target.
-- Enable RLS on all tables and define policies before production.
