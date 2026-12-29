# Wish list

A guest reserves a gift, and can undo it. The list has its own page, `/wedding/oenskeliste/`.

Script: [`journeys/wish-list.spec.mjs`](../journeys/wish-list.spec.mjs)

## Steps

1. Open `/wedding/oenskeliste/`.
2. Reserve the first free wish, reload, then remove the reservation.
3. Reserve one piece of a wish that has a quantity.

## Proof

- The wish turns grey and the page confirms it. The reload keeps it, and removing it frees the wish.
- The piece counter goes up by one.
- The fake script stores exactly the expected title after each step.

## Good to know

- The script picks whichever wish is free, so editing `wishes.yaml` does not break it. If none is free, the report notes that step as not checked.
- Reservations run on the repo's copy of the Apps Script. The deployed copy could differ.
