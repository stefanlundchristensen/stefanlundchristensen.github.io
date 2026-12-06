# A published post

A post page shows the essay, a link to its markdown mirror, and related posts.

## Sub-features

- `post-html`: `/posts/unglamorous-core-of-payments/` returns the essay.
- `post-markdown`: the `.md` mirror returns the same title.
- `post-feed`: `/rss.xml` contains the title.

## How to get to it (user POV)

- From `/posts/`, open an essay.
- From the homepage essay list.

## Driving it with curl

Preconditions: preview is up on `http://127.0.0.1:4322`.

- `curl -sS -o /tmp/verify-site-evidence/post.html -w '%{http_code}\n' http://127.0.0.1:4322/posts/unglamorous-core-of-payments/`
  Code `200`. Body contains `The Unglamorous Core of Payments` and `href="/posts/unglamorous-core-of-payments.md"`.
- `curl -sS -o /tmp/verify-site-evidence/post.md -w '%{http_code}\n' http://127.0.0.1:4322/posts/unglamorous-core-of-payments.md`
  Code `200`. Body contains the title.
- `curl -sS -o /tmp/verify-site-evidence/rss.xml -w '%{http_code}\n' http://127.0.0.1:4322/rss.xml`
  Code `200`. Body contains the title.

## Gotchas

- The markdown mirror is a built file, not a redirect to the HTML page. Both must return 200.
- Related posts at the bottom are other published essays. A draft slug there is a failure.
