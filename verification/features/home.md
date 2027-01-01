# Home

A visitor meets Stefan on the front page and picks something to read.

Script: [`journeys/home.spec.mjs`](../journeys/home.spec.mjs)

## Steps

1. Open `/`.
2. Choose the "Music" side, then reload the page.
3. Switch to dark mode, then reload. The toggle now offers light mode.
4. Go back to "Writing" and open the first essay.
5. Block browser storage, reload, and switch the theme. Nothing breaks, and the theme changes for that page.

## Proof

- The heading is "Stefan Christensen".
- The music side shows, the writing side hides, and the address ends in `#side-b`. The reload keeps it.
- Dark mode survives the reload, and the toggle reads "Switch to light mode" with the sun.
- The essay page has the same title as the link.
- With storage blocked, the page raises no error and the theme still changes.

## Good to know

- `#side-b` is set by a script. No element has that id.
