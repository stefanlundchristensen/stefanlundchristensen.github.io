# AGENTS.md

Instructions for every coding agent working in this repository: Claude Code, Codex and crewmates. `CLAUDE.md` imports this file, so add rules here only.

## Overview

Personal professional website for Stefan Christensen, built with Astro and deployed to GitHub Pages. The design is "Copenhagen fog": soft white and blue-grey, a slate dark theme, and Inter typography. The homepage is a record: Side A (Writing), Side B (Music), and a Side C that is found by turning past B. Interior pages share an 880px shell with a notebook margin on the left and a 640px reading column, plus a common header/footer. `/about/` is the exception from 1100px wide: it sets its sections in three columns inside a 1200px shell (the `wide` prop on `Page.astro`) so the whole page fits a 1440 by 900 screen. Nothing plays sound and nothing moves on scroll.

## Development Commands

```bash
# Local development server
npm run dev

# Production validation gate: audit, lint, format check, Astro check, content, wedding, discovery and docs checks, tests of the check scripts, OG freshness, build, page-text pin, internal and meta links
npm run validate

# Preview production build locally
npm run preview
```

## Verification

Every pull request runs `npm run verify`: it builds the site, drives the mapped visitor journeys in a browser and saves screenshots as evidence. Run it before you open one. It needs Chromium once per machine (`npx playwright install chromium`) and port 4322 free, so stop any preview first. Evidence goes to `verification/evidence/`, which git ignores; CI uploads it as the `verification-evidence` artifact. [verification/README.md](verification/README.md) says how it works and when to update the journey map.

`npm run validate` hashes the visible text of `/`, `/about/`, `/now/` and `/posts/` and fails when a hash differs from `proof/pages.sha256` unless that file is updated in the same change. Essay bodies are not hashed. To update a pin, copy the hash the failing check prints into the file's line for that route (format: `<hash>  <route>`), then rerun `npm run check:pages`.

## Architecture

### Framework

Astro with plain HTML, CSS and small inline scripts; no UI framework ships to the browser. Static output deployed to GitHub Pages.

### Content Structure

- **Blog posts**: `src/content/posts/*.md` — standard markdown with frontmatter (title, date, draft, tags, categories, description)
- **Series**: `src/data/series.json` holds each series' title, one-line description and part count. A post joins one with the optional frontmatter fields `series` and `part`; the content schema rejects an unknown series or a part outside its count
- **Site data**: `src/data/stefan.ts` — bio, experience, education, contact, propositions. It is the source of career facts for `/experience/`, the Person JSON-LD (worksFor, jobTitle, alumniOf), `/llms.txt`, `/llms-full.txt` and `/cv.json` (JSON Resume, `src/pages/cv.json.ts`). The prose on `/about/`, `/now/` and the homepage is hand-written: when a career fact changes, check those pages too
- **Static pages**: `src/pages/about.astro`, `experience.astro`, `now.astro`, `working-with-me.astro` — HTML content in Astro components

### Key Directories

```
src/
  content/posts/     ← markdown blog posts (content collection)
  content.config.ts  ← collection schema
  data/stefan.ts     ← site-wide content data
  components/        ← header, footer, theme toggle, record, notebook entry
  layouts/           ← Base, Post, Page (Astro layouts)
  pages/             ← routes (index, posts/[slug], about, experience, now, working-with-me, 404)
  lib/               ← shared helpers: published posts, page index, OG visuals, llms profile, marginNotes.mjs (footnotes as notes)
  styles/            ← tokens.css (design tokens), global.css (styles)
public/              ← CNAME, robots.txt, og/, wedding/
```

### Interactive Components

There are no React islands. Every interactive part is plain Astro with a small inline script: the light and dark toggle in `SiteHeader.astro` (it stores the theme in `localStorage`; the pre-paint script in `Base.astro` applies it), `InkDots.astro` (accent picker), `CopenhagenTime.astro` (family-time line, logic in `src/lib/copenhagenTime.ts`), `StepFigure.astro` (press-to-step figure under an essay).

Footnotes become notes through a Sätteri hast plugin, `src/lib/marginNotes.mjs`, wired in `astro.config.mjs`. The notes need no script.

