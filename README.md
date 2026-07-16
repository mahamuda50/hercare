# Hercare

Blood donor matching platform for Bangladesh — **vanilla HTML/CSS/JS** frontend with **Supabase** (Postgres + Auth + RLS).

## Stack

| Layer | Technology |
|--------|------------|
| Frontend | Static HTML pages + Tailwind CDN + ES modules |
| Backend | Supabase (database, auth, row-level security) |
| Admin | Supabase email/password auth + `profiles.role = 'admin'` |

## Quick start

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the migration:  
   `supabase/migrations/001_initial_schema.sql`
3. Copy **Project URL** and **anon key** from **Settings → API**.

### 2. Frontend config

```bash
cp js/config.example.js js/config.js
```

Edit `js/config.js` with your Supabase URL and anon key.

### 3. Create an admin user

1. In Supabase **Authentication → Users**, create a user (email + password).
2. In **SQL Editor**, promote that user (see `supabase/SETUP_ADMIN.sql`):

```sql
update public.profiles
set role = 'admin'
where id = '<your-auth-user-uuid>';
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Public site: `/index.html`, `/register.html`, `/donors.html`, etc.
- Admin: `/admin/login.html`

## Project structure

```
├── index.html              # Home
├── register.html           # Donor registration
├── donors.html             # Find approved donors
├── donation-request.html   # Financial assistance requests
├── doctors.html / hospitals.html / contact.html
├── admin/                  # Admin panel pages
├── js/
│   ├── config.js           # Supabase credentials (gitignored)
│   ├── api.js              # Data access layer
│   ├── auth.js             # Admin authentication
│   └── layout.js           # Shared navbar/footer
└── supabase/migrations/    # Database schema + RLS
```

## Features

- **Donors**: Public registration (pending approval), searchable approved donor list
- **Donation requests**: Financial/medical assistance workflow with admin approval
- **Doctors & hospitals**: Public directories with admin CRUD
- **Settings**: Central contact phone for doctors
- **Contact form**: Messages stored in Supabase

## Security

- Row Level Security on all tables
- Public users can only read **approved** donors and insert new pending records
- Admin operations require authenticated user with `profiles.role = 'admin'`
- Never commit `js/config.js` or service role keys to git

## Legacy code

The previous **React + Vite + Firebase + Express** implementation remains in `pages/`, `components/`, `services/`, and `server/` for reference but is **no longer used**. You can remove those folders after migrating data to Supabase.

## Deploy

Host as static files (Vercel, Netlify, GitHub Pages, etc.). Ensure `js/config.js` is set via your host's environment or build step. Only the **anon** key belongs in the browser.
