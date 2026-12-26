# Home

A visitor meets Stefan on the front page and picks something to read.

Script: [`journeys/home.spec.mjs`](../journeys/home.spec.mjs)

## Steps

1. Open `/`.
2. Choose the "Music" side, then reload the page.
3. Switch to dark mode, then reload.
4. Go back to "Writing" and open the first essay.

## Proof

- The heading is "Stefan Christensen".
- The music side shows, the writing side hides, and the address ends in `#side-b`. The reload keeps it.
- Dark mode survives the reload.
- The essay page has the same title as the link.

## Good to know

- `#side-b` is set by a script. No element has that id.
