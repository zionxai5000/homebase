# HomeBase on GitHub Pages: how it publishes

Live app: https://zionxai5000.github.io/homebase/
Repo: https://github.com/zionxai5000/homebase (public)
Original code: Cursor Origin `anthony-blow/homebase-hub` (private), imported from commit
`9d52278641687b0a388ebc99c99eaa07f3c67168` with every file checked against Origin's blob hashes.

## What the public site is

The full HomeBase app, running entirely in the visitor's browser. `scripts/build-pages.sh` builds a
throwaway copy in which `scripts/static/prepare.py` swaps the server pieces for browser ones
(`static-runtime/`): the same pages, queries, seed data and actions run against SQLite (sql.js) that is
saved in that browser's IndexedDB. Each device has its own house; nothing is sent to HomeBase or anyone
else, there are no keys, no analytics, `noindex` on every page and `robots.txt` disallows crawlers.
The footer shows "Last updated <time>" so each publish is visible.

The real server app (`npm run dev` / `npm run build`) is unchanged.

## Auto-deploy (on)

`.github/workflows/pages.yml` runs on every push to `main`: `npm ci`, `scripts/build-pages.sh /homebase`
(which also runs the secret check in `scripts/check-export.py`), then deploys to Pages. Pages source is
"GitHub Actions". Watch runs at https://github.com/zionxai5000/homebase/actions.

So to update the live app: commit to `main` and push. That is all.

## Publish by hand (fallback)

From `/workspace/homebase/app-repo` on the box:

```bash
npm ci
TMPDIR=/workspace/homebase scripts/build-pages.sh /homebase
gh api -X PUT repos/zionxai5000/homebase/pages -f build_type=legacy -f "source[branch]=gh-pages" -f "source[path]=/"
rm -rf /tmp/hb-gh-pages && git worktree add -f /tmp/hb-gh-pages gh-pages
find /tmp/hb-gh-pages -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a site-export/. /tmp/hb-gh-pages/
(cd /tmp/hb-gh-pages && git add -A && git commit -m "Publish $(cat build.txt)" && git push origin gh-pages)
git worktree remove --force /tmp/hb-gh-pages
```

Switch back with `gh api -X PUT repos/zionxai5000/homebase/pages -f build_type=workflow`.

## Bringing in changes from Cursor Origin

The box has no Origin git login, so changes come over through the cursor-origin tools (get_git_tree +
get_file_contents at the new commit, verified by blob SHA; see `/workspace/homebase/import-origin.py`), or
the cloud agent can push to this GitHub repo directly. Keep the edits that mention `STATIC_SITE` and
`static-slots`. If an upstream change breaks a rewrite, `prepare.py` stops the build with a clear message
instead of publishing a broken site.

## Test

`/workspace/homebase/app-shots/e2e.py <url> <prefix>` clicks through the app at phone size (sample house,
add a child, reload, new child page, lesson, records switcher, PDF, coach, architect, pods, waitlist,
sign out, start a family) and saves screenshots next to it.
