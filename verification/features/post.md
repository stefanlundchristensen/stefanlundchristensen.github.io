# A published post

A visitor reads an essay. AI tools get the same one as plain markdown.

Script: [`journeys/post.spec.mjs`](../journeys/post.spec.mjs)

## Steps

1. From `/posts/`, open "The Unglamorous Core of Payments".
2. Scroll halfway down.
3. Go to the end of the essay and follow "More writing".
4. Open the essay again and request its markdown copy.

## Proof

- The essay opens at `/posts/unglamorous-core-of-payments/`.
- The end of the essay links back to `/posts/`.
- The page points to its `.md` copy, and the copy contains the title.

## Good to know

- The script uses this one post by its address. If it is unpublished, pick another.
