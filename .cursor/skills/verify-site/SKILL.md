---
name: verify-site
description: Drive stefanchristensen.me locally over HTTP and prove pages, feeds, and internal links resolve. Use when changing routes, markup, the sitemap, or the wedding pages.
---

# Verify the site

The site is a static Astro build. A visitor opens HTML. Proof is an HTTP response plus the next link resolving, not a green typecheck.

## Launch

From the repository root, with dependencies already installed (`npm ci`):

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4322
```

Ready when `curl -sf http://127.0.0.1:4322/` prints HTML that contains `Stefan Christensen`. Preview has no separate data directory and no login. Two previews cannot share port 4322. Refuse to drive a preview you did not start.

`npm run check:site` is the crawl. It serves `dist/` itself on `127.0.0.1:8765` and does not use port 4322. Run it after `npm run build`. CI runs it at the end of `npm run validate`.

## Doctor

Read-only. Run this before driving when anything looks off.

```bash
curl -sf -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4322/
curl -sf http://127.0.0.1:4322/ | head -c 200
```

The status must be `200` and the body must contain `Stefan Christensen`. If the port is closed, start preview as in Launch. If something else is bound to 4322, do not kill it by name. Stop only the preview process this run started, then pick it up again.

`node scripts/check-discovery.mjs` answers a different question: does `robots.txt` name the sitemap this repo actually emits? It does not need a server.

## Drive

Use `curl` against `http://127.0.0.1:4322`. The feature files under `features/` have the routes and the strings that must appear.

Prefer the path in the HTML (`href`, `id`) over screen coordinates. Draft posts are not in the build. A link to a draft is a failure, not a page to preview by flipping `draft`.

The full internal-link crawl, including anchors and the sitemap locs, is:

```bash
npm run build
npm run check:site
```

## Evidence

Write proof under `/tmp/verify-site-evidence/`. `npm run check:site` appends nothing over that directory except `check-site.log` (one `GET` line per route it fetched). For a feature driven by hand, save the curl body and the HTTP status:

```bash
mkdir -p /tmp/verify-site-evidence
curl -sS -D /tmp/verify-site-evidence/home.headers -o /tmp/verify-site-evidence/home.html http://127.0.0.1:4322/
```

The proof is the action and the resulting state. A header dump shows the status. The HTML shows the link you followed. Then curl that link and save it beside the first file. Do not treat a screenshot of the final screen as the only proof.

## Cleanup

Stop the preview process you started (the `npm run preview` pid). Do not kill every `node` on the machine. `check:site` kills the Python server it spawned. Leave `/tmp/verify-site-evidence/` in place. Cleanup removes the server, not the proof.

## Helpers

- `node scripts/check-discovery.mjs` checks `robots.txt` against the sitemap generator. Optional `--root <checkout>` for an old tree.
- `npm run check:site` serves `dist/` on port 8765, fetches the sitemap and the main routes, and checks every internal `href` and `src`.
- `npm run check:site` writes `/tmp/verify-site-evidence/check-site.log`.
