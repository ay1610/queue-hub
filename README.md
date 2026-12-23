# Queue Hub

Queue Hub is a watch list for movies and TV shows. You save titles, see what is trending this week, and recommend a title to another person with a message.

[Open the live app](https://queue-hub-tau.vercel.app) and select **Try the demo**. You do not need an account.

Version 2.0 replaced the stock shadcn/ui look with a film-strip design. The [2.0.0 release notes](https://github.com/ay1610/queue-hub/releases/tag/v2.0.0) compare six screens before and after. For later changes, see [all releases](https://github.com/ay1610/queue-hub/releases).

## What you can do

- **Browse trending titles.** The home page shows this week's movies and TV shows. Each trending page loads more titles as you scroll.
- **Search.** One search covers movies and TV shows.
- **Open a title.** The page shows the overview, genres, runtime, rating, and trailer. It also lists where to stream, rent, or buy the title in your region.
- **Keep a watch list.** The button changes as soon as you select it. If the server rejects the change, the button changes back.
- **Recommend a title.** Pick a person and add an optional message. The title appears under **Recommendations** on their watch list page. You can send the same title to the same person only once.
- **Choose a theme.** The app follows your system's light or dark setting until you pick one.

Search and title pages are open to everyone. The home page, the trending pages, and the watch list need a session.

### Members and Guests

A Member signs up with an email and password. **Try the demo** creates a Guest, a temporary user with their own private lists.

- A Guest starts with five titles on the watch list and three sample recommendations from the built-in "Queue Hub" account.
- A Guest cannot send recommendations, and Members cannot send recommendations to a Guest.
- If a Guest signs up, their watch list and recommendations move to the new account. If a Guest signs in to an existing account, the app discards the Guest's lists.
- A daily job deletes Guests who have been inactive for seven days.

[GLOSSARY.md](GLOSSARY.md) defines these terms.

## Run it locally

You need Node.js 26, a PostgreSQL database, and a [TMDB API Read Access Token](https://www.themoviedb.org/settings/api).

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/ay1610/queue-hub.git
   cd queue-hub
   npm install
   ```

2. Create a file named `.env` in the project root.

   ```bash
   DATABASE_URL="postgresql://user:password@localhost:5432/queue_hub"
   TMDB_API_KEY="your_tmdb_read_access_token"
   BETTER_AUTH_SECRET="a_random_string_of_32_or_more_characters"
   AUTH_SIGNUP_ENABLED=true
   ```

   To generate the secret, run `openssl rand -base64 32`.

3. Create the database tables.

   ```bash
   npx prisma migrate deploy
   ```

4. Start the development server, then open <http://localhost:3000>.

   ```bash
   npm run dev
   ```

The migrations create the `runtime_data` and `title_ratings` tables, but the tables start empty. They hold IMDb runtimes and ratings, and this repository has no script to load them. Without that data, cards show the TMDB rating and no runtime. Title pages show no rating, and the runtime reads "N/A".

### Environment variables

| Variable                         | Required            | Purpose                                                                                                         |
| -------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                   | Yes                 | PostgreSQL connection string.                                                                                   |
| `TMDB_API_KEY`                   | Yes                 | TMDB API Read Access Token. The server sends it as a bearer token, so the shorter v3 API key does not work.     |
| `BETTER_AUTH_SECRET`             | In production       | Secret that Better Auth uses to sign and encrypt data.                                                          |
| `BETTER_AUTH_URL`                | No                  | Base URL for Better Auth. If you leave it unset, Better Auth logs a warning and takes the URL from the request. |
| `NEXT_PUBLIC_AUTH_URL`           | In production       | Origin that Better Auth trusts. The default is `http://localhost:3000`.                                         |
| `AUTH_SIGNUP_ENABLED`            | No                  | Set it to `true` to turn on sign-up. Any other value turns off the page and the API.                            |
| `CRON_SECRET`                    | For the cleanup job | Bearer token that `/api/cron/cleanup-guests` checks. Without it, the job returns a 500 error.                   |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No                  | Cloudflare Turnstile site key.                                                                                  |
| `TURNSTILE_SECRET_KEY`           | No                  | Cloudflare Turnstile secret key.                                                                                |
| `TMDB_URL`                       | No                  | TMDB base URL. The default is `https://api.themoviedb.org/3`.                                                   |

### Commands

| Command              | What it does                                  |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Starts the development server with Turbopack. |
| `npm run build`      | Builds the app for production.                |
| `npm start`          | Serves the production build.                  |
| `npm test`           | Runs the tests once.                          |
| `npm run test:watch` | Runs the tests again when a file changes.     |
| `npm run lint`       | Runs ESLint.                                  |
| `npm run format`     | Formats the whole project with Prettier.      |

## How it works

```mermaid
flowchart LR
	Browser[Browser: TanStack Query] --> Routes[API routes]
	Browser --> Pages[Server components]
	Routes --> DB[(PostgreSQL)]
	Routes --> TMDB[TMDB API]
	Pages --> DB
	Pages --> TMDB
```

- **The TMDB token stays on the server.** Server components call TMDB directly. The browser calls `/api/tmdb`, which adds the token and accepts only a fixed set of TMDB paths. See [lib/tmdb/README.md](lib/tmdb/README.md).
- **The server fetches the first trending page.** TanStack Query reuses that data in the browser and fetches later pages on scroll. The grid renders only the rows near the visible area.
- **Watch list changes run in order.** Requests for the same title go to the server one at a time. The browser fetches the list again when the last request finishes. The code is in `lib/watch-later-hooks.ts`.
- **IMDb data comes from the database.** `lib/title-enrichment` gets the IMDb ID from TMDB, then reads the runtime and rating from PostgreSQL.

### Project layout

| Path          | Contents                                                            |
| ------------- | ------------------------------------------------------------------- |
| `app/`        | Pages, layouts, and API routes                                      |
| `components/` | React components                                                    |
| `lib/`        | Data fetching, auth, rate limits, and shared types                  |
| `prisma/`     | Database schema and migrations                                      |
| `proxy.ts`    | CORS headers for `/api`, and the region cookie set at email sign-in |
| `__tests__/`  | Most of the tests. The others are next to their components.         |

[DESIGN.md](DESIGN.md) documents the colors, type, and components. [PRODUCT.md](PRODUCT.md) describes who the app is for.

### Stack

- Next.js 16 (App Router), React 19, and TypeScript 6
- PostgreSQL with Prisma 7
- Better Auth 1.7 for email and password sign-in, and for Guests
- TanStack Query 5 for server data, TanStack Virtual 3 for the trending grid, and Zustand 5 for the selected region
- Tailwind CSS 4, CSS Modules, and Radix UI
- React Hook Form 7 and Zod 4
- Vitest 5 and Testing Library

## Security

The watch list, recommendation, and user list APIs return a 401 error without a session. `/api/tmdb` and `/api/title-enrichment` are open to signed-out visitors, so each has a rate limit.

| Endpoint                                         | Limit for each IP address | Turnstile |
| ------------------------------------------------ | ------------------------- | --------- |
| `/api/auth/sign-up/email`                        | 3 requests in 10 minutes  | Yes       |
| `/api/auth/sign-in/email`                        | 5 requests in 1 minute    | Yes       |
| `/api/auth/sign-in/anonymous` (**Try the demo**) | 5 requests in 10 minutes  | Yes       |
| `/api/tmdb/*`                                    | 120 requests in 1 minute  | No        |
| `/api/title-enrichment`                          | 60 requests in 1 minute   | No        |

The `rateLimit` table stores the counts. `lib/auth-guard.ts` and `lib/api-rate-limit.ts` set the limits, which also apply in local development.

### Set up Cloudflare Turnstile

Turnstile blocks bots on the sign-up, sign-in, and demo endpoints. Set both keys or neither:

- Without `TURNSTILE_SECRET_KEY`, the server logs a warning and skips the check.
- Without `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, the forms show no widget. If the secret is set, the server then rejects every attempt.

For production, create a widget in the Cloudflare dashboard and use its keys. For local development, use [Cloudflare's test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), which work on `localhost`.

| Test site key              | Result                          |
| -------------------------- | ------------------------------- |
| `1x00000000000000000000AA` | Always passes                   |
| `2x00000000000000000000AB` | Always fails                    |
| `3x00000000000000000000FF` | Forces an interactive challenge |

| Test secret key                       | Result                                |
| ------------------------------------- | ------------------------------------- |
| `1x0000000000000000000000000000000AA` | Always passes                         |
| `2x0000000000000000000000000000000AA` | Always fails                          |
| `3x0000000000000000000000000000000AA` | Returns a "token already spent" error |

## Tests and checks

- `npm test` runs in jsdom. Three test files write to PostgreSQL. Vitest skips them unless the `DATABASE_URL` shell variable points to `localhost` or `127.0.0.1`. Use a disposable database, because they insert and delete rows.
- Husky runs ESLint before each commit and a production build before each push.
- On pull requests to `main`, GitHub Actions runs ESLint and a production build. It does not run the tests.

## Deployment

The live app runs on Vercel, and `vercel.json` sets the build command and the cleanup job.

- Preview builds run `prisma migrate deploy` against the preview database first.
- Production builds do not run migrations. Run `npx prisma migrate deploy` against the production database yourself.
- Vercel Cron calls `/api/cron/cleanup-guests` every day at 04:00 UTC. The job deletes inactive Guests, and `/api/tmdb` and `/api/title-enrichment` rate limit rows older than a day.

## Data source

Titles, images, and streaming providers come from [TMDB](https://www.themoviedb.org/). This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

---

> ⚡️This README was conjured by AI (GitHub Copilot). Humans are safe, bugs may be mildly offended, and semicolons are living their best lives. Tested on caffeine, approved by coffee, and guaranteed to compile in your imagination. Thanks for reading to the end. You’ve earned a virtual high-five! ✋
