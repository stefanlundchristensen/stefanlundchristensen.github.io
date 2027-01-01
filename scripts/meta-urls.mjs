// URLs that live in <meta content="..."> rather than href or src: the link
// preview image, the page address and the author. check-site reads only href
// and src, so a missing og:image file passed the gate while every share of the
// page showed no picture. Crawlers also drop a relative path here, so the
// address must be absolute.
const WATCHED = new Set([
  'og:url',
  'og:image',
  'og:image:url',
  'og:image:secure_url',
  'twitter:image',
  'twitter:url',
  'article:author',
]);

function attributes(tag) {
  const found = {};
  for (const [, name, double, single] of tag.matchAll(
    /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
  )) {
    found[name.toLowerCase()] = (double ?? single).replaceAll('&amp;', '&');
  }
  return found;
}

export function metaUrls(html) {
  const urls = [];
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const { property, name, content } = attributes(tag);
    const key = property ?? name;
    if (WATCHED.has(key) && content !== undefined)
      urls.push({ name: key, content });
  }
  return urls;
}

// `resolves(pathname)` says whether the built site has a file for that path.
export function metaUrlErrors(html, here, { siteHost, resolves }) {
  const errors = [];
  for (const { name, content } of metaUrls(html)) {
    let url;
    try {
      url = new URL(content);
    } catch {
      errors.push(
        `${here} has <meta ${name}> "${content}", which is not an absolute URL. Crawlers drop a relative path there.`,
      );
      continue;
    }
    if (url.protocol !== 'https:') {
      errors.push(
        `${here} has <meta ${name}> "${content}", which is not https.`,
      );
      continue;
    }
    if (url.hostname !== siteHost) continue;
    if (!resolves(url.pathname)) {
      errors.push(
        `${here} has <meta ${name}> pointing at ${url.pathname}, and dist has no such file.`,
      );
    }
  }
  return errors;
}
