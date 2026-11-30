# Browser runtime for the GitHub Pages build

`scripts/build-pages.sh` copies these files into `lib/static-runtime/` of a throwaway build folder and
`scripts/static/prepare.py` rewires that copy so the same pages, queries, seed and actions run in the
browser against SQLite (sql.js) saved in IndexedDB. The server app never imports anything here.

- `db.ts` replaces `lib/db.ts` (same `all` / `one` / `run` API, sql.js underneath, saved to IndexedDB)
- `auth.ts` replaces `lib/auth.ts` (the "session" is a family id in localStorage)
- `bridge.ts` stands in for `revalidatePath` / `redirect` and keeps photo uploads in the database
- `route.tsx` runs a page's own server function in the browser and re-runs it after each action
- `slots.tsx` replaces `components/static-slots.tsx` (sample-house button, start-a-family form, sign out, PDF, photos)
- `not-found.tsx` renders pages for children added on this device, whose URLs were not built ahead of time
