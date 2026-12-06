# Writing index

`/posts/` lists published essays grouped by year. Drafts are not listed.

## Sub-features

- `writing-list`: the index returns 200 and names a published essay.
- `writing-post`: an entry's `href` returns 200.

## How to get to it (user POV)

- Header link "Writing" (`href="/posts/"`).
- Homepage "All writing".

## Driving it with curl

Preconditions: preview is up on `http://127.0.0.1:4322`.

- `curl -sS -D /tmp/verify-site-evidence/writing.headers -o /tmp/verify-site-evidence/writing.html http://127.0.0.1:4322/posts/`
  Status 200. Body contains `The Unglamorous Core of Payments` and does not contain `How I Use AI` or the draft title `The Bottleneck Was Always Me` as an entry link. The draft file may be mentioned only if you opened the wrong tree.
- Follow the first `/posts/.../` href in the body and curl it. Status 200.

## Gotchas

- A draft with `draft: true` must not appear. If it does, the published-post helper is not the only filter. Do not "fix" the check by publishing the draft.
