# A published post

A visitor reads an essay. Feed readers and AI tools get the same one.

Script: [`journeys/post.spec.mjs`](../journeys/post.spec.mjs)

## Steps

1. From `/posts/`, open "The Unglamorous Core of Payments".
2. Scroll halfway down.
3. Request the markdown copy and `/rss.xml`.

## Proof

- The essay opens at `/posts/unglamorous-core-of-payments/`.
- The reading progress bar grows with the scroll.
- The page points to its `.md` copy, and both the copy and the feed contain the title.

## Good to know

- The script uses this one post by its address. If it is unpublished, pick another.
