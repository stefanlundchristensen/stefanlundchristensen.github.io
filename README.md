# stefanchristensen.me

Personal website built with [Astro](https://astro.build). Copenhagen fog design: soft white and blue-grey, a slate dark theme, Inter typography, and markdown-based essays. The homepage is a record with three sides: Writing (A), Music (B), and a Side C found by turning past B.

## Requirements

- Node.js 22.23.4 or newer. `package.json` pins it for [Volta](https://volta.sh) (`volta.node`) and states it as `engines.node`. The GitHub Actions workflow reads the same field, so local and CI use one version.
- npm (installed with Node)
- Python 3 for `npm run validate`; the wedding checks use only its standard library
- Chromium for `npm run verify`: `npx playwright install chromium`, once per machine

## Quick start

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## Production-like local demo

```bash
npm ci
npm run validate
npm run preview -- --host 127.0.0.1 --port 4322
```

`npm run check:site` covers the main routes and internal links from `dist/`, and `npm run verify` drives the visitor journeys in Chromium on port 4322, so stop this preview before running it. Open `http://127.0.0.1:4322/` to look at the main surface yourself: `/`, `/about/`, `/experience/`, `/now/`, `/posts/`, a `/posts/<slug>/` page, and `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`.

Browser QA checklist before an external demo:

- Desktop and mobile widths render without horizontal overflow.
- Side A / Side B navigation, direct Side B links, and theme toggle work.
- The record and the arrow keys turn the sides; the ink dots change the accent in both themes.
- Sitemap, `llms.txt`, and markdown post mirrors return HTTP 200.

## npm scripts

| Script                        | What it does                                                                                  |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run dev`                 | Local development server at `http://localhost:4321`.                                          |
| `npm run build`               | Static site in `dist/`.                                                                       |
| `npm run preview`             | Serves the last build locally.                                                                |
| `npm run validate`            | The full gate; see below. CI runs it on every pull request and push.                          |
| `npm run audit`               | `npm audit`; fails on an advisory off the dated allowlist, or when it cannot read the report. |
| `npm run lint`                | ESLint over source, scripts and wedding JavaScript (`eslint.config.mjs`); warnings fail.      |
| `npm run format`              | Prettier writes the formatting; `.prettierrc.json` and `.prettierignore` set its scope.       |
| `npm run format:check`        | Fails when any file in Prettier's scope differs from its formatted form.                      |
| `npm run check`               | Astro type and content checks (`astro check`); warnings fail too.                             |
| `npm run check:published`     | Pages read published posts only through the shared helper, so drafts stay hidden.             |
| `npm run check:contact`       | The profile URL matches `src/data/stefan.ts` on every page that repeats it.                   |
| `npm run check:figures`       | Every line of a step figure is in the essay it sits beside.                                   |
| `npm run check:components`    | No component file sits unused.                                                                |
| `npm run check:discovery`     | `robots.txt` names the sitemap the build emits.                                               |
| `npm run check:docs`          | Instruction files name only npm scripts and paths under the checked folders that exist.       |
| `npm run check:scripts`       | Tests of the audit gate and four check scripts, on real readings and seeded defects.          |
| `npm run check:wedding`       | `public/wedding/index.html` and the wish list page match `build.py`.                          |
| `npm run check:wedding-tools` | The wedding checks in `wedding-tools/` (see below).                                           |
| `npm run check:og`            | Open Graph cards are fresh.                                                                   |
| `npm run check:pages`         | Pins visible text of `/`, `/about/`, `/now/` and `/posts/`. Not essay bodies.                 |
| `npm run check:site`          | Serves `dist/` and checks pages, internal links and `<meta>` URLs.                            |
| `npm run og`                  | Regenerates the Open Graph cards in `public/og/`.                                             |
| `npm run favicons`            | Regenerates the PNG favicon fallbacks from `favicon.svg`.                                     |
| `npm run verify`              | Builds the site and drives the visitor journeys in Chromium; see `verification/README.md`.    |
| `npm run verify:tier`         | Prints the Tier A or Tier B reading of the current changes; see `verification/README.md`.     |

## Validation and release checklist

`npm run validate` runs, in order: `audit`, `lint`, `format:check`, `check`, `check:published`, `check:contact`, `check:figures`, `check:components`, `check:discovery`, `check:docs`, `check:scripts`, `check:wedding`, `check:wedding-tools`, `check:og`, `build`, `check:pages` and `check:site`. The wedding tools check runs `wedding-tools/check.py`, `wedding-tools/check-form.cjs`, `wedding-tools/check-wishes.cjs` and `node --check public/wedding/assets/site.js`.

When publishing content changes:

1. Refresh OG cards with `npm run og`.
2. Re-run `npm run validate`.
3. Commit the markdown/content changes and any refreshed `public/og/*.png` files together. If the visible text of `/`, `/about/`, `/now/` or `/posts/` changed, update `proof/pages.sha256` in that same change: `npm run check:pages` prints the new hash, and it goes on that route's line in the form `<hash>  <route>`. Validate fails when a hash differs and the pin file was not updated.

The GitHub Actions workflow (`.github/workflows/astro.yaml`) has two jobs. The `check` job runs `npm ci` and `npm run validate` on every pull request and every push to `main`; it is the required check. The `deploy` job runs only on pushes to `main` and deploys `dist/` to GitHub Pages; it is the only job with `pages: write` and `id-token: write`. `.github/workflows/verify.yaml` runs the gate, the visitor journeys and the tier report on pull requests (see `verification/README.md`). Actual Pages settings, DNS for `stefanchristensen.me`, and HTTPS enforcement need to be checked in GitHub/domain admin tools; do not put secrets in this repository.

Dependabot (`.github/dependabot.yml`) opens one grouped monthly pull request for npm and one for GitHub Actions. It skips TypeScript major versions, because `@astrojs/check` and `typescript-eslint` declare TypeScript peer ranges that stop before the next major, and one out-of-range major makes `npm ci` fail for the whole group. Move TypeScript to a new major by hand once both accept it. `package.json` overrides pin css-select 7.0.0, css-what 8.1.0 and domutils 4.1.2; Dependabot will not move those pins, and they come out once svgo declares css-what ^8.1 and css-select ^7.

## How /wedding is built

`/wedding/` is a static page inside this repository, in `public/wedding/`. Its two generated pages, `index.html` and `oenskeliste/index.html`, come from `wedding-tools/build.py`; run `python3 wedding-tools/build.py` from the repository root after changing them. `npm run check:wedding` fails if the committed HTML differs from what the script writes. The wish list is read from `public/wedding/wishes.yaml` when the page loads, so changing it needs no build. The RSVP form and the wish reservations use two Google Apps Scripts, set up as described in [wedding-tools/README.md](wedding-tools/README.md). Guest-facing print previews live in `public/wedding/tryk/`: `index.html` is a copy of the print overview in the private Bryllup repository, and `filer/` holds its name-free print PDFs. Edit the source there, then copy.

## Where the private Bryllup repository fits

The wedding work is split across two repositories:

- **This repository** owns the live wedding site at `/wedding/`, deployed with the rest of the site.
- **Bryllup** is a private repository that owns the print and design sources: the invitation, print pages, icons and the guest list. It is not public, so guest data never lives here.
- Copies go **one way only, from Bryllup to this repository**, by hand. The print pages and `wedding-tools/icons.py` are the copied files. Nothing is copied back.

## Pull request conventions

- Pull requests are **squash merged**. The squash commit takes the pull request title, so the title is the commit message on `main`.
- Titles follow Conventional Commits: `type(scope): summary` or `type: summary`, with `type` one of `feat`, `fix`, `chore`, `test`, `refactor`, `docs` or `perf`.
- The `check` job must pass before a pull request is merged.

## Public copy decisions before external demos

Confirm these owner decisions before treating the public site as current:

- Whether `/now/` should still show “Last updated: July 2026”.
- Whether LinkedIn-only contact is enough, or whether direct email/calendaring should be added.
- Whether the displayed metrics are approved for public use as written. Testimonials are kept in `src/data/stefan.ts` but no page shows them.
- Which draft posts, if any, should be published; drafts remain hidden until `draft: false`.

## Adding a new post

Create `src/content/posts/your-post-slug.md`:

```yaml
---
title: 'Your Post Title'
date: 2026-05-07
draft: true
tags: ['topic']
categories: ['Category']
description: 'One-line description.'
---
Your markdown content here.
```

Set `draft: false` when ready to publish.

## Design

- Shared colours and typography: `src/styles/tokens.css`.
- Reading styles: `src/styles/global.css`; page layouts in `src/layouts/`.
- Shared navigation: `src/components/SiteHeader.astro` and `SiteFooter.astro`.
- Homepage: `src/pages/index.astro`. Side B can be linked directly with `/#side-b`.
- Social images: `npm run og`; favicon fallbacks: `npm run favicons`.

Before publishing, run `npm run build` and check the homepage, archive, an essay,
and a personal page on mobile and desktop in both themes. Existing URLs,
Markdown mirrors, and structured metadata are retained.
