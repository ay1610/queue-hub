# Queue Hub

A modern, full-stack web app for discovering, tracking, and recommending movies and TV shows.
Built with Next.js, React Query, and Prisma for scalability, performance, and robust user management.

- Track your personal watchlist for movies and TV shows
- Discover trending content with infinite scroll (TMDB API)
- Recommend media to other users with custom messages
- Fast, client-side search and streaming info
- Secure authentication, session management, and API protection
- Modular, accessible UI components and theme support

[Live Demo](https://queue-hub-tau.vercel.app)

---

## Key Features

- **Authentication & Authorization**
  - Secure email/password auth (production disables sign-ups for demo security)
  - Session management with Prisma and Better Auth
  - API-level protection and defense-in-depth

- **Trending Content**
  - Infinite scrolling for trending movies and TV (TMDB API)
  - Server-side React Query hydration for fast initial loads

- **Watch Later List**
  - Add/remove movies and TV shows to personal watchlist
  - Optimistic UI updates and cache invalidation

- **User-to-User Recommendations**
  - Recommend any TMDB media to other users with a custom message
  - Recommendations appear in recipient’s watch later page
  - Duplicate prevention and sender/recipient tracking

- **Search**
  - Fast, client-side search for movies/TV with query length validation

- **Reusable UI Components**
  - Modular card, form, popover, avatar, and theme toggle components
  - Responsive, accessible, and theme-aware design

---

## Architecture & Design Choices

- **Layered Modular Monolith**
  - Clear separation: `app/` (routing), `components/` (UI), `lib/` (logic/hooks), `prisma/` (data), `public/` (assets)
  - Feature-oriented modules and query key factories
  - App Router for colocated layouts and server/client component separation

- **Scalability**
  - Centralized cache config for React Query
  - Infinite scroll with virtualization for large datasets
  - Optimized API endpoints and database queries

- **Patterns**
  - DRY, SOLID, separation of concerns, single responsibility
  - Query key factories and cache strategies for maintainable data fetching

---

## Architecture Diagram

```mermaid
flowchart TD
  A[App Router] --> B[Pages/Layouts]
  B --> C[UI Components]
  C --> D[Hooks/Lib]
  D --> E[API Routes]
  E --> F[Prisma/Data Layer]
```

### Component Relationships

```mermaid
flowchart LR
  UI[UI Components]
  Hooks[Hooks/Lib]
  API[API Routes]
  Data[Prisma/Data Layer]
  UI -- uses --> Hooks
  Hooks -- fetches from --> API
  API -- queries --> Data
  Data -- returns to --> API
  API -- returns to --> Hooks
  Hooks -- returns to --> UI
```

---

## Frameworks, Libraries, and Tools

- **Next.js**: App Router, SSR/SSG, API routes, image optimization
- **React 19**: Modern hooks, concurrent features
- **Tailwind CSS**: Utility-first styling, dark mode, responsive design
- **Prisma**: PostgreSQL ORM, migrations, type-safe models
- **TanStack React Query**: Data fetching, caching, hydration, devtools
- **Better Auth**: Authentication, session, and adapter integration
- **React Hook Form**: Form state management and validation
- **Radix UI**: Accessible popovers, dialogs, tooltips
- **Zod**: Schema validation for forms and API
- **Sonner**: Toast notifications
- **DiceBear**: Avatar generation
- **Vitest & Testing Library**: Unit and integration tests (JSDOM)

### Data Source

This application uses the [TMDB API](https://www.themoviedb.org/documentation/api) but is not endorsed or certified by TMDB. All movie and TV show data is provided by TMDB.

### Tech Stack

| ![Next.js](https://img.shields.io/badge/Next.js-15-blue?logo=nextdotjs) | ![React](https://img.shields.io/badge/React-19-blue?logo=react) | ![Prisma](https://img.shields.io/badge/Prisma-ORM-green?logo=prisma) | ![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4-blue?logo=tailwindcss) | ![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-red?logo=reactquery) | ![Vitest](https://img.shields.io/badge/Vitest-3-yellow?logo=vitest) | ![Better Auth](https://img.shields.io/badge/Better%20Auth-1.2.10-blue?logo=key) | ![shadcn/ui](https://img.shields.io/badge/shadcn--ui-latest-blue?logo=shadcn) | ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-7.60.0-pink?logo=reacthookform) |
| ----------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |

---

## Authentication & Authorization

- **Better Auth** with Prisma adapter for secure, scalable user management
- Email/password login, session tokens, and trusted origins
- API routes protected by session checks
- Production disables sign-ups for demo security (configurable)
- "Try the demo" creates a private, short-lived **Guest** (Better Auth `anonymous` plugin) with a seeded watch list and sample Recommendations from the built-in "Queue Hub" House account (`lib/guest-demo.ts`). Guests are outside Recommendations: they are not listed in `/api/users`, cannot send, and cannot be sent to.

---

## State Management, Data Fetching, and Caching

- **React Query** for all async data (trending, watch later, recommendations)
- Centralized cache config (`lib/cache-config.ts`)
- Query key factories for modular, maintainable queries
- Optimistic updates and cache invalidation for mutations

---

## Reusable Components, Hooks, and Utilities

- **UI Components**: Card, Form, Popover, Avatar, Theme Toggle, Search Bar
- **Hooks**: useWatchLaterList, useInfiniteTrendingMovies, useBatchExternalIds, useAggregatedMediaData
- **Utilities**: Centralized cache, genre/title helpers, image URL helpers

---

## Performance Optimizations & Scalability

- **Infinite scroll** with window virtualization for trending content
- Server-side hydration for React Query
- Optimized cache durations for different data types
- Responsive, theme-aware UI

---

## Testing Strategies & CI/CD

- **Vitest**: Fast, modern unit/integration tests
- **Testing Library**: JSDOM-based UI tests for forms, navbar, auth flows
- **Coverage**: Text and HTML reports, excludes generated and UI boilerplate
- **Linting & Formatting**: ESLint (core-web-vitals, TypeScript, Prettier), strict rules

---

## Deployment Setup

- **Vercel**: Zero-config cloud deployment, image optimization, environment variables
- **Prisma**: Postinstall generates client, migrations for schema changes
- **CORS Middleware**: Secure API access for allowed origins

---

## Security, Maintainability, and Code Quality

- **Defense-in-depth**: API-level auth checks, CORS, production sign-up restrictions
- **Strict TypeScript**: Full type safety, Zod validation
- **Linting & Formatting**: Prettier, ESLint, strict config
  **Modular Structure**: Feature boundaries, reusable hooks/components

---

## Getting Started / Installation

```bash
# Clone the repo
git clone https://github.com/ay1610/queue-hub.git
cd queue-hub

# Install dependencies
npm install

# Set up environment variables

TMDB_API_KEY=your_tmdb_api_key
NEXT_PUBLIC_AUTH_URL=https://your-auth-url.com (optional)
TMDB_URL=https://api.themoviedb.org/3
NEXT_PUBLIC_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
BETTER_AUTH_SECRET=your_better_auth_secret
DEV_USE_MOCK=false (use to mock db in dev)
DATABASE_URL=your_database_url
AUTH_SIGNUP_ENABLED=true (local dev: enables /sign-up and the sign-up API; leave unset in production)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA (Cloudflare Turnstile site key, public)
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA (Turnstile secret, server only)

# Run database migrations
npx prisma migrate dev

# Start the development server
npm run dev
```

### Bot protection (Cloudflare Turnstile and rate limits)

Sign-up, sign-in and "Try the demo" (`/sign-up/email`, `/sign-in/email`, `/sign-in/anonymous`) are guarded by Cloudflare Turnstile and by database-backed rate limits (the `rateLimit` table). Both read one table in `lib/auth-guard.ts`.

- Production: create a Turnstile widget in the Cloudflare dashboard and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Without the secret, the server logs a warning and skips the captcha check. Without the site key, the forms show no widget.
- Local dev: use Cloudflare's published test keys, which work on `localhost`.

| Site key (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`) | Behaviour |
| --- | --- |
| `1x00000000000000000000AA` | always passes |
| `2x00000000000000000000AB` | always fails |
| `3x00000000000000000000FF` | forces an interactive challenge |

| Secret (`TURNSTILE_SECRET_KEY`) | Behaviour |
| --- | --- |
| `1x0000000000000000000000000000000AA` | always passes |
| `2x0000000000000000000000000000000AA` | always fails |
| `3x0000000000000000000000000000000AA` | token already spent |

---

> ⚡️This README was conjured by AI (GitHub Copilot). Humans are safe, bugs may be mildly offended, and semicolons are living their best lives. Tested on caffeine, approved by coffee, and guaranteed to compile in your imagination. Thanks for reading to the end. You’ve earned a virtual high-five! ✋
