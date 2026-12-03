<!-- Banner: add docs/banner.png here -->

<h1 align="center">DevHub</h1>

<p align="center">The operating system for a one-person dev studio: clients, projects, tasks, time, invoices, deliveries and a shareable client portal in one Next.js app.</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
  <img alt="tRPC" src="https://img.shields.io/badge/tRPC-11-2596BE?logo=trpc&logoColor=white" />
  <img alt="Clerk" src="https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white" />
  <img alt="Stripe" src="https://img.shields.io/badge/Payments-Stripe-635BFF?logo=stripe&logoColor=white" />
</p>

## What is DevHub?

Freelance work breaks a single tool when the same client needs a proposal, a kanban board, a timesheet, an invoice and a delivery review. DevHub puts all of that behind one login: clients and projects with milestones and deliveries, tasks on a drag-and-drop board, billable time entries, invoices, files, per-project messaging and notifications. Each client can be given a tokenised portal link where they see their own projects, invoices, documents and messages without an account, and there is a small marketplace for selling templates and services.

## Screenshots

| Landing page | Marketplace |
| --- | --- |
| ![Landing page](docs/screenshots/01-landing.png) | ![Marketplace](docs/screenshots/02-marketplace.png) |

![Sign in](docs/screenshots/03-signin.png)

Captured from a local dev server. The marketplace view shows an empty catalogue because no listings exist in a fresh database, and its hero copy ("10,000+ Templates", "Verified Sellers") is marketing text, not a count of rows. The authenticated dashboard screens need a Clerk session and seeded Postgres data, so they are not shown here.

## Features

### Implemented

| Area | What it does | Where |
| --- | --- | --- |
| Auth | Clerk sign-in/sign-up with middleware-protected app routes | `src/middleware.ts`, `src/app/(auth)/` |
| Clients | Client list, creation and per-client detail | `src/app/(dashboard)/clients/` |
| Projects | Project CRUD with per-project overview | `src/app/(dashboard)/projects/` |
| Milestones & deliveries | Milestone tracking, project deliveries and per-delivery review pages | `src/app/(dashboard)/projects/[id]/deliveries/` |
| Tasks | Kanban board with drag-and-drop (`@dnd-kit`) | `src/components/kanban/` |
| Time tracking | Timer widget and time-entry list for billing | `src/app/(dashboard)/time/`, `src/components/timer/` |
| Invoices | Invoice list and creation | `src/app/(dashboard)/invoices/` |
| Client portal | Public, token-scoped portal: info, projects, invoices, documents, messages (with read receipts) | `src/app/portal/`, `src/app/api/portal/[slug]/` |
| Feedback | Tokenised project feedback collection | `src/app/feedback/`, `src/app/api/feedback/` |
| Notifications | In-app notifications with per-item and mark-all-as-read | `src/app/api/notifications/` |
| AI assist | Project insights, task suggestions and time estimates via OpenAI | `src/app/api/ai/` |
| Marketplace | Listings with types (template, custom build, maintenance, consultation), pricing models and review states; orders and a seller area | `src/app/marketplace/`, `src/app/seller/`, `src/app/orders/` |
| Data model | 21 Prisma models: users, clients, projects, milestones, tasks, invoices, deliveries, revisions, reviews, time entries, files, messages, comments, notifications, listings, orders | `prisma/schema.prisma` |

### Status / Roadmap

- **No automated tests.** There is no test runner configured in `package.json`; verification is manual.
- **`DEVELOPMENT_PLAN.md` describes an earlier target stack** (Next.js 15.1, Prisma 6). The code is on Next.js 16.1.6 with Prisma 7, so treat that plan as history.
- Billing uses Stripe keys but invoice payment collection is not wired end to end; invoices are records, not checkout sessions.
- Pusher and Resend are installed for realtime and email; both need valid credentials before those paths do anything.

## Architecture

