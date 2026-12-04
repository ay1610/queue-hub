# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Viewers** who want to keep track of what to watch and share titles with people they know. They come back to add a title, check their queue, or see what someone recommended.
- **Reviewers** (recruiters, engineers) judging the product's craft. They usually arrive through "Try the demo" as a Guest and form an opinion in the first minute.

The product must impress in the first minute and also hold up as a real tool that people use daily.

## Product Purpose

Queue Hub is a personal watch list for movies and TV shows, with trending titles and Recommendations between people. Success means a viewer finds something worth watching, saves it in one action, and passes good titles on to people they know.

## Positioning

Two mechanisms together set Queue Hub apart from Letterboxd, JustWatch and Trakt:

1. **Recommending to people:** a Member sends a title to someone they know, with a short message, and it lands in that person's watch list. It is personal and for a small circle, not a public review feed.
2. **Discovery:** finding something good to watch tonight, from trending movies and TV and where to stream them.

The watch list is where both of these end up.

## Operating Context

- Main routes: home, trending, movies, TV, search, title detail (`/movie`, `/tv`), watch list, and auth.
- Visitors get in by signing up as a Member (email and password) or by using "Try the demo", which creates a private Guest. Guests get sample Recommendations from the House account. A Guest's lists move to the new Member on sign-up. Guests inactive for 7 days are deleted.
- All title data, images, ratings and streaming info come from TMDB.
- Terms are defined in `GLOSSARY.md`: Member, Guest, House account, Recommendation, Title.

## Capabilities and Constraints

- Stack: Next.js App Router, React Query, Prisma/Postgres, Better Auth, Radix primitives, Tailwind, motion, next-themes. Deployed on Vercel.
- Watch-list toggles are optimistic and must match the database (TLA+ check in the `formal-watch-later` skill).
- Trending uses infinite scroll with virtualization.
- Only Members send and receive Recommendations, except the House account's samples to Guests.

## Brand Commitments

- The name is **Queue Hub**, and it stays.
- Both light and dark themes must keep working.
- TMDB attribution (logo and credit) must stay visible, as TMDB's terms require.
- Voice, logo, palette and typography are not decided yet; they are open for redesign.

## Evidence on Hand

- Live demo: https://queue-hub-tau.vercel.app
- `public/tmdb_logo.svg` for attribution.
- There are no testimonials, user counts or press. Do not invent any.

## Product Principles

1. **Taste over volume.** One title passed on by a person beats a hundred ranked by an algorithm.
2. **Tonight, not someday.** Discovery helps a viewer decide what to watch now.
3. **One action to save.** Adding to or removing from the watch list is instant and always correct.
4. **Credible in a minute.** The Guest path shows the whole product (queue, discovery, Recommendations) right away.
