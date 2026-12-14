# Implementation Plan: Daraz-style E-commerce (built following ECC)

> Written first, per ECC `agents/planner.md` (plan → build → self-review).
> ECC skills applied are named beside each decision.

## Overview
A Daraz-like Bangladeshi e-commerce site: storefront (search, categories,
flash sale, product grid/detail, cart, checkout with Cash on Delivery +
bKash), user accounts in a database, and a separate protected `/admin`
panel (stats, product CRUD, orders, users). Next.js App Router +
TypeScript + Tailwind, Prisma ORM, deployable on Vercel free tier.

## Requirements
- Storefront: header search, category nav, hero, flash-sale countdown,
  product grid (৳ BDT), product detail, cart, checkout, confirmation
- Auth: signup/login, bcrypt-hashed passwords, JWT in httpOnly cookie
- DB: Prisma; local SQLite fallback (zero setup), Postgres (Neon/Vercel)
  in production via `DATABASE_URL`
- Admin: `/admin` only for role=ADMIN; stats, product CRUD, order status,
  user list
- No secrets in code; `.env.example` documents every variable
- `npm run build` passes; flows verified end to end locally

## Architecture Changes (ECC skill → decision)
- `skills/frontend-patterns` → Server Components for data pages, small
  Client Components only for interactivity (cart, countdown, forms);
  composition (Header, ProductCard, PriceTag); controlled forms with
  validation; cart state in Context + localStorage (never the auth token)
- `skills/backend-patterns` → repository/service split: `lib/db.ts`
  (Prisma singleton), `lib/services/*` business logic, thin route handlers;
  auth middleware helper `requireUser` / `requireAdmin`
- `skills/api-design` → plural resource URLs (`/api/products`,
  `/api/orders`, `/api/admin/products`), semantic status codes
  (201/400/401/403/404/409), `{ data }` / `{ error: { code, message } }`
- `skills/security-review` → zod validation on every input, bcrypt,
  JWT only in httpOnly + SameSite cookie, role check before every admin
  operation, server-side price recomputation at checkout (never trust
  client totals), env-only secrets, security headers in `next.config.ts`
- `skills/coding-standards` → descriptive names, immutability (spread),
  KISS/DRY, explicit error handling
- `skills/dashboard-builder` → admin dashboard answers operator questions
  (revenue? pending orders? low stock? recent orders?) — no vanity panels
- `skills/database-migrations` → Prisma schema as source of truth;
  `prisma db push` for first deploy, migrations documented for later;
  seed is separate from schema (idempotent upserts)

## Implementation Steps
### Phase 1: Foundation
1. `package.json`, tsconfig, Tailwind v4, `next.config.ts` (security headers)
2. `prisma/schema.prisma` (sqlite) + `prisma/schema.postgres.prisma`;
   `scripts/prepare-db.mjs` picks provider from `DATABASE_URL`
3. `lib/db.ts`, `lib/auth.ts` (jose JWT + cookie), `lib/validation.ts` (zod)
4. `prisma/seed.mjs` — admin user + demo products (idempotent)

### Phase 2: Storefront
5. `components/Header.tsx`, `ProductCard.tsx`, `FlashSale.tsx`, cart context
6. Pages: `/`, `/products/[slug]`, `/search`, `/cart`, `/checkout`,
   `/order/[id]`, `/login`, `/signup`, `/account`
7. APIs: `/api/products`, `/api/orders`, `/api/auth/*`

### Phase 3: Admin
8. `app/admin/layout.tsx` (role guard), dashboard, products CRUD,
   orders + status, users; `/api/admin/*` with `requireAdmin`

### Phase 4: Verify (ECC code-reviewer pass)
9. `npm run build`; run server; curl-test: home, product, signup, login,
   checkout creates order, admin login + add product → visible on
   storefront, non-admin blocked from `/admin`
10. Self-review against security-review checklist; git init + commit

## Risks & Mitigations
- Prisma provider differs local vs Vercel → `prepare-db.mjs` swaps schema
  by `DATABASE_URL` prefix before `prisma generate` in the build script
- Vercel filesystem is read-only → SQLite only for local dev; production
  must set a Postgres `DATABASE_URL` (documented in README)
- Default admin password → seeded from env, README warns to change it

## Success Criteria
- [ ] Build passes; all curl flow tests pass
- [ ] Admin unreachable without admin login
- [ ] Repo is git-initialised, Vercel-ready, no secrets committed
