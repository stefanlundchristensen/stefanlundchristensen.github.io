# Wedding page

A guest finds the practical details and answers the invitation. The page is in Danish.

Script: [`journeys/wedding.spec.mjs`](../journeys/wedding.spec.mjs)

## Steps

1. Open `/wedding/`.
2. Download the calendar file.
3. Open the question "Find vej".
4. Answer the invitation: yes, name, number of guests, diet, song, email, then send.

## Proof

- The heading and the countdown show.
- The calendar file contains an event.
- The answer to "Find vej" is visible.
- The page thanks the guest, and the fake script received exactly one reply with the typed values.

## Good to know

- The reply goes to a fake that always accepts. The live script is never called, so this does not prove that it works.
- The clock is set to 2 January 2027. From 7 March 2027 the page hides the reply form.
- Google Fonts is blocked, so screenshots use a stand-in font.