```
devhub/
├─ prisma/
│  ├─ schema.prisma           # 21 models (users → listings, orders, deliveries)
│  └─ migrations/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/              # Clerk sign-in / sign-up
│  │  ├─ (dashboard)/         # dashboard, clients, projects, invoices, time, settings
│  │  ├─ api/                 # 21 route handlers (AI, feedback, notifications, portal)
│  │  ├─ portal/              # public client portal
│  │  ├─ marketplace/ , seller/ , orders/ , listing/
│  │  └─ feedback/
│  ├─ components/             # dashboard, kanban, timer, deliveries, notifications, ui
│  ├─ server/                 # api (tRPC) + db client
│  ├─ stores/                 # Zustand stores
│  ├─ hooks/ , lib/ , types/
│  └─ middleware.ts           # Clerk route protection
├─ public/
└─ .env.example               # 23 variables
```

```mermaid
flowchart LR
    U[Studio owner] -->|Clerk session| APP[Next.js App Router]
    C[Client, no account] -->|tokenised portal link| PORTAL[Portal routes]
    APP --> TRPC[tRPC + route handlers]
    TRPC --> PG[(PostgreSQL via Prisma)]
    TRPC --> AI[OpenAI]
    TRPC --> STRIPE[Stripe]
    TRPC --> PUSHER[Pusher]
    TRPC --> RESEND[Resend email]
    APP --> SUPABASE[(Supabase storage)]
```

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.1.6 (App Router), React 19.2.3, TypeScript 5 |
| UI | Tailwind CSS 4, shadcn/ui + Radix, lucide-react, Recharts, dnd-kit, cmdk |
| State & forms | Zustand, React Hook Form + Zod, TanStack Query |
| API | tRPC 11 with superjson, Next.js route handlers |
| Database | PostgreSQL through Prisma 7 (`@prisma/adapter-pg`) |
| Auth | Clerk 6 |
| Integrations | Stripe, OpenAI 6, Resend, Pusher, Supabase |

## Setup

### Prerequisites

- Node.js 20+ and npm
- PostgreSQL 16 (local, Supabase, or any hosted instance)
- Clerk application keys, and optionally Stripe, OpenAI, Resend, Pusher and Supabase credentials

### Install

```bash
git clone https://github.com/ArshvirSk/DevHub.git
cd DevHub
npm install
cp .env.example .env          # Windows: copy .env.example .env
npx prisma migrate deploy
npm run dev
```

```powershell
git clone https://github.com/ArshvirSk/DevHub.git
Set-Location DevHub
npm install
Copy-Item .env.example .env
npx prisma migrate deploy
npm run dev
```

The app runs at http://localhost:3000.

### Environment variables

All of these are declared in `.env.example`:

| Group | Variables |
| --- | --- |
| Database | `DATABASE_URL` |
| Clerk | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` |
| Stripe | `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| AI & email | `OPENAI_API_KEY`, `RESEND_API_KEY` |
| Realtime | `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`, `NEXT_PUBLIC_PUSHER_KEY`, `NEXT_PUBLIC_PUSHER_CLUSTER` |
| App | `NEXT_PUBLIC_APP_URL` |

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

If the dev server panics with a Turbopack "failed to write app endpoint" error, run the webpack compiler instead: `npx next dev --webpack`.

## API reference

Route handlers under `src/app/api/`:

| Route | Purpose |
| --- | --- |
| `POST /api/ai/project-insights/[id]` | AI summary for a project |
| `POST /api/ai/task-suggestions` | Suggest tasks |
| `POST /api/ai/time-estimate` | Estimate hours for work |
| `GET/POST /api/notifications` | List and create notifications |
| `PATCH /api/notifications/[id]/read`, `POST /api/notifications/read-all` | Read state |
| `POST /api/feedback` | Submit project feedback |
| `GET /api/feedback/[projectId]/[token]` | Token-scoped feedback view |
| `POST /api/portal/[slug]/auth` | Portal access with a token |
| `GET /api/portal/[slug]/{info,projects,invoices,documents,messages}` | Portal data |
| `GET /api/portal/[slug]/messages/[conversationId]` | Conversation thread |

## Status

Core studio workflow (clients → projects → tasks → time → invoices → deliveries) is implemented against Postgres, and the client portal is a working token-scoped surface. Marketplace, billing and realtime depend on third-party keys and are the least exercised paths.

## License

No license file is present in this repository.

---

Built by [Arshvir Singh Kalsi](https://github.com/ArshvirSk)
