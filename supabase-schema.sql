-- VentureConnect AI - Supabase Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  role text not null check (role in ('founder', 'investor')),
  created_at timestamptz default now()
);

-- Startups table
create table public.startups (
  id uuid default uuid_generate_v4() primary key,
  founder_id uuid references public.profiles(id) on delete cascade not null,
  startup_name text not null,
  industry text not null,
  problem text not null,
  solution text not null,
  funding_needed numeric not null,
  ai_pitch text,
  ai_score numeric,
  ai_analysis jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.startups enable row level security;

-- Profiles policies
create policy "Users can view all profiles"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Startups policies
create policy "Anyone authenticated can view startups"
  on public.startups for select
  using (auth.role() = 'authenticated');

create policy "Founders can insert their startups"
  on public.startups for insert
  with check (auth.uid() = founder_id);

create policy "Founders can update their own startups"
  on public.startups for update
  using (auth.uid() = founder_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'role', 'founder'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
