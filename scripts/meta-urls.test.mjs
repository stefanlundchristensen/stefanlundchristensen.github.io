// Intent: the addresses in a page's <meta> tags (link preview image, page
// address, author) are absolute and, on this site, name a file the build wrote.
// check-site read only href and src, so a deleted og:image file passed the gate
// (see meta-urls.mjs). The fixture is the <head> of a built post, kept verbatim.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { metaUrlErrors, metaUrls } from './meta-urls.mjs';

const head = readFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'fixtures',
    'post-head.html',
  ),
  'utf8',
);
const HERE = '/posts/unglamorous-core-of-payments/';
const IMAGE =
  'https://stefanchristensen.me/og/unglamorous-core-of-payments.png';
const siteHost = 'stefanchristensen.me';
const everythingBuilt = () => true;

test('the real post head yields its four meta addresses', () => {
  assert.deepEqual(metaUrls(head), [
    {
      name: 'og:url',
      content:
        'https://stefanchristensen.me/posts/unglamorous-core-of-payments/',
    },
    { name: 'og:image', content: IMAGE },
    { name: 'article:author', content: 'https://stefanchristensen.me/' },
    { name: 'twitter:image', content: IMAGE },
  ]);
});

test('with every file built the real head has no errors', () => {
  assert.deepEqual(
    metaUrlErrors(head, HERE, { siteHost, resolves: everythingBuilt }),
    [],
  );
});

test('an og:image whose file is missing is named with its page and path', () => {
  const missing = (pathname) =>
    pathname !== '/og/unglamorous-core-of-payments.png';
  const errors = metaUrlErrors(head, HERE, { siteHost, resolves: missing });
  assert.equal(errors.length, 2);
  assert.match(
    errors[0],
    /^\/posts\/unglamorous-core-of-payments\/ has <meta og:image> pointing at \/og\/unglamorous-core-of-payments\.png, and dist has no such file\.$/,
  );
  assert.match(
    errors[1],
    /<meta twitter:image> pointing at \/og\/unglamorous-core-of-payments\.png/,
  );
});

test('a relative og:image fails as not absolute', () => {
  const relative = head.replace(IMAGE, '/og/unglamorous-core-of-payments.png');
  const errors = metaUrlErrors(relative, HERE, {
    siteHost,
    resolves: everythingBuilt,
  });
  assert.equal(errors.length, 1);
  assert.match(
    errors[0],
    /<meta og:image> "\/og\/unglamorous-core-of-payments\.png", which is not an absolute URL/,
  );
});

test('an http address fails as not https', () => {
  const insecure = head.replace(
    'content="https://stefanchristensen.me/posts/',
    'content="http://stefanchristensen.me/posts/',
  );
  const errors = metaUrlErrors(insecure, HERE, {
    siteHost,
    resolves: everythingBuilt,
  });
  assert.equal(errors.length, 1);
  assert.match(
    errors[0],
    /<meta og:url> "http:\/\/stefanchristensen\.me\/posts\/.*which is not https/,
  );
});

test('an image on another host is not looked up in dist', () => {
  const external = head.replaceAll(IMAGE, 'https://cdn.example.com/card.png');
  const nothingBuilt = () => false;
  const errors = metaUrlErrors(external, HERE, {
    siteHost,
    resolves: nothingBuilt,
  });
  assert.equal(
    errors.filter((e) => /og:image|twitter:image/.test(e)).length,
    0,
  );
});

test('the tag is read whichever order its attributes come in', () => {
  const reordered = `<meta content='${IMAGE}' property='og:image'>`;
  assert.deepEqual(metaUrls(reordered), [{ name: 'og:image', content: IMAGE }]);
});

test('a page with no meta tags has no errors', () => {
  const printPage =
    '<!doctype html><title>Print</title><link rel="stylesheet" href="x.css">';
  assert.deepEqual(
    metaUrlErrors(printPage, '/wedding/tryk/spec.html', {
      siteHost,
      resolves: () => false,
    }),
    [],
  );
});
