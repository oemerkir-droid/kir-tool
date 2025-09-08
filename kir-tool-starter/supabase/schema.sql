-- Enable UUIDs
create extension if not exists "uuid-ossp";

-- Tenants (Mandanten) – ein Kunde Ihrer Software-Installation (z. B. Firma)
create table if not exists tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Mitarbeiter (verbunden mit auth.users)
create type role as enum ('owner','admin','staff');

create table if not exists employees (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null, -- auth.users.id
  full_name text,
  role role not null default 'staff',
  created_at timestamptz not null default now(),
  unique(tenant_id, user_id)
);

-- Kunden
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

-- Standard: ein Demo-Tenant
insert into tenants (id, name)
values ('00000000-0000-0000-0000-000000000001', 'Demo')
on conflict do nothing;

-- RLS aktivieren
alter table employees enable row level security;
alter table customers enable row level security;

-- Helper-Funktion: tenant_id des eingeloggten Users ermitteln
create or replace function current_tenant_id() returns uuid language sql stable as $$
  select employees.tenant_id
  from employees
  where employees.user_id = auth.uid()
  limit 1
$$;

-- Policy: Mitarbeiter sehen nur ihre Tenant-Daten
create policy "employees_tenant_isolation_select"
  on employees for select
  using (tenant_id = current_tenant_id());

create policy "employees_owner_admin_manage"
  on employees for all
  using (
    exists(select 1 from employees e where e.user_id = auth.uid() and e.tenant_id = tenant_id and e.role in ('owner','admin'))
  )
  with check (
    exists(select 1 from employees e where e.user_id = auth.uid() and e.tenant_id = tenant_id and e.role in ('owner','admin'))
  );

-- Policy: Kunden – lesen/ändern nur im eigenen Tenant
create policy "customers_tenant_isolation_select"
  on customers for select
  using (tenant_id = current_tenant_id());

create policy "customers_insert_same_tenant"
  on customers for insert
  with check (tenant_id = current_tenant_id());

create policy "customers_update_same_tenant"
  on customers for update
  using (tenant_id = current_tenant_id());

-- Optional: Staff darf nicht löschen – nur Owner/Admin
create policy "customers_delete_owner_admin_only"
  on customers for delete
  using (
    exists(select 1 from employees e where e.user_id = auth.uid() and e.tenant_id = customers.tenant_id and e.role in ('owner','admin'))
  );

-- Realtime aktivieren
alter publication supabase_realtime add table customers;
alter publication supabase_realtime add table employees;
