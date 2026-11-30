# HomeBase public preview: how to republish

Live preview: https://zionxai5000.github.io/homebase/
Repo: https://github.com/zionxai5000/homebase (public)
Source of truth for the code: Cursor Origin `anthony-blow/homebase-hub` (private). This repo was imported
from Origin commit `9d52278641687b0a388ebc99c99eaa07f3c67168`, with every file checked against Origin's blob hashes.

The preview is a static export with the sample family (June Hale, Ruth, Caleb, Miriam) baked in at build time.
No server, no database, no AI calls, no sign-in. Forms say "nothing is saved". Pages carry `noindex` and
`robots.txt` disallows crawlers. A footer shows "Last updated <date>" so each republish is visible.

## Republish by hand (works today)

On the box, from `/workspace/homebase/app-repo`:

```bash
git pull                       # or bring in the new changes from Origin first (see below)
npm ci
TMPDIR=/workspace/homebase scripts/build-pages.sh /homebase   # builds ./site-export, runs the secret check
# publish site-export to the gh-pages branch
rm -rf /tmp/hb-gh-pages && git worktree add -f /tmp/hb-gh-pages gh-pages
find /tmp/hb-gh-pages -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a site-export/. /tmp/hb-gh-pages/
(cd /tmp/hb-gh-pages && git add -A && git commit -m "Publish preview $(cat build.txt)" && git push origin gh-pages)
git worktree remove --force /tmp/hb-gh-pages
```

GitHub Pages picks it up in about a minute. Confirm with
`curl -s https://zionxai5000.github.io/homebase/build.txt`.

`scripts/build-pages.sh` builds in a throwaway copy: it drops `app/api`, swaps `app/actions.ts` for the
client-side stand-ins in `scripts/static/actions.ts`, unsets any `LLM_*` keys, and refuses to finish if
`scripts/check-export.py` finds a key, token, `.env` or database file in the output.

## Bringing in changes from Cursor Origin

The Cursor cloud agent works in Origin `anthony-blow/homebase-hub`. The box has no Origin git login, so changes
come over through the cursor-origin tools (get_git_tree + get_file_contents at the new commit, verified by blob
SHA; see `/workspace/homebase/import-origin.py`), or the cloud agent can push to this GitHub repo directly.
Keep the static-mode edits (files that mention `STATIC_SITE`) when merging.

## Turn on auto-deploy (needs Alex once)

The box's GitHub login (zionxai5000) lacks the `workflow` scope, so GitHub rejects pushes that contain
`.github/workflows/*`. Alex runs this once on the box and approves the device code in his browser:

```bash
gh auth refresh -h github.com -s workflow
```

Then:

```bash
cd /workspace/homebase/app-repo
mkdir -p .github && git mv deploy/github-workflows .github/workflows
git commit -m "Turn on Pages auto-deploy" && git push
gh api -X PUT repos/zionxai5000/homebase/pages -f build_type=workflow
```

After that, every push to `main` rebuilds and republishes the same URL.
