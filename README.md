# 💰 Daily Expense Tracker

A full-stack expense tracker built with **React + Vite + Tailwind CSS + Supabase**.

## Features
- 📱 Mobile OTP login (no password needed)
- ➕ Add / delete expenses with category, date, payment mode
- 📊 Daily bar chart + pie chart by category + 6-month trend
- 🎯 Per-category budget tracker with live progress bars
- 🔍 Search & filter expenses
- 🔒 Row-level security — each user sees only their own data

---

## 1. Supabase Setup

1. Create a project at https://supabase.com
2. Go to **SQL Editor** and run:

```sql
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

alter table expenses enable row level security;
alter table budgets   enable row level security;

create policy "Users manage own expenses"
  on expenses for all using (auth.uid() = user_id);

create policy "Users manage own budgets"
  on budgets for all using (auth.uid() = user_id);
```

3. Go to **Auth → Providers → Phone** and enable it. Configure Twilio (or use test OTPs).
4. Copy your `Project URL` and `anon public` key from **Settings → API**.

---

## 2. Local Development

```bash
cp .env.example .env
# Fill in your Supabase URL and anon key in .env

npm install
npm run dev
```

Open http://localhost:5173

---

## 3. Deploy to Vercel

```bash
npm install -g vercel
vercel
# Add env vars: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
vercel --prod
```

Or via Vercel dashboard: Import GitHub repo → add env vars → Deploy.

---

## Stack
| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Backend | Supabase (Postgres + Auth) |
| Auth | Phone OTP via Supabase + Twilio |
| Deploy | Vercel (frontend) |
