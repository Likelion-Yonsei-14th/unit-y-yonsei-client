# Mock-mode deploy for the client

**Date:** 2026-06-01
**Status:** Approved

## Problem

The prod API (`https://api.jellyu-yonsei.com`) and its S3 bucket (`daedongje-s3`) are about to be
torn down after the festival. The client must keep working as a static, self-contained demo. A full
snapshot of every public GET response already exists at `unit-y-yonsei-server/client-mock/api/`
(704 JSON files, `{success,data,error}` wrappers, PII-scrubbed, captured 2026-06-01).

Goal: serve that snapshot from the client itself, toggled by a Vercel deploy option, so a mock
deployment needs no live server.

## Approach

Custom **axios adapter** installed on `axiosInstance` only when `VITE_USE_MOCK === 'true'`. The
adapter resolves responses from bundled static JSON / an in-memory store instead of the network. All
existing call sites (`apis/performance.ts`, `booth.ts`, `home.ts`, `more.ts`) stay unchanged.

Rejected: request-interceptor short-circuit (awkward to return synthetic responses); MSW (extra
dependency + service worker shipped to Vercel — overkill for a frozen snapshot).

## Layout

```
public/mock/
  api/**            copy of client-mock/api/** (704 JSON), image URLs rewritten to /mock/images/...
  images/**         702 S3 images downloaded locally (booth|menu|notice|performance)
src/apis/mock/
  index.ts          adapter + route table
  reservations.ts   stateful in-memory reservation store
  data.ts           static JSON fetch + booth-list merge/filter helpers
src/apis/axiosInstance.ts   conditionally sets `adapter`
scripts/fetch-mock-images.sh  one-time S3 download + URL rewrite (already run)
```

## Data flow

`VITE_USE_MOCK=true` (set in Vercel → Project Settings → Environment Variables, Production env).
When true, `axiosInstance` is built with a custom `adapter`. The adapter:

1. Normalizes the request URL — strips both `VITE_API_BASE_URL` and the hardcoded
   `https://api.jellyu-yonsei.com` that `more.ts` uses — to a `/api/...` path + HTTP method.
2. Matches it against the route table; returns an axios-shaped response whose `data` is the
   `{success,data,error}` wrapper (so call sites reading `.data.data` keep working).
3. Unmatched routes resolve to `{success:true,data:null,error:null}` so the UI degrades, never throws.

## Route table — GET (static)

Served directly from `public/mock/api/`:
`/api/home/*`, `/api/performances`, `/api/performances/live-stages|timetable`,
`/api/performances/{id}[/setlists|/images]`, `/api/booths/reservable|festival-day`,
`/api/booths/{id}[/menus|/images]`, `/api/notices[/{id}]`, `/api/barrier-free-infos`,
`/api/lost-items`.

Computed (snapshot can't hold every filter combo):

- `GET /api/booths` — merge `booths/list_page0.json` + `list_page1.json`, filter by
  `date`/`sector`/`isFoodTruck`/`isFood` query params, return paginated `{content,page,size,...}`.
- `GET /api/booths/search?keyword=` — merge lists, case-insensitive substring match on
  `name`/`organization`/`description`.

## Route table — writes (stateful, in-memory; reset on refresh)

- `POST /api/reservations/booths/{boothId}` — create a reservation; return
  `{id, boothName, bookerName, phoneNumber, partySize, createdAt, aheadOfMe, status}`.
  `aheadOfMe` seeded from the booth's `waitingCount`. Stores `pin` for later lookup.
- `POST /api/reservations/my` — look up created reservations by `bookerName`+`phoneNumber`(+`pin`);
  return `[{id, status, booth:{...}}]` with `booth` hydrated from booth JSON.
- `PATCH /api/reservations/{id}/status` — mark cancelled.
- `PATCH /api/reservations/{id}` — update booker/phone/party-size.
- Fire-and-forget: `POST /api/booths/{id}/clicks`, `POST /api/performances/{id}/cheer-messages`,
  `POST /api/info/reviews` — return canned `{success:true}`.

## Images

`scripts/fetch-mock-images.sh` downloads all 702 referenced S3 images into `public/mock/images/`
(preserving `booth|menu|notice|performance` subpaths) and rewrites the URLs in
`public/mock/api/**.json` from the S3 host to `/mock/images/...`. Run once while S3 is alive.
Adds ~60–90 MB of committed binaries — the cost of a fully self-contained mock.

## Vercel

No `vercel.json` change for the toggle. Set `VITE_USE_MOCK=true` in Project Settings →
Environment Variables for the Production (or a Preview) environment. Unset = real API, so dev and
existing deploys are unaffected. Documented in README.

## Testing

`npm run build` with the flag on and off. `vite preview` spot-check: home, booth list (with date/
sector/foodtruck filters), booth detail + images, performance list/detail, notices render; and a
reservation create → lookup → cancel round-trips against the in-memory store.
