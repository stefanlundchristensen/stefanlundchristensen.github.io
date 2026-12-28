# Wedding tools

The tools behind `/wedding/`, the wedding page on stefanchristensen.me. The page itself lives in `public/wedding/` of this repository, and this folder holds the scripts that build and check it.

- `build.py` writes `public/wedding/index.html` and `public/wedding/oenskeliste/index.html` from one shared template and the wish list in `public/wedding/wishes.yaml`. Edit copy here, then run `python3 wedding-tools/build.py` from the repository root. CSS and JavaScript are edited directly in `public/wedding/assets/`.
- `drawings.py` draws the small ink picture for each wish. Add a function there and run it to draw a new one.
- `icons.py` draws the programme icons. It is a copy of the file in the private Bryllup repository, which owns it; copies go one way, from Bryllup to here.
- `check.py`, `check-form.cjs` and `check-wishes.cjs` check the pages, the RSVP form and the wish list. `npm run validate` runs them through `npm run check:wedding-tools`, together with a byte-for-byte check that the committed HTML matches `build.py`.
- `rsvp-apps-script.gs` and `wishes-apps-script.gs` are the two Google Apps Scripts behind the RSVP form and the reservations. They are not deployed from this repository; they are pasted into Google Sheets (see below).

Preview locally from the repository root with `python3 -m http.server 8000 --directory public`, then open `http://localhost:8000/wedding/`.

## Wish list

The wish list is its own page, `/wedding/oenskeliste/` (built by `build.py`). The front page does not open it: both wish-list links there are placeholders. The wishes live in `public/wedding/wishes.yaml`. To add one, copy the example block in that file, remove the `#` signs and fill in `title` (and optionally `note` and an `https` `link`). Setting `reserved: true` yourself marks a wish as taken for good: it turns grey, gets a "Reserveret" tag, loses its link, and guests cannot remove that mark. Commit the file through a pull request (the GitHub web editor can open one); once its check passes and it is merged, the change goes live. The page reads the file when it loads, so no build step is needed. Until the file has at least one wish, the page keeps "Ønskelisten kommer her."

Each wish has a small ink drawing: `drawing: kagefad` shows `public/wedding/assets/oensker/kagefad.svg`. Without `drawing` the card shows the heart.

Add `quantity: 7` to a wish that guests may reserve in part, such as seven plates. The page then shows "2 af 7 reserveret, 5 tilbage" and asks how many when a guest reserves or removes. When all are reserved it turns grey but keeps its link, because several guests may still have to buy theirs. Without `quantity`, one reservation covers the whole wish.

### Guests reserve and unreserve themselves

Each wish gets a "Reservér" button. A reserved wish turns grey and gets a "Fjern reservation" button, so a guest who clicked by mistake can undo it. It is a trust model: anyone can remove any reservation (they are asked to confirm first), and nothing about the guest is stored, so you cannot see who reserved what.

GitHub Pages cannot store a click, so the reservations live in a second small Google Apps Script (`wishes-apps-script.gs`), the same kind as the RSVP one. It keeps one tab, "Reserveret", with the title of each reserved wish and when it was reserved. A reservation is stored by the wish's **title**, so renaming a reserved wish in `wishes.yaml` drops its reservation. Deleting a row in the tab removes that reservation. A wish with a `quantity` gets one row per reserved piece, titled `<title> · 1`, `<title> · 2` and so on; the script itself treats them as ordinary titles.

Until the script is set up, or whenever it does not answer, the page still lists every wish from `wishes.yaml`, without buttons, and says the newest reservations cannot be shown right now.

Setup (once, about ten minutes):

1. Create a **new** Google Sheet (e.g. "S + C ønsker"). Use a new one rather than the RSVP Sheet, so the RSVP script is not touched.
2. In the Sheet: Extensions → Apps Script. Replace the sample code with the contents of `wishes-apps-script.gs`. Save. Pick `setup` in the function menu and press Run once: it creates the "Reserveret" tab.
3. Deploy → New deployment → type "Web app". Execute as: **Me**. Who has access: **Anyone**. Approve the permission Google asks for (edit this spreadsheet). The script sends no mail.
4. Copy the web app URL (`https://script.google.com/macros/s/…/exec`). Opening it in a browser should show `{"ok":true,"service":"S + C ønsker","reserved":[]}`.
5. Paste the URL into `public/wedding/assets/config.js` as `wishesEndpoint` and commit.
6. On the page, reserve a wish, reload, open the page on your phone too, then remove the reservation again. Check the row appears and disappears in the "Reserveret" tab.

After changing the script, use Deploy → Manage deployments → edit → Version: New version, which keeps the URL.

## Enable real RSVPs (Google Sheet + mail)

GitHub Pages hosts static files; it does not receive form submissions. The form posts to a small Google Apps Script (`rsvp-apps-script.gs`) that adds a row to a Google Sheet and sends a notification mail. It stays closed until the steps below are done.

1. Create a new Google Sheet (any name, e.g. "S + C svar") in the Google account that should own the answers.
2. In the Sheet: Extensions → Apps Script. Replace the sample code with the contents of `rsvp-apps-script.gs`. Optionally set `NOTIFY_EMAIL` at the top (empty = the account's own address). Save. Then pick `setup` in the function menu and press Run once: it creates the "Svar" tab and an "Overblik" tab with live totals, all allergies and all song wishes.
3. Deploy → New deployment → type "Web app". Execute as: **Me**. Who has access: **Anyone**. Approve the permissions Google asks for (edit this spreadsheet, send mail as you).
4. Copy the web app URL (`https://script.google.com/macros/s/…/exec`). Opening it in a browser should show `{"ok":true,"service":"S + C RSVP"}`.
5. Paste the URL into `public/wedding/assets/config.js` as `rsvpEndpoint` and set `rsvpOpen: true`.
6. Send a test answer from the page (yes and no). Check the row in the "Svar" tab and the mail. Delete the test rows afterwards.

After changing the script, use Deploy → Manage deployments → edit → Version: New version. That keeps the same URL. A "New deployment" gives a new URL.

One response per invitation: guest names, email, yes/no, conditional guest count, allergies and other needs, optional message. A decline hides and excludes attendance-specific inputs. Data is sent by POST to the script, never saved in Git, localStorage or URL parameters. The success message appears only when the script itself answers `{"ok":true}`. Failure retains entered values; an ambiguous timeout asks the guest to check directly rather than assume failure. RSVP stays disabled if `rsvpEndpoint` is missing or is not a script.google.com web app URL. The script ignores submissions that fill the hidden honeypot field, escapes text that would run as a spreadsheet formula, and does not mail guests (so it cannot be used to send mail to strangers). Google's free quota is about 100 mails a day.

The `noindex` directive discourages search indexing; it is not access control. GitHub Pages content is public. Do not add guest lists or private event details unless you intend visitors with the link to read them.
