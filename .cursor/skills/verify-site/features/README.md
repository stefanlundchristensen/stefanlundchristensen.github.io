# Site verification map

Recipes for the public site at `http://127.0.0.1:4322` after `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4322`.

## Baseline preconditions

- The preview in Launch of `verify-site` is the only server on port 4322.
- `npm run build` has completed in this checkout. Drafts are absent from `dist/`.
- No login and no seed data. The content is the markdown in `src/content/posts`.

## Driving conventions

- Start from `/` unless the feature names another entry.
- Follow `href` values. Save each response under `/tmp/verify-site-evidence/`.
- A missing trailing slash on an HTML route is a different URL. Use the `href` the page actually printed.

## Proof and skip reporting

- Record the URL requested, the status, and the body file.
- Report an entry point you could not open, with the curl command and the status. Do not substitute a different URL and call it the same feature.

## Features

- [Home](home.md)
- [Writing index](writing.md)
- [A published post](post.md)
- [About](about.md)
