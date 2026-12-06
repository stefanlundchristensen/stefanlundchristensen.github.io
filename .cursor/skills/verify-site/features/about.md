# About

`/about/` is the short biography and links to experience, a post, working-with-me, and the music essay.

## Sub-features

- `about-body`: the page returns 200 and mentions Pleo.
- `about-experience`: the career-history link returns 200.
- `about-sitemap`: the sitemap lists `/about/`.

## How to get to it (user POV)

- Header link "About" (`href="/about/"`).

## Driving it with curl

Preconditions: preview is up on `http://127.0.0.1:4322`.

- `curl -sS -D /tmp/verify-site-evidence/about.headers -o /tmp/verify-site-evidence/about.html http://127.0.0.1:4322/about/`
  Status 200. Body contains `Pleo` and `href="/experience/"`.
- `curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4322/experience/` prints `200`.
- `curl -sS http://127.0.0.1:4322/sitemap.xml | rg '/about/'` prints a loc.

## Gotchas

- `/about` without the trailing slash is not the canonical path. Use `/about/`.
- The LinkedIn link is absolute and off-site. Do not require it to resolve inside `dist/`.
