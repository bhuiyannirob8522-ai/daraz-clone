# MOUNT — E-commerce Website

MOUNT, a Bangladeshi e-commerce site (originally built Daraz-style, now rebranded) built with **Next.js (App Router) +
TypeScript + Tailwind CSS + Prisma**, following the ECC toolkit workflows
(plan-first, frontend/backend patterns, API design, security review).

## Features

**Storefront**
- Header with search, category navigation, hero banner
- ⚡ Flash Sale section with live countdown
- Product grid + product detail pages (prices in ৳ BDT)
- Cart, checkout (Cash on Delivery only), order confirmation
- Sign up / log in, "My Orders" account page

**Admin panel** (`/admin`, separate and protected)
- Dashboard: revenue, orders, pending orders, low-stock alerts
- Product management: add / edit / delete products
- Order management: view orders, update status
- User list

**Database & auth**
- Users, products, orders stored via Prisma
- Passwords hashed with bcrypt; session is a JWT in an httpOnly cookie
- Local development uses SQLite (zero setup); production uses hosted
  Postgres (Neon / Vercel Postgres) — the build picks the right Prisma
  schema automatically from `DATABASE_URL`

---

## Run locally

```bash
npm install
cp .env.example .env        # then edit .env (see below)
npm run db:push             # create the database tables
npm run db:seed             # create admin user + demo products
npm run dev                 # http://localhost:3000
```

Local `.env` (SQLite fallback, no account needed):

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="a-long-random-string"     # generate: openssl rand -hex 32
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="change-me-admin-password"
ADMIN_NAME="Admin"
```

### Default admin login

After `npm run db:seed`, log in at `/login` with `ADMIN_EMAIL` /
`ADMIN_PASSWORD` from your `.env`, then open `/admin`.

> ⚠️ **Change the admin password before going live.** Set a strong
> `ADMIN_PASSWORD` in production env vars and re-run the seed, or update
> the user in the database. Never commit a real `.env` file.

---

## Deploy on Vercel (free)

### 1. Create a free Postgres database
SQLite files do not persist on Vercel, so production needs hosted Postgres:

- **Neon (recommended, free):** go to https://neon.tech → sign up →
  create a project → copy the **connection string**
  (`postgresql://...?sslmode=require`).
- Or **Vercel Postgres:** Vercel dashboard → Storage → Create Database →
  Postgres → copy `DATABASE_URL`.

### 2. Push the code to GitHub
```bash
git init
git add .
git commit -m "MOUNT e-commerce"
# create an empty repo on github.com, then:
git remote add origin https://github.com/YOUR-USERNAME/daraz-clone.git
git push -u origin main
```

### 3. Import into Vercel
1. Go to https://vercel.com → **Add New → Project**
2. Import your `daraz-clone` GitHub repository (framework preset: Next.js,
   detected automatically — no build settings to change)
3. Before deploying, add **Environment Variables**:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | your Neon/Vercel Postgres connection string |
   | `JWT_SECRET` | long random string (`openssl rand -hex 32`) |
   | `ADMIN_EMAIL` | your admin email |
   | `ADMIN_PASSWORD` | a strong password (not the example!) |
   | `ADMIN_NAME` | `Admin` |

4. Click **Deploy**.

### 4. Create tables + seed the production database (one time)
From your computer, with the production `DATABASE_URL`:

```bash
DATABASE_URL="postgresql://...your-neon-url..." npm run db:push
DATABASE_URL="postgresql://...your-neon-url..." \
ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="your-strong-password" \
  npm run db:seed
```

Then open your Vercel URL, log in as admin, and open `/admin` to add
real products. (The seed is idempotent — safe to re-run.)

> Schema changes later: edit `prisma/schema.prisma` **and**
> `prisma/schema.postgres.prisma` the same way, then run
> `npm run db:push` (or use `prisma migrate` for versioned migrations).

---

## Project structure

```
app/            Pages (storefront, account, admin) + API routes
components/     Header, ProductCard, cart, forms
lib/            db (Prisma), auth (JWT cookie), validation (zod),
                services/ (business logic), api helpers
prisma/         schema.prisma (SQLite), schema.postgres.prisma, seed.mjs
scripts/        prepare-db.mjs — picks DB provider from DATABASE_URL
PLAN.md         ECC planner-style implementation plan
```

## Security notes
- No secrets in code — everything comes from environment variables
- Passwords bcrypt-hashed; JWT only in an httpOnly, SameSite cookie
- Every API input validated with zod; admin APIs re-check the ADMIN role
- Checkout totals recomputed server-side from database prices