Each essay takes its accent from its topic, derived from frontmatter in `src/lib/topics.ts`. The "now on the turntable" line and the sleeve notes are edited by hand in `src/data/music.ts`. A changed essay sets `updated` and `revisionNote` together, as the Sources and revisions rule under Writing Style describes.

### Step figures

`StepFigure.astro` draws one press-to-step figure under an essay. The essay carries it as a data file beside it, `src/content/posts/<slug>.figure.json`: a title, an optional intro, two lane names and the steps, each a name and a line or list of lines per lane. `src/pages/posts/[...slug].astro` picks the file up by the essay's slug, so a draft's figure appears only when the draft publishes. Every line must be in the essay's own text; `npm run check:figures` fails otherwise, unless the file sets `"verbatim": false` (only the older payments figure does). A step's words are never a new claim.

### Design Tokens

Defined in `src/styles/tokens.css` as CSS custom properties:

- Colors: `--bg` (#f0f1ee), `--ink` (#343d40), `--accent` (#566e79), plus opacity variants; slate dark equivalents
- Typography: `--font-body` (Inter); `--font-display` aliases the body family
- Motion: hover speed (`--hover-speed`), with a reduced-motion override

### Deployment

GitHub Actions workflow at `.github/workflows/astro.yaml`:

1. Triggers on pull requests to `main`, pushes to `main` and manual dispatch
2. The `check` job runs `npm ci` → `npm run validate` on every trigger, with Node read from `package.json`
3. The `deploy` job deploys `dist/` to GitHub Pages only on a push to `main`; it alone holds `pages: write` and `id-token: write`

`.github/workflows/verify.yaml` runs on pull requests to `main`: the gate again, the visitor journeys, and a tier report (see [verification/README.md](verification/README.md)). Its jobs are not required checks; the required check is `check` from `astro.yaml`.

Custom domain: `stefanchristensen.me` (configured via `public/CNAME`)

### Node and dependencies

- Node is pinned in one place: `volta.node` and `engines.node` in `package.json`. Every workflow's `setup-node` reads that file (`node-version-file`), so local and CI use the same version. Bump both fields together.
- Dependabot opens one grouped monthly pull request each for npm and GitHub Actions (`.github/dependabot.yml`). It skips TypeScript major versions: `@astrojs/check` and `typescript-eslint` declare TypeScript peer ranges that stop before the next major, and one out-of-range major makes `npm ci` fail for the whole group. Move TypeScript to a new major by hand once both accept it.
- `package.json` overrides pin css-select 7.0.0, css-what 8.1.0 and domutils 4.1.2; Dependabot will not move those pins, and they come out once svgo declares css-what ^8.1 and css-select ^7.

## /wedding

`/wedding/` is a one-off wedding page inside this repository, served from `public/wedding/` with the rest of the site.

- Generated pages: `public/wedding/index.html` and `public/wedding/oenskeliste/index.html` come from `wedding-tools/build.py`. Edit `build.py` (or its inputs), run `python3 wedding-tools/build.py`, and commit the output. `npm run check:wedding` fails when they differ.
- Hand-edited files: `public/wedding/assets/` (CSS and JavaScript), `public/wedding/wishes.yaml` (the wish list, read at page load) and `public/wedding/assets/config.js` (public RSVP and wish endpoints).
- Lint: `npm run lint` covers `public/wedding/assets/*.js` and `wedding-tools/*.cjs`. The two `.gs` Apps Scripts are not linted: Google runs them, and their entry points (`doPost`, `doGet`) have no caller here.
- Checks in the gate: `npm run check:wedding-tools` runs `wedding-tools/check.py`, `check-form.cjs`, `check-wishes.cjs` and `node --check` on `site.js`.
- Google Apps Scripts (`wedding-tools/rsvp-apps-script.gs`, `wedding-tools/wishes-apps-script.gs`) are deployed in Google Sheets, not from this repository. Do not change their deployed URLs without updating `config.js`.
- Guest data stays out of this repository. Print and design sources live in the private Bryllup repository; `wedding-tools/icons.py` and the print pages are copied one way, from Bryllup to here.
- The page is public. `noindex` is not access control, so do not add guest lists or private event details.

## Standards for this project

These ten standards are adopted for this repository. Later tasks hold to them without being asked. Each one is met today unless a note says otherwise.

1. The gate (`npm run validate`) runs on every pull request and push.
2. Node is pinned in one place (`package.json`), the same locally and in CI.
3. Lint and format are checked in the gate.
4. No secrets are committed, and push protection stays on.
5. Pull requests are squash merged, with conventional commit titles. Titles are followed by convention; no check enforces them yet.
6. `main` changes only through pull requests with passing checks and no bypass.
7. Dependencies and CI actions are kept current by Dependabot.
8. README and AGENTS.md describe the current state, `/wedding` included. `npm run check:docs` fails when either names an npm script or a path under `scripts/`, `src/`, `public/`, `verification/`, `wedding-tools/`, `.github/` or `proof/` that does not exist.
9. No stale branches; a branch is deleted on merge. Known exception: remote branch `per-53` predates squash merges and is still open in the remote; it needs the owner's decision before deletion.
10. The custom domain is verified for GitHub Pages.

## Conventions

- **Requirements**: Node (pinned in `package.json`) and npm. `npm run validate` also needs Python 3, which uses only its standard library. `npm run verify` needs Chromium from Playwright.
- **Branches**: one branch per change, named in lowercase words. Delete it when it merges.
- **Commits and titles**: `type(scope): summary` or `type: summary`, with `type` one of `feat`, `fix`, `chore`, `test`, `refactor`, `docs` or `perf`. Pull requests are squash merged, so the title is the commit on `main`.
- **Before a pull request**: `npm ci`, then `npm run validate`. For a change a visitor can notice, also `npm run verify`.
- **Generated output is committed with its source**: `npm run og` after a content change, `npm run favicons` after `favicon.svg`, `python3 wedding-tools/build.py` after a wedding source change, and the page pin when visible text changes.
- **Public repository**: no guest names, private event details, secrets or internal task keys in files, comments or commit messages.
- **Generated evidence stays out of git**: `verification/evidence/` and `scripts/.fonts/` are ignored; never commit them.
- **Instruction names are checked**: `npm run check:docs` fails when this file, `README.md`, `verification/README.md` or `wedding-tools/README.md` names an npm script, or a path under the folders it checks, that does not exist. Root-level files are not checked. Rename in the same change.

## Content Guidelines

### Blog Post Frontmatter

```yaml
---
title: 'Post Title'
date: 2026-02-01
draft: false
tags: ['tag1', 'tag2']
categories: ['Category']
description: 'Brief description for SEO and post listings.'
series: 'safeguarding' # optional; with part, and only for an id in src/data/series.json
part: 1 # optional; 1 to the series' part count
---
```

Posts with `draft: true` are excluded from production builds.

### Writing Style

First-person personal essays with real stories. The voice is honest, specific, and willing to say where things went wrong. Posts can be good in different ways — there is no single template.

#### What good posts share

- **Specificity over abstraction.** €29.15 traced through six systems. A 40-page guide replaced by a CLI. 9pm on a Saturday. Pitchfork-style scoring. The concrete detail is what earns the reader's trust.
- **Admitting where you got it wrong.** "I've erred on the softer side more than I'd like." "We learned this the expensive way." The posts that land hardest are the ones that name a real mistake, not a humble-brag.
- **Analogies that teach.** "Pair writing, like a parent at the kitchen table." The Taylor expansion as a business decision tool. These work when they're drawn from lived experience, not invented for the post.
- **The cost is named.** Good decisions have costs. The posts say what the cost was: "saying no meant disappointing people who had real needs and real timelines." This is what separates the writing from thought-leadership boilerplate.

#### Openings

Every post needs to earn the next paragraph. Several patterns work:

- **Concrete numbers:** "The customer expected €110.37. What they saw was €81.22."
- **Story already in motion:** "We did everything right."
- **Personal admission:** "Nobody told me a PhD in quantum physics would be useful in FinTech."
- **Quiet observation:** "Most of what I like, I was given before I knew I had a choice."
- **Provocation:** "The 1:5 PM-to-engineer ratio wasn't a physics constant."

#### Closings

End with identity or experience, not summary. Several patterns work:

- **Self-reflection:** "I keep learning this the same way every time: by being too far on one side, noticing the gap, and walking back toward the middle."
- **The lesson applied forward:** "the lesson has held in every market we've entered since."
- **Identity statement:** "I've never been able to get interested in music designed to be liked."
- **The work itself:** "The smooth experience on top exists only because someone wanted that."

Avoid: closers that land on a one-line punchline, closers that summarize the post, closers that address the reader as a call to action.

#### Genre variation

Posts don't all need to be the same shape. The body of work includes:

- **Personal essays** (physicist, what-i-listen-to, how-i-use-ai) — the lens is the author's experience, the structure follows the thinking.
- **Operational case studies** (european-payment-rails, payments-platform, platform-engineering) — a concrete story drives the argument, with lessons drawn from what happened.
- **Conceptual arguments** (pm-engineer-ratio, when-cost-of-coding, agents-as-users) — a thesis is developed across the post, supported by examples and external evidence.
- **Prescriptive how-tos** (goal-setting, three-lanes) — numbered steps or structured formats, where bullet lists and bold labels earn their place.

Each genre has different rules about structure, formatting, and length. A personal essay doesn't need ## sections; a prescriptive post benefits from them. Bullet lists work in a how-to; they undercut an essay. Match the format to the genre.

#### Structural patterns that work

- **Story → framework → story.** Open with a specific experience, extract the principle, then show it applied in a second context.
- **Problem → honest failure → what we learned.** The failure is what makes the learning credible.
- **Concept → concrete case → implications.** State the thesis, then test it against a real example.
- **Personal lens on a professional topic.** The physicist post, the how-I-use-AI post. The author's specific background is the frame.

#### External references

Link to external reports and sources (DX, DORA, Lenny's podcast, specific people) when they strengthen the argument. Attribution is a sign of intellectual honesty, not weakness. Company names (McKinsey, Amazon) are fine when they're part of the author's personal story.

#### Sources and revisions

- An outside fact (a figure, a date, a claim from another body) carries its source as a footnote on the sentence: `[^id]` in the text, and the source's name, date and link in the footnote's definition. The footnote renders as a margin note beside its paragraph on desktop and as a numbered note that opens in place on a phone. The footnote goes on a sentence in a paragraph, a list item or a quote, never in a table: a table cell cannot hold a margin note.
- A changed view sets `updated` to the date of the change and `revisionNote` to one line saying what changed; the post header then reads "Last refined <date>: <note>". Wording and sourcing fixes alone set neither.

### AI Signal Removal

- Em dashes: target 1–3 per post
- Avoid: `optimize for`, `surface` as verb, `show up` figuratively, `reframing`
- Avoid: two-sentence contrast ("It's not X. It's Y."), triple parallels, punchy short closers
- Watch qualifiers: `actually`, `genuinely`, `deliberately` (flag if 3+ per post)
- Vary closing section headings across posts — don't repeat the same formula title

## Analytics

None. GoatCounter was removed in July 2026; the site currently runs without analytics.

## URL Structure

- `/` — two-sided homepage; `/#side-b` opens Music
- `/about/`, `/experience/`, `/now/` — static pages
- `/posts/` — writing index
- `/posts/[slug]/` — individual posts
- `/posts/[slug].md` — markdown mirror of each published post (for AI retrieval)
- `/llms.txt`, `/llms-full.txt` — AI-readable site index / full corpus, generated from `stefan.ts` + the content collection
- `/cv.json` — the CV in JSON Resume shape, generated from `stefan.ts`; contact is the site and LinkedIn, no email address
- `/sitemap.xml` — custom endpoint (`src/pages/sitemap.xml.ts`) with per-post `<lastmod>`; not `@astrojs/sitemap`

## SEO / GEO

- Site-wide JSON-LD `@graph` (WebSite + Person, stable `@id`s) in `Base.astro`; BlogPosting + BreadcrumbList on posts, ProfilePage on `/about/`, Blog on `/posts/` — all via `src/components/Schema.astro` into the `head` slot
- `public/robots.txt` explicitly welcomes AI crawlers (GPTBot, ClaudeBot, PerplexityBot, etc.)
- Person `sameAs` lists only real, owned profiles (currently LinkedIn) — never add unverified profile URLs
- `npm run favicons` regenerates the PNG favicon fallbacks from `favicon.svg`
