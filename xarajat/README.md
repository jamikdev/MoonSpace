# Xarajat — Telegram Mini App Expense Tracker

Mobile-first expense tracker for Uzbek users, built as a Telegram Mini App.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + Tailwind CSS → Vercel |
| Backend | FastAPI → VPS (uvicorn) |
| Database | Supabase (Postgres) |
| Auth | Telegram WebApp `initData` |
| AI Parsing | Claude Haiku |

---

## Project Structure

```
xarajat/
  backend/    FastAPI app
  frontend/   React + Vite app
```

---

## Supabase Setup

Project: **Xarajat** — `https://thnggswlwabjqjugpamv.supabase.co`

The schema is already applied (migration: `create_xarajat_schema`).

Tables: `users`, `transactions`

To get your **Service Role** key (needed for backend):
1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/thnggswlwabjqjugpamv)
2. Settings → API → `service_role` secret key

---

## Backend Setup (VPS)

```bash
cd xarajat/backend

# Install deps
pip install -r requirements.txt

# Create .env from example
cp .env.example .env
# Fill in SUPABASE_KEY (service_role), ANTHROPIC_API_KEY, TELEGRAM_BOT_TOKEN

# Run
uvicorn main:app --host 0.0.0.0 --port 8000

# Or with systemd / screen / pm2 for production
```

### ENV vars

```
SUPABASE_URL=https://thnggswlwabjqjugpamv.supabase.co
SUPABASE_KEY=<service_role key from Supabase dashboard>
ANTHROPIC_API_KEY=sk-ant-...
TELEGRAM_BOT_TOKEN=<from @BotFather>
```

---

## Frontend Setup (Vercel)

```bash
cd xarajat/frontend

npm install

# Local dev (point to local or VPS backend)
cp .env.example .env.local
# Set VITE_API_URL=http://localhost:8000

npm run dev
```

### Deploy to Vercel

1. Import the `xarajat/frontend` folder into Vercel
2. Set environment variable: `VITE_API_URL=https://your-vps-backend.com`
3. Vercel auto-detects Vite — deploy

---

## Telegram Bot Setup

1. Create a bot via [@BotFather](https://t.me/BotFather)
2. Enable Mini Apps → set Web App URL to your Vercel deployment URL
3. Add `TELEGRAM_BOT_TOKEN` to backend `.env`

---

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| POST | `/user/init` | Upsert user, return balance stats |
| POST | `/transaction/spend` | Parse with Claude Haiku, deduct balance |
| POST | `/transaction/profit` | Add income, update balance |
| GET | `/stats/{telegram_id}` | Full stats for dashboard |
| DELETE | `/transaction/{txn_id}` | Delete & reverse balance |
| GET | `/health` | Health check |

---

## Features

- **AI Parsing**: Type `taksi 20k` or `kechki ovqat 35000` — Claude Haiku extracts amount, category, note
- **Overspend Alert**: Orange warning when today > 1.5× 14-day average AND > 50,000 so'm
- **7-Day Chart**: Plain div bars, no chart lib, today turns red if overspending
- **Swipe to Delete**: Touch-based swipe left on transactions
- **Optimistic UI**: Balance updates instantly before server confirms
- **Uzbek UI**: All text in Uzbek
