# Verification

Proves that a visitor can still use the site. It needs Node, npm and a Chromium that Playwright installs, and no particular agent or editor.

```bash
npm ci
npx playwright install chromium   # once per machine
npm run verify
```

## What it does

1. **Launch.** Builds the site and serves it on `127.0.0.1:4322`. If that port is in use it stops, so it never tests someone else's server.
2. **Doctor.** Checks that the server is this site, that the journey map is complete, that the Google endpoints are faked and that `wishes.yaml` is well formed. If one fails, no journey runs.
3. **Journeys.** Drives each journey below at phone (375 px) and desktop (1280 px) size.
4. **Evidence.** Saves everything in `verification/evidence/`, which git ignores and each run replaces.
5. **Cleanup.** Stops the server. The evidence stays.

Nothing leaves the machine. The browser can only reach the local server. The wedding page's two Google Apps Scripts are answered by fakes, so no reservation or reply is ever real. The wish-list fake runs the repo's own `wedding-tools/wishes-apps-script.gs` on rows in memory.

## Evidence

| Path in `verification/evidence/` | What it is                                                  |
| -------------------------------- | ----------------------------------------------------------- |
| `screenshots/`                   | One picture per key state, ending in `-phone` or `-desktop` |
| `report/index.html`              | Every step and its result                                   |
| `results.json`                   | The same, for scripts                                       |
| `server.log`                     | Build and server output                                     |
| `failures/`                      | Screenshot and page state of anything that failed           |

On a pull request, download it as the `verification-evidence` artifact from the "Verify pull request" run.

## Journeys

Each journey has a description in `features/` and a script with the same name in `journeys/`. The doctor fails if one is missing.

- [Home](features/home.md)
- [Writing index](features/writing.md)
- [A published post](features/post.md)
- [About](features/about.md)
- [Wedding page](features/wedding.md)
- [Wish list](features/wish-list.md)

When a pull request changes what a visitor does, change the description and the script in the same pull request.

## Tiers

The "Verify pull request" workflow ends by writing a tier, with reasons, to the run's summary. **It is a report. Nothing merges by itself.**

- **Tier A:** every changed file is on the list in [tier-a-paths.txt](tier-a-paths.txt), `npm run validate` and all journeys pass, and no contract changes.
- **Tier B:** everything else.

These count as a contract change even in a listed file:

- A file is deleted or renamed.
- A post is published, unpublished or gets a new address.
- An existing wish gets a new title or quantity. Reservations are stored under the title.

A pull request is judged by the rules on `main`, not by its own copy. To see the path result locally, run `npm run verify:tier`. It says Tier B there, because the two checks count as not run.

### The auto-merge switch

The workflow has an `auto-merge` job for Tier A. It is off unless the repository variable `TIER_A_AUTO_MERGE` is exactly `true`. That variable does not exist, and only Stefan should create it. Delete it to switch the job off again.

When on, the job squash-merges non-draft Tier A pull requests from branches in this repository, then starts the deploy.
