# Workspace — সুন্দরবন অর্গানিক (Sundarban Organic)

## Overview

Full-stack organic ecommerce website for a Bangladeshi natural products brand. Sells Sundarban honey, ghee, mustard oil, black seed oil, dates, herbal products, and combo packs. Features a public storefront, shopping cart, Cash on Delivery checkout, order tracking, and a complete admin dashboard.

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **Frontend**: React 19 + Vite 7 (port via `$PORT`, served at `/`)
- **API framework**: Express 5 (port 8080, served at `/api/*`)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: cookie-session (session-based, HttpOnly cookies)
- **UI**: shadcn/ui components + TailwindCSS v4
- **State**: TanStack Query v5 + React Context (CartContext, AdminAuthContext)
- **Animations**: Framer Motion
- **Build**: esbuild (server), Vite (frontend)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080)
│   └── organic-store/      # React + Vite frontend (port $PORT)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks + custom fetch
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seeder (run: pnpm --filter @workspace/scripts run seed)
├── pnpm-workspace.yaml
└── replit.md
```

## Key Features

### Public Storefront
- Home page with hero, featured products, categories, testimonials, WhatsApp CTA
- Shop page with category filter sidebar + product grid
- Product detail page with add-to-cart, quantity selector
- Category pages, combo offers page
- Shopping cart (localStorage + React Context)
- Checkout with Cash on Delivery (Dhaka: ৳60, Outside: ৳120, free above ৳1000)
- Order confirmation + order tracking by order ID or phone
- About, Contact, FAQ, Privacy Policy, Refund Policy, Terms pages

### Admin Dashboard (protected by session auth)
- Login at `/admin/login`
- Dashboard with stats cards
- CRUD for Products, Categories, Orders, Testimonials, FAQs, Site Settings
- Image upload for: Product images (multi, drag-and-drop), Category images, Testimonial profile photos, Site logo, Hero banner (via Settings)

## Authentication

- Admin credentials: `admin@sundarbonorganic.com` / `admin123`
- Session stored in HttpOnly cookie via `cookie-session`
- `SESSION_SECRET` env var (defaults to `organic-store-secret-2024`)
- Frontend checks `/api/admin/me` to detect session; redirects to `/admin/login` if 401

## API Proxy

Vite dev server proxies `/api/*` to `http://localhost:8080` so same-origin cookies work in the browser.

## Currency & Delivery

- Currency: BDT with `৳` symbol
- Delivery charge: Dhaka ৳60, Outside Dhaka ৳120
- Free delivery on orders above ৳1000

## Fonts

- Bangla text: Noto Sans Bengali (Google Fonts) — use `.bangla` CSS class
- English: Inter

## Database Schema

Tables: `categories`, `products`, `orders`, `testimonials`, `faqs`, `settings`, `admins`

Seed: `pnpm --filter @workspace/scripts run seed`
DB push: `pnpm --filter @workspace/db run push`

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes in `src/routes/`:
- `products.ts` — GET list/detail, POST/PUT/DELETE (admin)
- `categories.ts` — CRUD
- `orders.ts` — GET list/detail, POST create (public), PUT update status (admin)
- `testimonials.ts` — CRUD
- `faqs.ts` — CRUD
- `settings.ts` — GET/PUT
- `admin.ts` — POST /login, POST /logout, GET /me

### `artifacts/organic-store` (`@workspace/organic-store`)

React + Vite frontend. Pages in `src/pages/`:
- Public: `home.tsx`, `shop.tsx`, `product-detail.tsx`, `category.tsx`, `combo-offers.tsx`, `cart.tsx`, `checkout.tsx`, `order-confirmation.tsx`, `track-order.tsx`, `about.tsx`, `contact.tsx`, `faq.tsx`, `privacy-policy.tsx`, `refund-policy.tsx`, `terms.tsx`
- Admin: `admin/login.tsx`, `admin/dashboard.tsx`, `admin/products.tsx`, `admin/orders.tsx`, `admin/categories.tsx`, `admin/testimonials.tsx`, `admin/faqs.tsx`, `admin/settings.tsx`

Components:
- `layout/Navbar.tsx` — with search, cart badge, Bangla brand name; shows uploaded logo from settings if set
- `layout/Footer.tsx` — with site links and social
- `layout/AdminLayout.tsx` — admin sidebar navigation
- `product/ProductCard.tsx` — product grid card
- `admin/ImageUpload.tsx` — reusable single-image upload (drag-and-drop, preview, progress, remove, replace; max 5MB, JPEG/PNG/WebP/GIF)

Contexts:
- `CartContext.tsx` — cart state + localStorage persistence
- `AdminAuthContext.tsx` — admin session check + ProtectedAdminRoute

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks. Custom fetch at `src/custom-fetch.ts` includes `credentials: "include"` for cookie-based auth.

### `lib/db` (`@workspace/db`)

Drizzle ORM. `src/schema/index.ts` — all table definitions.

### `scripts` (`@workspace/scripts`)

Utility scripts. Seed: `pnpm --filter @workspace/scripts run seed`
