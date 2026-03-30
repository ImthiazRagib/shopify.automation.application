# QuickDropX — Shopify Frontend

A Shopify embedded app built with **React Router v7**, **TypeScript**, and **Shopify Polaris**. It integrates with Shopify's Admin API and an external QuickDropX backend for product management and synchronisation.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Routes & Pages](#routes--pages)
- [Component Library](#component-library)
- [Authentication Flow](#authentication-flow)
- [Data Flow & Workflow](#data-flow--workflow)
- [Webhooks](#webhooks)
- [Environment Variables](#environment-variables)
- [Running Locally (Manual)](#running-locally-manual)
- [Running with Docker](#running-with-docker)
- [Database Operations](#database-operations)
- [Shopify CLI Commands](#shopify-cli-commands)
- [Troubleshooting](#troubleshooting)

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React Router (SSR) | 7.9.3 |
| UI Library | React | 18.3.1 |
| Language | TypeScript | Strict mode |
| Build Tool | Vite | 6.x |
| UI Components | Shopify Polaris | 13.9.5 |
| Embedded App | Shopify App Bridge React | 4.2.4 |
| Shopify Adapter | `@shopify/shopify-app-react-router` | 1.0.0 |
| Styling | Tailwind CSS | 4.x |
| ORM | Prisma | 6.16.3 |
| Database | SQLite (dev) | — |
| HTTP Client | Axios | 1.12.2 |
| Forms | Formik + Yup | 2.4.6 / 1.7.1 |
| Charts | Nivo Line | 0.99.0 |
| Cookies | universal-cookie | 8.0.1 |
| Runtime | Node.js | ≥ 20.10 |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Shopify Admin                        │
│              (Embedded via App Bridge)                  │
└────────────────────────┬────────────────────────────────┘
                         │ OAuth / Session
                         ▼
┌─────────────────────────────────────────────────────────┐
│              React Router v7 App (SSR)                  │
│                                                         │
│  ┌─────────────┐   ┌──────────────┐  ┌──────────────┐  │
│  │   Routes    │   │  Loaders /   │  │  Shopify     │  │
│  │  (pages)    │──▶│  Actions     │──▶  Admin API   │  │
│  └─────────────┘   └──────┬───────┘  │  (GraphQL)   │  │
│                           │          └──────────────┘  │
│  ┌─────────────┐          │                            │
│  │  Polaris +  │          ▼                            │
│  │  Tailwind   │   ┌──────────────┐                   │
│  │  Components │   │   External   │                   │
│  └─────────────┘   │   Backend    │                   │
│                    │  (REST API)  │                   │
│  ┌─────────────┐   └──────────────┘                   │
│  │   Prisma    │                                       │
│  │  (SQLite)   │  Session storage                      │
│  └─────────────┘                                       │
└─────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

- **SSR by default** — all data fetching happens in loaders on the server before the page renders.
- **File-based routing** — routes are discovered automatically by `@react-router/fs-routes` via `flatRoutes()`.
- **Session storage in SQLite** — Shopify OAuth sessions are persisted via `PrismaSessionStorage`.
- **Dual auth** — Shopify OAuth handles embedded-app auth; a separate cookie-based token handles QuickDropX platform auth.
- **Server-only files** — any file with `.server.ts` runs exclusively on the server and must never be imported from client components.

---

## Project Structure

```
shopify.polarize.frontend/
│
├── app/
│   ├── routes/                  # File-based page routes
│   │   ├── app.tsx              # Protected layout (auth wrapper)
│   │   ├── app._index.tsx       # Dashboard — /app
│   │   ├── app.products.tsx     # Products table — /app/products
│   │   ├── app.shop.tsx         # Shop details — /app/shop
│   │   ├── app.drafts.tsx       # Draft products — /app/drafts
│   │   ├── app.marketplace.tsx  # Marketplace (Coming Soon) — /app/marketplace
│   │   ├── app.additional.tsx   # Additional settings — /app/additional
│   │   ├── auth.$.tsx           # OAuth callback handler — /auth/*
│   │   ├── auth.login/          # Login form — /auth/login
│   │   ├── webhooks.app.uninstalled.tsx
│   │   ├── webhooks.app.scopes_update.tsx
│   │   ├── api/
│   │   │   ├── shop-info.ts     # Backend integration helper (OAuth store)
│   │   │   └── products.api.ts  # Backend integration helper (products)
│   │   └── _index/
│   │       └── route.tsx        # Public landing page — /
│   │
│   ├── components/
│   │   ├── ui/                  # Generic reusable UI components
│   │   ├── tabs/                # Product detail tab components
│   │   ├── auth/                # Auth gate & protected route
│   │   ├── dashboard/           # Dashboard content
│   │   ├── Table.tsx            # Data table (sort, pagination, badges)
│   │   ├── Analytics.tsx        # Metrics + chart
│   │   ├── NivoChart.tsx        # Line chart
│   │   ├── ProductTab.tsx       # Product form
│   │   └── ...
│   │
│   ├── services/                # API service layer (Axios calls)
│   │   ├── store.api.ts
│   │   ├── products.api.ts
│   │   └── dashboard.api.ts
│   │
│   ├── utils/
│   │   ├── apiClient.ts         # Axios instance with interceptors
│   │   ├── cn.ts                # clsx + tailwind-merge utility
│   │   ├── storage.ts           # Cookie / session helpers
│   │   ├── constants.ts         # Shared constants
│   │   ├── helper.ts            # Misc helpers (truncate, transform)
│   │   ├── toast.ts             # Toast notification helpers
│   │   ├── getShopifyRedirectUrl.ts
│   │   └── hooks/
│   │       ├── useTableDrag.ts  # Horizontal drag-scroll for tables
│   │       ├── useQuickDropXAuth.ts
│   │       └── newWindowOpen.tsx
│   │
│   ├── context/
│   │   └── StoreContext.tsx     # Global store/shop context
│   │
│   ├── types/                   # Shared TypeScript types
│   │   ├── products.ts
│   │   ├── dashboard.ts
│   │   └── categories.ts
│   │
│   ├── validations/             # Yup validation schemas
│   │   ├── auth/schema.ts
│   │   └── product/schema.ts
│   │
│   ├── data/                    # Mock / seed data
│   │   ├── products.ts
│   │   ├── draftProducts.ts
│   │   └── dashboard.ts
│   │
│   ├── api/
│   │   └── ApiEndpoints.ts      # Centralised API endpoint constants
│   │
│   ├── assets/
│   │   ├── svgs/Logo.tsx
│   │   └── data/productsData.ts
│   │
│   ├── root.tsx                 # App shell / global providers
│   ├── entry.server.tsx         # Server entry point
│   ├── routes.ts                # Route discovery config
│   ├── shopify.server.ts        # Shopify auth configuration (server-only)
│   ├── db.server.ts             # Prisma client singleton (server-only)
│   └── index.css                # Global styles + CSS variables
│
├── prisma/
│   ├── schema.prisma            # Database schema
│   └── migrations/              # SQL migration history
│
├── shopify.app.toml             # Shopify app config (scopes, webhooks, URLs)
├── shopify.web.toml             # Web server commands for Shopify CLI
├── vite.config.ts               # Vite build + HMR config
├── tsconfig.json                # TypeScript config (strict)
├── Dockerfile                   # Container build
├── .env.example                 # Environment variable template
└── package.json
```

---

## Routes & Pages

| URL | Route file | Description |
|---|---|---|
| `/` | `_index/route.tsx` | Public landing page |
| `/auth/login` | `auth.login/route.tsx` | Shop login form |
| `/auth/*` | `auth.$.tsx` | OAuth callback handler |
| `/app` | `app._index.tsx` | Dashboard with analytics |
| `/app/products` | `app.products.tsx` | Products data table |
| `/app/shop` | `app.shop.tsx` | Shop details & product sync |
| `/app/drafts` | `app.drafts.tsx` | Draft products management |
| `/app/marketplace` | `app.marketplace.tsx` | Marketplace (Coming Soon) |
| `/app/additional` | `app.additional.tsx` | Additional settings |
| `/webhooks/app/uninstalled` | `webhooks.app.uninstalled.tsx` | App uninstall webhook |
| `/webhooks/app/scopes_update` | `webhooks.app.scopes_update.tsx` | Scopes update webhook |

---

## Component Library

### UI Components (`app/components/ui/`)

| Component | Purpose |
|---|---|
| `GlobalInput.tsx` | Formik-integrated input with validation, password toggle, clear |
| `GlobalButton.tsx` | Styled button |
| `TextField.tsx` | Text field with Formik integration |
| `GlobalSwitch.tsx` | Toggle switch |
| `SummaryCard.tsx` | Analytics summary card |
| `ErrorMessage.tsx` | Validation error display |
| `SelectBox.tsx` | Standard select |
| `CategorySelectBox.tsx` | Category-specific select |
| `TagsSelectBox.tsx` | Multi-tag select |
| `GlobalCreatableSelect.tsx` | Creatable react-select |
| `GlobalReactAsyncSelect.tsx` | Async react-select |
| `FormText.tsx` | Form label/helper text |

### Feature Components

| Component | Purpose |
|---|---|
| `Table.tsx` | Full-featured data table (sort, pagination, badges, tooltips) |
| `Analytics.tsx` | Dashboard metrics + chart display |
| `NivoChart.tsx` | Nivo line chart wrapper |
| `ProductTab.tsx` | Product form with policies, monitoring, location |
| `ProductDetail.tsx` | Detailed product view |
| `DraftProductRow.tsx` | Single draft product item |
| `TopSellingProducts.tsx` | Revenue rankings display |
| `TopSellingTags.tsx` | Tag sales display |
| `AppContent.tsx` | App shell navigation layout |
| `QuickDropXAuthGate.tsx` | Platform auth gate component |

### Auth Components (`app/components/auth/`)

| Component | Purpose |
|---|---|
| `ProtectedRoute.tsx` | Wraps routes requiring QuickDropX token |
| `LoginModal.tsx` | Platform login modal |

### Tab Components (`app/components/tabs/`)

`ProductTab.tsx`, `DescriptionTab.tsx`, `ImagesTab.tsx`, `VariantsTab.tsx`, `ItemSpecificationsTab.tsx`

---

## Authentication Flow

The app uses **two separate authentication layers**:

### 1. Shopify OAuth (Embedded App Auth)

```
User visits shop domain at /
        │
        ▼
Form POST to /auth/login  ──▶  login() from shopify.server.ts
        │
        ▼
Shopify redirects to /auth?code=...&hmac=...
        │
        ▼
auth.$.tsx verifies OAuth and creates session
        │
        ▼
Session stored in Prisma SQLite  ──▶  authenticate.admin(request)
        │
        ▼
Protected routes load inside Shopify Admin iframe
```

### 2. QuickDropX Platform Auth (Cookie-based)

- Dashboard checks for a platform token via `getAccessTokenFromCookie()` from `app/utils/storage.ts`.
- If no token is found, `ProtectedRoute` shows `LoginModal`.
- Token is stored in cookies via `universal-cookie`.
- `apiClient.ts` Axios instance injects the token as a `Bearer` header automatically.

---

## Data Flow & Workflow

```
React Component
      │
      │  form submit / user action
      ▼
Route Action (server-side)
      │
      ├──▶  authenticate.admin(request)  ──▶  Shopify Admin API (GraphQL)
      │                                         admin.graphql(`query { ... }`)
      │
      └──▶  axios via apiClient.ts        ──▶  External Backend (REST)
                                                VITE_ENDPOINT_URL / ENDPOINT_URL
                                                ├── POST /shopify-o-auth/create
                                                ├── GET  /v1/shopify/products
                                                └── ...more endpoints
```

### Loaders (Server → Client)

Every protected page calls `authenticate.admin(request)` in its `loader`, fetches data from the Shopify Admin GraphQL API and/or the external backend, then returns serialised data to the client component.

### Actions (Client → Server)

Form submissions use React Router `<Form method="post">`. The `action` function on the server validates, calls APIs, then returns or redirects.

### Service Layer

`app/services/` contains typed Axios functions for each backend domain:

| Service | File |
|---|---|
| Store / shop info | `store.api.ts` |
| Products | `products.api.ts` |
| Dashboard analytics | `dashboard.api.ts` |

---

## Webhooks

Configured in `shopify.app.toml` → `[webhooks]` using API version **2025-10**.

| Topic | Handler route | Action |
|---|---|---|
| `app/uninstalled` | `/webhooks/app/uninstalled` | Deletes all session records for the shop |
| `app/scopes_update` | `/webhooks/app/scopes_update` | Updates session scope when permissions change |
| GDPR (`customers/data_request`, `customers/redact`, `shop/redact`) | External ecommerce-gateway URL | Handled by external backend |

Webhook handler pattern:

```typescript
export const action = async ({ request }: Route.ActionArgs) => {
  const { payload, session, topic, shop } = await authenticate.webhook(request);
  // handle webhook
  return new Response(null, { status: 200 });
};
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in all values.

```bash
cp .env.example .env
```

### Required Variables

| Variable | Description | Used By |
|---|---|---|
| `SHOPIFY_API_KEY` | Shopify app API key from Partners dashboard | Server (Shopify auth) |
| `SHOPIFY_API_SECRET` | Shopify app API secret | Server (Shopify auth) |
| `SCOPES` | Comma-separated OAuth scopes | Server (Shopify auth) |
| `VITE_ENVIRONMENT` | App environment (`development` / `production`) | Client |
| `VITE_BACKEND_BASE_URL` | Base URL for the QuickDropX backend | Client (Axios) |
| `VITE_ENDPOINT_URL` | Full endpoint URL for backend API calls | Client (Axios) |
| `VITE_PLATFORM_URL` | QuickDropX platform URL for auth redirects | Client + Server |
| `VITE_SHOPIFY_APP_HANDLE` | Shopify app handle from Partners dashboard | Client (redirect URLs) |

### Optional / Auto-set Variables

| Variable | Description | Default |
|---|---|---|
| `SHOPIFY_APP_URL` | Auto-set by `shopify app dev` CLI | — |
| `PORT` | Vite dev server port | `3000` |
| `FRONTEND_PORT` | HMR WebSocket port (remote dev) | `8002` |
| `SHOP_CUSTOM_DOMAIN` | Optional custom shop domain | — |
| `NODE_ENV` | Node environment | `prod` in Docker |

> **Note:** Variables prefixed with `VITE_` are exposed to the browser bundle. Variables without this prefix (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SCOPES`) are server-only and never sent to the client.

### `.env` Example

```env
# Shopify Credentials
SHOPIFY_API_KEY=your_api_key_here
SHOPIFY_API_SECRET=your_api_secret_here
SCOPES=read_products,write_products,read_orders,write_orders,read_customers

# App Environment
VITE_ENVIRONMENT=development

# Backend & API URLs
VITE_BACKEND_BASE_URL=https://api.ecommerce-gateway.quickdropx.com/api
VITE_ENDPOINT_URL=https://api.ecommerce-gateway.quickdropx.com/api
VITE_PLATFORM_URL=https://platform.quickdropx.com

# Shopify App Handle
VITE_SHOPIFY_APP_HANDLE=quickdropx-frontend
```

---

## Running Locally (Manual)

### Prerequisites

- Node.js **≥ 20.10**
- npm
- Shopify CLI (`npm install -g @shopify/cli`)
- A Shopify Partners account and development store

### Step 1 — Install dependencies

```bash
npm install
```

### Step 2 — Configure environment

```bash
cp .env.example .env
# Fill in SHOPIFY_API_KEY, SHOPIFY_API_SECRET, SCOPES, and all VITE_ variables
```

### Step 3 — Set up the database

```bash
npm run setup
# Runs: prisma generate && prisma migrate deploy
```

### Step 4 — Link Shopify app (first time only)

```bash
npm run config:link
# Follow the CLI prompts to link to your app in the Partners dashboard
```

### Step 5 — Start the development server

```bash
npm run dev
# Runs: shopify app dev
# Shopify CLI will:
#   - Generate Prisma client (pre-dev hook)
#   - Apply pending migrations
#   - Start react-router dev with HMR
#   - Provide a tunnel URL to install on your dev store
```

### Step 6 — Install on your development store

Open the URL provided by the Shopify CLI in your development store to install the app.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Shopify development server with HMR |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Regenerate route types + TypeScript check |
| `npm run lint` | Run ESLint |
| `npm run setup` | Run Prisma migrations and generate client |

---

## Running with Docker

The Docker setup builds a production image and serves the compiled app. `PORT` (and all other variables) are passed as **build args** so the image is fully self-contained — no `-e` flags needed at `docker run` time.

### Step 1 — Build the image (with vars baked in)

Pass every variable from your `.env` as a `--build-arg`. The Dockerfile declares `ARG PORT=3000` (fallback default) and bakes it into `EXPOSE $PORT` and `ENV PORT=$PORT` so `react-router-serve` binds to the correct port.

```bash
# Build with PORT and all other vars from .env
docker build \
  --build-arg PORT=3330 \
  --build-arg SHOPIFY_API_KEY=your_key \
  --build-arg SHOPIFY_API_SECRET=your_secret \
  --build-arg SHOPIFY_APP_URL=https://shopify.quickdropx.com \
  --build-arg SCOPES=read_products,write_products,read_orders,write_orders,read_customers \
  --build-arg VITE_ENVIRONMENT=production \
  --build-arg VITE_ENDPOINT_URL=https://api.quickdropx.com/platform \
  --build-arg VITE_PLATFORM_URL=https://platform.quickdropx.com \
  --build-arg VITE_SHOPIFY_APP_HANDLE=quickdropx-frontend \
  -t quickdropx-frontend .
```

Or generate build args automatically from your `.env` file:

```bash
BUILD_ARGS=()
while IFS= read -r line; do
  [[ -z "$line" || "$line" == \#* ]] && continue
  BUILD_ARGS+=(--build-arg "$line")
done < .env
docker build --no-cache "${BUILD_ARGS[@]}" -t quickdropx-frontend .
```

### Step 2 — Run the container

```bash
# PORT is already baked into the image — just map the same port
docker run -d -p 3330:3330 quickdropx-frontend
```

App is available at `http://localhost:3330` (or whichever `PORT` you set).

### What happens inside the container

```
docker build
  └── node:20-alpine + openssl
  └── ARG PORT / SHOPIFY_* / VITE_* resolved from --build-arg
  └── ENV PORT=$PORT  (available at runtime too)
  └── EXPOSE $PORT    (dynamic — matches PORT value)
  └── npm ci --omit=dev
  └── npm run build   (Vite inlines VITE_* vars here)

docker run  →  npm run docker-start
  └── prisma generate
  └── prisma migrate deploy
  └── react-router-serve ./build/server/index.js  (binds to $PORT)
```

> **Why bake vars at build time?** Vite inlines `VITE_*` variables into the browser bundle during `npm run build`. They must exist as build args — they cannot be injected at `docker run` time. Server-only vars (`SHOPIFY_API_KEY`, `PORT`, etc.) are also persisted as `ENV` in the image so `react-router-serve` can read them at runtime without extra `-e` flags.

---

## CI/CD — Bitbucket Pipelines

Automated builds and deployments run on **self-hosted runners** (Linux shell) via `bitbucket-pipelines.yml`.

### Branches → Environments

| Branch | Bitbucket Deployment | Docker image tag |
|---|---|---|
| `dev` | `dev` | `softbuilders/<repo>:dev-latest` |
| `qa` | `qa` | `softbuilders/<repo>:qa-latest` |
| `staging` | `staging` | `softbuilders/<repo>:staging-latest` |
| `prod` | `prod` | `softbuilders/<repo>:prod-latest` |

### Pipeline Steps (per branch)

```
1. Build .env
   printenv | grep -E '^VITE_|^PORT=|^NODE_ENV=|^SHOPIFY_|^SCOPES=' > .env
   (Bitbucket Deployment Variables are injected as environment variables)

2. Docker login
   docker login -u $DOCKER_USERNAME  (DockerHub)

3. Build image with all .env vars as --build-arg
   docker build --no-cache --build-arg PORT=... --build-arg SHOPIFY_API_KEY=... -t $IMAGE .

4. Push image to DockerHub
   docker push softbuilders/<repo>:<branch>-latest

5. Deploy via SSH
   ssh $SSH_USER@$SERVER_IP
     └── docker pull $IMAGE
     └── docker rm -f <container>   (stop old container)
     └── docker run -d -p $PORT:$PORT $IMAGE
```

### Required Bitbucket Deployment Variables

Set these in **Repository Settings → Deployments** for each environment:

| Variable | Description |
|---|---|
| `PORT` | Port the app listens on (e.g. `3330`) |
| `SHOPIFY_API_KEY` | Shopify app API key |
| `SHOPIFY_API_SECRET` | Shopify app API secret |
| `SHOPIFY_APP_URL` | Public app URL (e.g. `https://shopify.quickdropx.com`) |
| `SCOPES` | Comma-separated OAuth scopes |
| `VITE_ENVIRONMENT` | `production` / `staging` / etc. |
| `VITE_ENDPOINT_URL` | Backend API URL |
| `VITE_PLATFORM_URL` | QuickDropX platform URL |
| `VITE_SHOPIFY_APP_HANDLE` | Shopify app handle |
| `DOCKER_USERNAME` | DockerHub username |
| `DOCKER_PASSWORD` | DockerHub password / access token |
| `SSH_KEY` | Base64-encoded private SSH key for the target server |
| `SSH_USER` | SSH user on the target server |
| `SERVER_IP` | IP address of the target server |

---

## Database Operations

Prisma with SQLite is used exclusively for Shopify session storage.

| Command | Description |
|---|---|
| `npm run setup` | Generate client + apply migrations (run after `git pull`) |
| `npx prisma generate` | Regenerate Prisma client types |
| `npx prisma migrate dev --name <name>` | Create and apply a new migration |
| `npx prisma migrate deploy` | Apply pending migrations (CI/production) |
| `npx prisma migrate reset` | Reset database — **destructive** |
| `npx prisma studio` | Open the database GUI in the browser |

### Session Model

```prisma
model Session {
  id          String    @id
  shop        String
  state       String
  isOnline    Boolean   @default(false)
  scope       String?
  expires     DateTime?
  accessToken String
  userId      BigInt?
  // ...additional Shopify session fields
}
```

---

## Shopify CLI Commands

| Command | Description |
|---|---|
| `npm run deploy` | Deploy app configuration to Shopify |
| `npm run config:link` | Link project to an existing Shopify app |
| `npm run config:use` | Switch between app configurations (e.g. staging vs prod) |
| `npm run generate` | Generate a Shopify extension or resource |
| `npm run env` | Manage environment variables via Shopify CLI |

---

## Troubleshooting

### Type errors after adding/changing routes

```bash
npm run typecheck
# Regenerates .react-router/types/ then runs tsc --noEmit
```

### HMR not working in remote development

- Ensure `SHOPIFY_APP_URL` is set correctly in your environment.
- The app uses `wss` on port `FRONTEND_PORT` (default `8002`) with `clientPort 443` for remote HMR.
- Verify your firewall/proxy allows WebSocket connections on that port.

### Database / session errors

```bash
# Ensure the database file exists and migrations are applied
npm run setup

# Inspect the database
npx prisma studio

# Full reset (destructive — wipes all sessions)
npx prisma migrate reset
```

### Build failures (clean slate)

```bash
rm -rf node_modules .react-router build
npm install
npm run build
```

### Auth redirect loop

- Confirm `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET` match the app in your Shopify Partners dashboard.
- Ensure the redirect URL registered in the Partners dashboard matches `VITE_PLATFORM_URL` or the auth callback path.
- Check that the `SCOPES` in `.env` match those in `shopify.app.toml`.

### Docker: app crashes on start

- Ensure all required environment variables are passed at `docker run` time.
- Check that `VITE_*` variables needed at build time were set during `docker build`.
- Review container logs: `docker logs <container-id>`.

---

## HMR Configuration

| Environment | Protocol | Port | Client Port |
|---|---|---|---|
| Localhost | `ws` | `64999` | `64999` |
| Remote / tunnel | `wss` | `FRONTEND_PORT` (default `8002`) | `443` |

This is handled automatically in `vite.config.ts` based on the value of `SHOPIFY_APP_URL`.

---

## Styling Conventions

- **Tailwind CSS v4** for utility classes.
- **Shopify Polaris** components for all admin UI chrome (buttons, cards, tables, modals).
- **CSS Variables** defined in `app/index.css`:

```css
--color-primary: #f79a20;      /* brand orange */
--color-destructive: #d4183d;  /* destructive red */
--input-bg: #f3f3f5;           /* input background */
```

- Use the `cn()` utility from `app/utils/cn.ts` to merge Tailwind classes safely:

```typescript
import { cn } from "~/utils/cn";
<div className={cn("base-class", condition && "conditional-class")} />
```
