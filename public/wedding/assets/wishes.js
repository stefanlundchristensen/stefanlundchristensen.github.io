(() => {
  'use strict';
  // Reads the wish list from ../wishes.yaml (a small YAML subset: a list of flat "key: value" items)
  // and shows it in the "Gaver & ønsker" section. Reserved wishes are greyed out and not linked.
  function parseWishes(text) {
    const items = [];
    for (const raw of text.split(/\r?\n/)) {
      if (!raw.trim() || raw.trim().startsWith('#')) continue;
      const m = raw.match(/^(\s*-\s+|\s+)([A-Za-z_]+)\s*:\s*(.*)$/);
      if (!m) continue;
      if (m[1].includes('-')) items.push({});
      const item = items[items.length - 1];
      if (!item) continue;
      item[m[2]] = m[3].trim().replace(/^(["'])(.*)\1$/, '$2');
    }
    return items
      .filter((w) => w.title)
      .map((w) => ({
        title: w.title,
        note: w.note || '',
        link: /^https:\/\/\S+$/.test(w.link || '') ? w.link : '',
        reserved: /^(true|yes|ja)$/i.test(w.reserved || '')
      }));
  }
  window.parseWishes = parseWishes;

  const list = document.querySelector('#wishes');
  if (!list) return;
  fetch('wishes.yaml', { cache: 'no-cache' })
    .then((response) => (response.ok ? response.text() : ''))
    .then((text) => {
      const wishes = parseWishes(text);
      if (!wishes.length) return;
      for (const wish of wishes) {
        const li = document.createElement('li');
        if (wish.reserved) li.className = 'is-reserved';
        const title = document.createElement(wish.link && !wish.reserved ? 'a' : 'span');
        title.className = 'wish-title';
        title.textContent = wish.title;
        if (title.tagName === 'A') { title.href = wish.link; title.target = '_blank'; title.rel = 'noopener'; }
        li.append(title);
        if (wish.reserved) {
          const tag = document.createElement('span');
          tag.className = 'wish-tag';
          tag.textContent = 'Reserveret';
          li.append(tag);
        }
        if (wish.note) {
          const note = document.createElement('span');
          note.className = 'wish-note';
          note.textContent = wish.note;
          li.append(note);
        }
        list.append(li);
      }
      list.hidden = false;
      document.querySelector('#wishes-hint').hidden = false;
      document.querySelector('#wishlist-pending').hidden = true;
    })
    .catch(() => {});
})();
