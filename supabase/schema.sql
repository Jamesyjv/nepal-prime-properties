-- ====================================================================
-- NEPAL PRIME PROPERTIES - SUPABASE DATABASE SCHEMA & POLICIES
-- ====================================================================

-- 1. Enable pgcrypto for UUID generation
create extension if not exists "pgcrypto";

-- 2. Team Settings Table (Single row for Team Access Code & limits)
create table if not exists public.team_settings (
  id uuid primary key default gen_random_uuid(),
  team_access_code text not null default 'PRIME2026',
  max_users integer not null default 5,
  updated_at timestamptz default now(),
  updated_by uuid
);

-- Seed initial team settings if empty
insert into public.team_settings (team_access_code, max_users)
select 'PRIME2026', 5
where not exists (select 1 from public.team_settings);

-- 3. Profiles Table (Linked to Supabase Auth Users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role text not null check (role in ('admin', 'member')) default 'member',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Clients Table (Buyers & Owners)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  type text not null check (type in ('Owner', 'Buyer')),
  budget numeric,
  lead_source text not null check (lead_source in ('Facebook', 'Referral', 'Walk-in', 'Broker', 'Other')) default 'Walk-in',
  assigned_to uuid references public.profiles(id) on delete set null,
  next_follow_up date,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. Properties Table
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  code text,
  title text not null,
  type text not null check (type in ('Land', 'House', 'Residential', 'Apartment', 'Commercial')),
  purpose text not null default 'Sale' check (purpose in ('Sale', 'Lease')),
  municipality text not null,
  ward text not null,
  kitta_number text not null,
  area_unit text not null default 'rapd' check (area_unit in ('rapd', 'sqft')),
  area_ropani numeric default 0,
  area_aana numeric default 0,
  area_paisa numeric default 0,
  area_daam numeric default 0,
  area_sqft numeric default 0,
  road_width text not null,
  facing text not null,
  asking_price numeric not null,
  owner_id uuid references public.clients(id) on delete set null,
  owner_name text,
  owner_phone text,
  owner_alternate_phone text,
  lalpurja_status text not null default 'Available',
  notes text,
  status text not null default 'Available' check (status in ('Available', 'In Progress', 'Sold')),
  google_maps_link text,
  photos text[] default '{}',
  photo_links text,
  video_link text,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. Deals Pipeline Table
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.clients(id) on delete cascade,
  stage text not null default 'Inquiry' check (stage in ('Inquiry', 'Site Visit', 'Negotiation', 'Token Received', 'Agreement Signed', 'Lalpurja Transfer', 'Closed', 'Cancelled')),
  agreed_price numeric not null default 0,
  token_amount numeric not null default 0,
  commission_percent numeric not null default 2.0,
  commission_amount numeric not null default 0,
  commission_splits jsonb default '[]'::jsonb,
  closing_member_id uuid references public.profiles(id) on delete set null,
  checklist jsonb default '{"lalpurja_copy": false, "citizenship_copy": false, "tax_clearance": false, "trace_map": false, "agreement": false}'::jsonb,
  document_photos text[] default '{}',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 7. Expenses & Financial Transactions Table
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  amount numeric not null,
  date date not null default current_date,
  note text not null,
  type text not null default 'expense' check (type in ('income', 'expense')),
  account text not null default 'company' check (account in ('company', 'personal')),
  payment_method text default 'Bank Transfer',
  deal_id uuid references public.deals(id) on delete set null,
  deal_title text,
  is_automated boolean default false,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 8. Activity Log Table (Append-only: No Edit, No Delete)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  user_name text not null,
  action text not null check (action in ('create', 'edit', 'delete', 'status_change')),
  record_type text not null,
  record_id text not null,
  record_name text not null,
  changes jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 9. Weekly Schedules Table
create table if not exists public.weekly_schedules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  day text not null check (day in ('Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday')),
  date date,
  time text,
  category text not null default 'site_visit',
  assigned_to text,
  assigned_to_name text,
  property_id uuid references public.properties(id) on delete set null,
  property_code text,
  property_title text,
  client_id uuid references public.clients(id) on delete set null,
  client_name text,
  location text,
  notes text,
  completed boolean default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  week_cycle_id text not null,
  created_by text not null default 'admin',
  created_by_name text default 'Admin',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Only logged-in (authenticated) users can read or write data.
-- ====================================================================

alter table public.team_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.properties enable row level security;
alter table public.deals enable row level security;
alter table public.expenses enable row level security;
alter table public.activity_logs enable row level security;
alter table public.weekly_schedules enable row level security;

-- team_settings policies
create policy "Authenticated users can read team settings"
  on public.team_settings for select to authenticated using (true);

create policy "Admins can update team settings"
  on public.team_settings for update to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- profiles policies
create policy "Authenticated users can read all profiles"
  on public.profiles for select to authenticated using (true);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated using (id = auth.uid());

create policy "Admins can update any profile"
  on public.profiles for update to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

create policy "Admins can delete member profiles"
  on public.profiles for delete to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- clients policies
create policy "Authenticated users can read clients"
  on public.clients for select to authenticated using (true);

create policy "Authenticated users can insert clients"
  on public.clients for insert to authenticated with check (true);

create policy "Authenticated users can update clients"
  on public.clients for update to authenticated using (true);

create policy "Authenticated users can delete clients"
  on public.clients for delete to authenticated using (true);

-- properties policies
create policy "Authenticated users can read properties"
  on public.properties for select to authenticated using (true);

create policy "Authenticated users can insert properties"
  on public.properties for insert to authenticated with check (true);

create policy "Authenticated users can update properties"
  on public.properties for update to authenticated using (true);

create policy "Authenticated users can delete properties"
  on public.properties for delete to authenticated using (true);

-- deals policies
create policy "Authenticated users can read deals"
  on public.deals for select to authenticated using (true);

create policy "Authenticated users can insert deals"
  on public.deals for insert to authenticated with check (true);

create policy "Authenticated users can update deals"
  on public.deals for update to authenticated using (true);

create policy "Authenticated users can delete deals"
  on public.deals for delete to authenticated using (true);

-- expenses policies
create policy "Authenticated users can read expenses"
  on public.expenses for select to authenticated using (true);

create policy "Authenticated users can insert expenses"
  on public.expenses for insert to authenticated with check (true);

create policy "Authenticated users can update expenses"
  on public.expenses for update to authenticated using (true);

create policy "Authenticated users can delete expenses"
  on public.expenses for delete to authenticated using (true);

-- activity_logs policies (STRICT: SELECT and INSERT only. NO UPDATE, NO DELETE!)
create policy "Authenticated users can read activity logs"
  on public.activity_logs for select to authenticated using (true);

create policy "Authenticated users can insert activity logs"
  on public.activity_logs for insert to authenticated with check (true);

-- weekly_schedules policies
create policy "Authenticated users can read weekly schedules"
  on public.weekly_schedules for select to authenticated using (true);

create policy "Authenticated users can insert weekly schedules"
  on public.weekly_schedules for insert to authenticated with check (true);

create policy "Authenticated users can update weekly schedules"
  on public.weekly_schedules for update to authenticated using (true);

create policy "Authenticated users can delete weekly schedules"
  on public.weekly_schedules for delete to authenticated using (true);

-- ====================================================================
-- STORAGE BUCKET FOR PROPERTY PHOTOS
-- ====================================================================
insert into storage.buckets (id, name, public)
values ('property-photos', 'property-photos', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload property photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'property-photos');

create policy "Public can read property photos"
  on storage.objects for select
  using (bucket_id = 'property-photos');

create policy "Authenticated users can delete property photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'property-photos');
