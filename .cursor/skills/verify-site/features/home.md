# Home

The homepage introduces Stefan and links to four essays, the writing index, working-with-me, and the music side.

## Sub-features

- `home-name`: the page heading is Stefan Christensen.
- `home-essay`: at least one essay link goes to `/posts/<slug>/` and that URL returns 200.
- `home-sides`: the writing and music tabs are in the HTML.

## How to get to it (user POV)

- Open `/`.
- The header name links to `/`.

## Driving it with curl

Preconditions: preview is up on `http://127.0.0.1:4322` as in the skill Launch.

- Fetch the page: `curl -sS -D /tmp/verify-site-evidence/home.headers -o /tmp/verify-site-evidence/home.html http://127.0.0.1:4322/`
  The status line is `HTTP/1.1 200` and the body contains `<h1` and `Stefan Christensen`.
- Read an essay href from that file (an `href` starting with `/posts/` and ending with `/`, not `.md`).
  `curl -sS -o /tmp/verify-site-evidence/home-essay.html -w '%{http_code}\n' http://127.0.0.1:4322/posts/unglamorous-core-of-payments/`
  The code is `200` and the body contains `The Unglamorous Core of Payments`.
- Confirm the side tabs exist: `rg -n 'data-side-tab="b"' /tmp/verify-site-evidence/home.html` prints a match.

## Gotchas

- `#side-b` is applied by the page script. There is no `id="side-b"` element. Do not treat a missing anchor of that name as a broken link.
- The music panel is in the HTML with the `hidden` attribute. It is not a separate route.
