# VoiceOrder Dashboard

Real-time order management dashboard for Swadeshi Plaza of Frisco. Built with Next.js 14, Supabase Realtime, and Tailwind CSS.

## Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/login` | Public | Email/password login |
| `/dashboard` | Protected | Live order management |
| `/kitchen` | Public | Kitchen display tablet view |

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Set environment variables
cp .env.local.example .env.local
# Fill in your values

# 3. Run dev server
npm run dev
# → http://localhost:3000
```

## Environment Variables

| Variable | Where to find |
|----------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon key |
| `NEXT_PUBLIC_BACKEND_URL` | Your Railway backend URL |

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import repo
3. Add the three environment variables in the Vercel dashboard
4. Click **Deploy**
5. Your dashboard will be live at `https://your-project.vercel.app`

## Create a Login User in Supabase

```
Supabase Dashboard → Authentication → Users → Add User
Email: your@email.com
Password: your-password
```

## Kitchen Tablet Setup

Navigate to `/kitchen` on any tablet — no login required.
Bookmark it and set the browser to fullscreen (F11 or kiosk mode).
The display auto-updates and beeps on new orders.
