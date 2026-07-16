-- HemoCare Hub BD — Supabase schema

create extension if not exists "pgcrypto";

-- Admin profiles (link Supabase Auth users to admin role)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Donors
create table public.donors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age integer not null check (age >= 18 and age <= 65),
  gender text not null check (gender in ('Male', 'Female', 'Other')),
  blood_group text not null,
  phone text not null,
  address text not null,
  last_donation_date date,
  is_available_for_emergency boolean not null default false,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Doctors
create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialist text not null,
  hospital text not null,
  phone text not null,
  image text,
  use_central_contact boolean not null default false,
  created_at timestamptz not null default now()
);

-- Hospitals
create table public.hospitals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  services text[] not null default '{}',
  phone text not null,
  image text,
  created_at timestamptz not null default now()
);

-- Financial donation requests
create table public.donation_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  mobile_number text not null,
  description text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Contact form messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Singleton settings row
create table public.settings (
  id integer primary key default 1 check (id = 1),
  central_phone text not null default '',
  use_central_phone boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.donors enable row level security;
alter table public.doctors enable row level security;
alter table public.hospitals enable row level security;
alter table public.donation_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.settings enable row level security;

-- Profiles: users read own row; admins read all
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

-- Donors
create policy "donors_select_approved" on public.donors
  for select using (is_approved = true or public.is_admin());

create policy "donors_insert_public" on public.donors
  for insert with check (is_approved = false);

create policy "donors_admin_all" on public.donors
  for all using (public.is_admin()) with check (public.is_admin());

-- Doctors & hospitals: public read, admin write
create policy "doctors_select_public" on public.doctors
  for select using (true);

create policy "doctors_admin_all" on public.doctors
  for all using (public.is_admin()) with check (public.is_admin());

create policy "hospitals_select_public" on public.hospitals
  for select using (true);

create policy "hospitals_admin_all" on public.hospitals
  for all using (public.is_admin()) with check (public.is_admin());

-- Donation requests
create policy "donation_requests_insert_public" on public.donation_requests
  for insert with check (is_approved = false);

create policy "donation_requests_admin_all" on public.donation_requests
  for all using (public.is_admin()) with check (public.is_admin());

-- Contact messages
create policy "contact_insert_public" on public.contact_messages
  for insert with check (true);

create policy "contact_admin_select" on public.contact_messages
  for select using (public.is_admin());

-- Settings
create policy "settings_select_public" on public.settings
  for select using (true);

create policy "settings_admin_update" on public.settings
  for update using (public.is_admin()) with check (public.is_admin());

-- Seed doctors & hospitals
insert into public.doctors (name, specialist, hospital, phone, image) values
  ('Dr. Sarah Ahmed', 'Cardiologist', 'Dhaka Medical College', '+880 1711-000000', 'https://picsum.photos/100/100?random=1'),
  ('Dr. Rafiqul Islam', 'Neurologist', 'Square Hospital', '+880 1711-111111', 'https://picsum.photos/100/100?random=2'),
  ('Dr. Anika Tabassum', 'Hematologist', 'Evercare Hospital', '+880 1711-222222', 'https://picsum.photos/100/100?random=3'),
  ('Dr. Kamal Hossain', 'Pediatrician', 'Bangladesh Shishu Hospital', '+880 1711-333333', 'https://picsum.photos/100/100?random=4');

insert into public.hospitals (name, address, services, phone, image) values
  ('Square Hospital', '18/F, Bir Uttam Qazi Nuruzzaman Sarak, Dhaka', array['ICU', 'Emergency', 'Blood Bank'], '10616', 'https://picsum.photos/200/150?random=5'),
  ('Dhaka Medical College', 'Secretariat Rd, Dhaka 1000', array['General Medicine', 'Surgery', 'Burn Unit'], '02-55165088', 'https://picsum.photos/200/150?random=6'),
  ('Evercare Hospital', 'Plot 81, Block E, Bashundhara R/A, Dhaka', array['Cardiology', 'Neurosurgery', 'Oncology'], '10678', 'https://picsum.photos/200/150?random=7');
