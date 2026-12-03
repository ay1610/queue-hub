# Enrichment calls per page (browser network log, demo Guest, local DB seeded)

| Page | Before | After |
| --- | --- | --- |
| /home (server render) | `postBatch` HTTP hop: external-ids/batch + run-time/batch + title-rating/batch logged by the server inside the `GET /home` request | none: server calls `enrichTitles` directly, `GET /home` alone |
| /trending/movies, first load (60 Titles, 3 TMDB pages) | 7 calls: 3x external-ids/batch, 2x run-time/batch, 2x title-rating/batch (chain re-fires as the list grows) | 3 calls: `POST /api/title-enrichment` x3, 20 Titles each |
| /trending/movies, after scroll (next page) | 7 calls | 3 calls |
| /trending/tv | 5 calls | 3 calls |
| /movie/550 | 1 call: `GET /api/run-time?imdbId=...` (after a client `external_ids` call to TMDB) | 1 call: `POST /api/title-enrichment` `{"titles":[{"id":550,"mediaType":"movie"}]}` |
| /tv/1396 | 2 calls: `GET /api/run-time`, `GET /api/title-rating` | 1 call: `POST /api/title-enrichment` `{"titles":[{"id":1396,"mediaType":"tv"}]}` |

Raw "before" log: network-before.txt
