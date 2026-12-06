# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal professional website for Stefan Christensen, built with Astro and deployed to GitHub Pages. The design is "Copenhagen fog": soft white and blue-grey, a slate dark theme, and Inter typography. The homepage uses Side A (Work & ideas) and Side B (Music & life), with quiet record details. Interior pages share a 640px reading column and common header/footer.

## Development Commands

```bash
# Local development server
npm run dev

# Production validation gate: audit, Astro check, OG freshness, build
npm run validate

# Preview production build locally
npm run preview
```

## Architecture

### Framework
Astro with React islands for interactive components. Static output deployed to GitHub Pages.

### Content Structure
- **Blog posts**: `src/content/posts/*.md` — standard markdown with frontmatter (title, date, draft, tags, categories, description)
- **Site data**: `src/data/stefan.ts` — bio, experience, contact, propositions
- **Static pages**: `src/pages/about.astro`, `experience.astro`, `now.astro` — HTML content in Astro components

### Key Directories
```
src/
  content/posts/     ← markdown blog posts (content collection)
  content.config.ts  ← collection schema
  data/stefan.ts     ← site-wide content data
  components/        ← Rail, TagFilter (React islands)
  layouts/           ← Base, Post, Page (Astro layouts)
  pages/             ← routes (index, posts/[slug], about, experience, now)
  styles/            ← tokens.css (design tokens), global.css (styles)
public/              ← CNAME, robots.txt, cv.json, files/
```

### Interactive Components (React Islands)
- `RailClient.tsx` — collapsible rail with section tracking (client:load)
- `TagFilter.tsx` — writing section tag filter chips (client:visible)

### Design Tokens
Defined in `src/styles/tokens.css` as CSS custom properties:
- Colors: `--bg` (#f0f1ee), `--ink` (#343d40), `--accent` (#566e79), plus opacity variants; slate dark equivalents
- Typography: `--font-body` (Inter); `--font-display` aliases the body family
- Spacing: page padding, rail widths, section gaps
- Motion: rail transition, hover speeds

### Deployment
GitHub Actions workflow at `.github/workflows/astro.yaml`:
1. Triggers on push to `main` or manual dispatch
2. `npm ci` → `npm run validate`
3. Deploys `dist/` to GitHub Pages

Custom domain: `stefanchristensen.me` (configured via `public/CNAME`)

## Writing

Frontmatter fields are the collection schema in `src/content.config.ts`. A post with `draft: true` stays out of the production build.

Match the essays already in `src/content/posts`. Use a concrete detail from the author's experience. Name a cost or a mistake when the piece has one. End on the experience, not a summary and not a call to action. An essay does not need section headings. A how-to may use them.

## Checks

`npm run validate` runs these, in order:

| Command | Enforces |
| --- | --- |
| `npm run audit` | `scripts/audit.mjs` |
| `npm run check` | Astro types and the content schema |
| `npm run check:og` | a fresh OG card for the site default and each published post |
| `npm run build` | the static site builds |

## Analytics
None. GoatCounter was removed in July 2026; the site currently runs without analytics.

## URL Structure
- `/` — two-sided homepage; `/#side-b` opens Music & life
- `/about/`, `/experience/`, `/now/` — static pages
- `/posts/` — writing index
- `/posts/[slug]/` — individual posts
- `/posts/[slug].md` — markdown mirror of each published post (for AI retrieval)
- `/rss.xml` — RSS feed (full post content)
- `/llms.txt`, `/llms-full.txt` — AI-readable site index / full corpus, generated from `stefan.ts` + the content collection
- `/sitemap.xml` — custom endpoint (`src/pages/sitemap.xml.ts`) with per-post `<lastmod>`; not `@astrojs/sitemap`

## SEO / GEO
- Site-wide JSON-LD `@graph` (WebSite + Person, stable `@id`s) in `Base.astro`; BlogPosting + BreadcrumbList on posts, ProfilePage on `/about/`, Blog on `/posts/` — all via `src/components/Schema.astro` into the `head` slot
- `public/robots.txt` explicitly welcomes AI crawlers (GPTBot, ClaudeBot, PerplexityBot, etc.)
- Person `sameAs` lists only real, owned profiles (currently LinkedIn) — never add unverified profile URLs
- `npm run favicons` regenerates the PNG favicon fallbacks from `favicon.svg`
