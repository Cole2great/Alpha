# AlphaTradeFX - Broker Trading Platform

## Overview

AlphaTradeFX is a full-stack broker trading platform that simulates a real brokerage experience without connecting to an actual liquidity provider. All trade execution, PnL calculation, and order management happen internally on the server. The platform supports Forex, Crypto, Stocks, and Indices trading with 1:1000 leverage, copy trading, AI trading bots, and a comprehensive wallet/finance system.

Key features:
- **Internal Trading Engine**: No real liquidity provider — trades are executed internally at prices verified via Twelve Data API
- **Live PnL Calculation**: Server-side computation with WebSocket updates to clients
- **Copy Trading**: Users can subscribe to and copy professional traders
- **AI Bots**: Automated trading bots users can activate with allocated funds
- **Wallet System**: Multi-account balances (wallet, live, copy, bot) with deposit/withdrawal/transfer flows
- **Admin Panel**: Hidden admin interface at `/admin` with user management, trade oversight, and platform controls
- **Public Marketing Site**: Landing page, about, markets, legal pages for SEO and user acquisition
- **KYC System**: Document submission and verification workflow
- **Support Tickets**: In-app messaging/support system

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript (SPA, not SSR)
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state; React context for auth state
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming (dark/light mode via `next-themes`)
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Charts**: Recharts for dashboard sparklines; TradingView widget for trade page charts
- **Fonts**: Inter (UI) + Manrope (display/numbers)
- **Design**: Mobile-first responsive with bottom navigation on mobile, top nav + sidebar on desktop. Breakpoints at 768px (mobile/tablet) and 1024px (desktop)

### Route Structure
- `/` — Public landing page (PublicLayout)
- `/login`, `/signup`, `/forgot-password` — Auth pages
- `/platform/*` — Authenticated platform pages (AppShell with header + bottom nav)
  - `/platform/dashboard` — Home dashboard with balance cards and recent activity
  - `/platform/markets` — Browse instruments
  - `/platform/trade/:symbol` — Trading page with TradingView chart and order form
  - `/platform/copy-trading` — Copy trader listing
  - `/platform/ai-bots` — AI bot listing
  - `/platform/wallet` — Deposits, withdrawals, transfers
  - `/platform/notifications`, `/platform/support`, `/platform/account`, `/platform/settings`, `/platform/kyc`, `/platform/referral`
- `/admin` — Hidden admin panel (no UI links to it)
- Public pages: `/about`, `/markets`, `/copy-trading`, `/ai-bots`, `/accounts-leverage`, `/legal`, `/contact`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (compiled with tsx for dev, esbuild for production)
- **API Style**: REST endpoints under `/api/*` + WebSocket for real-time PnL updates
- **Authentication**: JWT access tokens (15min) + refresh tokens (7d), stored in localStorage on client. bcryptjs for password hashing
- **Authorization**: `authMiddleware` for user routes, `adminMiddleware` for admin routes
- **Price Data**: Twelve Data API for real-time price verification; falls back to simulated prices if API key is missing or request fails
- **HTTP Server**: Node `http.createServer` wrapping Express, shared with WebSocket server

### Database
- **Database**: PostgreSQL (required, via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-orm/node-postgres`
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command (`npm run db:push`)
- **Seeding**: `server/seed.ts` (`npm run db:seed`) creates admin user, demo user, instruments, sample data

### Database Schema (key tables)
- `users` — User accounts with email, password hash, KYC status, role (user/admin)
- `balances` — Multi-type balances per user (wallet, live, copy, bot), unique on (userId, type)
- `instruments` — Tradeable instruments with symbol, name, type, contractSize, pipSize
- `positions` — Open/closed trading positions with entry/exit prices, PnL
- `trades` — Completed trade records
- `transactions` — Financial transactions (deposits, withdrawals, transfers)
- `copyTraders` — Master traders available for copy trading
- `copySubscriptions` — User subscriptions to copy traders
- `aiBots` — AI trading bots
- `botSubscriptions` — User subscriptions to AI bots
- `notifications` — User notifications
- `supportTickets` / `supportMessages` — Support system
- `refreshTokens` — JWT refresh token storage

### Build System
- **Dev**: Vite dev server for client (port 5000), tsx for server with Vite middleware for HMR
- **Production Build**: `script/build.ts` runs Vite build for client → `dist/public`, esbuild for server → `dist/index.cjs`
- **Production Start**: `node dist/index.cjs` serves both API and static files

### Storage Layer
- `server/storage.ts` defines an `IStorage` interface and a `DatabaseStorage` class implementing all CRUD operations
- All database access goes through the `storage` singleton, making it easy to swap implementations

### Key Design Decisions
1. **No real liquidity provider**: All trades execute internally at server-verified prices. This simplifies the architecture but means the platform is for demonstration/simulation only.
2. **Shared schema**: The `shared/` directory contains Drizzle schema and Zod validation schemas used by both client and server, ensuring type safety across the stack.
3. **JWT in localStorage**: Chosen over cookies for simplicity with the SPA architecture. Refresh token rotation is implemented.
4. **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`, `@assets/` maps to `attached_assets/`.

## External Dependencies

### Required Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required)
- `JWT_SECRET` — Secret for signing access tokens
- `JWT_REFRESH_SECRET` — Secret for signing refresh tokens
- `TWELVEDATA_API_KEY` — API key for Twelve Data price feeds (optional, falls back to simulated prices)
- `BREVO_API_KEY` — Brevo (Sendinblue) API key for transactional emails (optional)
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` — Admin panel credentials
- `NODE_ENV` — `development` or `production`

### Third-Party Services
- **Twelve Data API** (`https://api.twelvedata.com`): Real-time price verification for trade execution. Used to fetch current prices when opening/closing positions. Gracefully degrades to simulated prices.
- **Brevo (Sendinblue)**: Transactional email service for notifications and account emails.
- **TradingView Widget**: Embedded charting widget on the trade page (visualization only, no execution).

### Key NPM Dependencies
- **Server**: express, pg, drizzle-orm, drizzle-kit, jsonwebtoken, bcryptjs, ws (WebSocket), decimal.js (precise financial math), zod
- **Client**: react, wouter, @tanstack/react-query, framer-motion, recharts, next-themes, shadcn/ui components (Radix UI), tailwindcss
- **Build**: vite, esbuild, tsx, typescript