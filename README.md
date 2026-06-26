# Marketstead — Multi-Vendor E-Commerce Marketplace

A full-stack marketplace built with **Next.js 14**, **PostgreSQL** (via Prisma),
**Stripe Connect**, **Elasticsearch**, and an **AI-powered semantic search**
fallback using OpenAI embeddings. Customers buy from multiple independent
vendors in one cart; vendors get their own Stripe payouts and an analytics
dashboard; admins see platform-wide stats.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | PostgreSQL via Prisma ORM |
| Search | Elasticsearch (full-text/fuzzy) + OpenAI embeddings (semantic fallback) |
| Payments | Stripe Connect (Express accounts, separate charges + transfers) |
| Auth | NextAuth (credentials, JWT sessions, role-based) |
| Infra | Docker Compose (Postgres + Elasticsearch + app) |

---

## 1. Tools to install

- **Node.js LTS** (v20+) — https://nodejs.org
- **Docker Desktop** — https://www.docker.com/products/docker-desktop
  (runs Postgres and Elasticsearch locally without installing either by hand)
- A **Stripe account** (free) — https://dashboard.stripe.com/register
  — you only need *test mode* keys, no real money involved
- (Optional) **Stripe CLI** to receive webhooks locally — https://stripe.com/docs/stripe-cli
- (Optional) An **OpenAI API key** for AI semantic search — https://platform.openai.com/api-keys
  — without this, search still works (Elasticsearch + keyword fallback), it just
  won't catch queries with no literal keyword overlap

## 2. Configure environment variables

```bash
cp .env.example .env
```

Then edit `.env` and fill in:
- `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` — from your Stripe dashboard (test mode)
- `STRIPE_WEBHOOK_SECRET` — see step 5 below
- `OPENAI_API_KEY` — optional, for AI semantic search
- `NEXTAUTH_SECRET` — any random string

`DATABASE_URL` and `ELASTICSEARCH_URL` are already pre-filled to match the
Docker Compose services below — no changes needed for local development.

**Important:** Stripe Connect must be enabled on your Stripe account (Dashboard →
Connect → Get started). It's free to enable in test mode.

## 3. Start Postgres + Elasticsearch

```bash
npm run docker:up
```

This starts Postgres and Elasticsearch in the background via Docker Compose.
Leave them running while you develop. Stop them anytime with `npm run docker:down`.

## 4. Install dependencies and set up the database

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
```

(`npm run setup` does all of the above plus `docker:up` in one command.)

## 5. Forward Stripe webhooks (required for payments to confirm)

In a separate terminal:

```bash
npm run stripe:listen
```

This prints a webhook signing secret like `whsec_...` — copy it into
`STRIPE_WEBHOOK_SECRET` in your `.env`, then restart `npm run dev`.

Without this running, Stripe Checkout will still take payment, but the order
will stay `PENDING` forever because the app never finds out it was paid.

## 6. Run the app

```bash
npm run dev
```

Visit **http://localhost:3000**.

### Demo accounts (password: `password123`)

| Role | Email |
|---|---|
| Admin | admin@marketplace.com |
| Vendor | vendor1@marketplace.com |
| Vendor | vendor2@marketplace.com |
| Customer | customer@marketplace.com |

### Test card for Stripe Checkout
```
4242 4242 4242 4242 — any future expiry, any CVC, any ZIP
```

### Vendor payouts
A vendor must click **"Connect with Stripe"** on their dashboard and complete
Stripe's onboarding (test mode, so you can use Stripe's auto-filled test data)
before they can receive transfers. Until they do, their share of any sale is
recorded as `AWAITING_VENDOR_CONNECT` and paid out once they connect.

---

## Running everything in Docker (alternative to local dev)

```bash
docker compose up --build
```

This builds and runs Postgres, Elasticsearch, *and* the Next.js app itself in
containers. Set your Stripe/OpenAI keys as environment variables before running
(see `docker-compose.yml` — it reads them from your shell or a `.env` file in
the project root).

---

## How search works

1. **Elasticsearch** is tried first — fast fuzzy/full-text matching across
   product name, description, category, and vendor name.
2. If Elasticsearch finds nothing (e.g. a query like *"cozy winter gift"* that
   shares no literal words with any product), the app falls back to **AI
   semantic search**: every product has an OpenAI embedding generated when
   it's created, and the query is embedded and compared by cosine similarity.
3. If neither is available (no `OPENAI_API_KEY`, Elasticsearch down), it falls
   back to a plain database substring search so the app never breaks.

## How payments work

This uses Stripe Connect's **separate charges and transfers** model, which is
the standard pattern for multi-vendor marketplaces:

1. Customer pays the **full cart total** to the platform's Stripe account via
   Stripe Checkout (one charge, regardless of how many vendors are in the cart).
2. A Stripe webhook (`checkout.session.completed`) confirms the payment,
   marks the order `PAID`, and decrements inventory.
3. The platform then creates a **Stripe Transfer** to each vendor's connected
   account for their share of the order, minus the platform fee
   (`PLATFORM_FEE_PERCENT` in `.env`, default 10%).

## Project structure

```
app/                 Next.js App Router pages and API routes
  api/checkout/        Creates the order + Stripe Checkout Session
  api/webhooks/stripe/  Confirms payment, decrements inventory, creates vendor transfers
  api/search/           Elasticsearch + AI semantic search
  api/vendors/connect/  Stripe Connect onboarding for vendors
lib/
  stripe.ts             Stripe client
  elasticsearch.ts      Elasticsearch client + indexing helpers
  embeddings.ts         OpenAI embeddings + cosine similarity for semantic search
  search.ts             Shared search logic (ES → AI → fallback)
prisma/schema.prisma   PostgreSQL schema (orders, transfers, vendors, products, embeddings)
docker-compose.yml     Postgres + Elasticsearch + app
Dockerfile             Production build for the Next.js app
```

## Notes

- This is a portfolio/learning project with seed data — there is no real GMV,
  real users, or production traffic. Describe it accurately as a demo/personal
  project when sharing it.
- To go to production: swap `NODE_ENV`, use Stripe **live** keys, run
  `npx prisma migrate deploy` instead of `db push`, and deploy Postgres/Elasticsearch
  to managed services (e.g. Neon/RDS for Postgres, Elastic Cloud for search).
