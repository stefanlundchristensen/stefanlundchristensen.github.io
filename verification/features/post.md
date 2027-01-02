# A published post

A visitor reads an essay. AI tools get the same one as plain markdown.

Script: [`journeys/post.spec.mjs`](../journeys/post.spec.mjs)

## Steps

1. From `/posts/`, open "The Unglamorous Core of Payments".
2. Scroll halfway down.
3. Find the footnote on the sentence about TIPS's direct participants. At desktop width, read it in the left margin, beside its paragraph; at phone width, tap its number to open it in place and tap again to close it. Then do the same with script turned off. At desktop width, read it again in the dark theme.
4. Go to the end of the essay and follow "More writing".
5. Open "Why 'Do You Support Faster Payments?' Is the Wrong Question". Read its figure, "From the bank's yes to the second bank", before pressing anything, then press "Step through", "Next" to the third step (9pm), "Next" to the last step, and "Show all". Read it again in the dark theme, and with script turned off.
6. Open the first essay again and request its markdown copy.

## Proof

- The essay opens at `/posts/unglamorous-core-of-payments/`.
- The footnote's note sits outside the reading column at desktop width, in light and dark themes, and does not push the page sideways at phone width.
- At phone width the note is hidden until its number is tapped, and hides again on a second tap. Script turned off changes nothing.
- The "Last refined" note sits in the reading column under the summary, with no more than 40px of empty space under it at desktop width.
- The rows of "From the tap to the gap" start and end on the reading column's edges.
- The end of the essay links back to `/posts/`.
- The figure shows all seven steps, both lines each, before any press; "Step through" marks one step current and folds the others to their names; "Show all" opens them again; the page does not scroll sideways at phone width. With script off every step stays open and no button shows.
- The page points to its `.md` copy, and the copy contains the title.

## Good to know

- The script uses this one post by its address. If it is unpublished, pick another.
- The footnote is the one on the TIPS sentence. If the essay's source figure changes, update the sentence it finds by text.
