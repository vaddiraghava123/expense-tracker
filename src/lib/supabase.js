import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase project values
// from: https://supabase.com/dashboard → Settings → API
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

/*
─────────────────────────────────────────────
  RUN THIS SQL IN SUPABASE → SQL EDITOR
─────────────────────────────────────────────

create table if not exists expenses (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users not null,
  description text not null,
  amount      numeric(12,2) not null,
  category    text not null,
  date        date not null,
  payment     text not null default 'UPI',
  created_at  timestamptz default now()
);

create table if not exists budgets (
  id       uuid default gen_random_uuid() primary key,
  user_id  uuid references auth.users not null,
  category text not null,
  amount   numeric(12,2) not null,
  unique(user_id, category)
);

-- Row Level Security
alter table expenses enable row level security;
alter table budgets   enable row level security;

create policy "Users manage own expenses"
  on expenses for all using (auth.uid() = user_id);

create policy "Users manage own budgets"
  on budgets for all using (auth.uid() = user_id);
*/
