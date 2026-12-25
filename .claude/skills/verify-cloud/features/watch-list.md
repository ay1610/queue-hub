# Watch list

## Sub-features

- Add or remove a Title. The button changes at once and the database follows.
- `/watch-list` shows saved Titles, then received Recommendations.

## How to get to it (user POV)

- The button on any Title card, and on `/movie/<id>` and `/tv/<id>`. Its label is "Watch Later" when not saved and "In Watch List" when saved.
- "Watch List" in the top navigation.

## Driving it with Playwright

`drive.sh watch-list` opens Inception (`/movie/27205`), which every Guest starts with, removes it and adds it back. It passes when the toast and the `WatchLater` row agree each time.

## Gotchas

- Needs TMDB. Without it the Title page has no button and the journey fails.
- Fast double clicks are covered by `__tests__/app/(site)/watch-list/double-remove.test.tsx`, not here.
