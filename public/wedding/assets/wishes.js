(() => {
  'use strict';
  // Reads the wish list from ../wishes.yaml (a small YAML subset: a list of flat "key: value" items)
  // and shows it in the "Gaver & ønsker" section. Reserved wishes are greyed out and not linked.
  //
  // Guests reserve and unreserve on the page through a small Google Apps Script
  // (wedding-tools/wishes-apps-script.gs, URL in config.js as wishesEndpoint). It stores only
  // the titles of reserved wishes. If the script is missing or down, the list still shows,
  // without the buttons. `reserved: true` in the YAML is Stefan's own mark and always wins.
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

  function endpointFrom(config) {
    const url = (config && config.wishesEndpoint) || '';
    return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/.test(url) ? url : '';
  }

  // What one wish looks like, given the titles guests have reserved and whether the
  // reservation service answered. action is the button to show: 'reserve', 'unreserve' or ''.
  function wishState(wish, taken, live) {
    const reserved = wish.reserved || taken.has(wish.title);
    const action = !live || wish.reserved ? '' : reserved ? 'unreserve' : 'reserve';
    return { reserved, linked: Boolean(wish.link) && !reserved, action };
  }

  const TEXT = {
    reserve: 'Reservér',
    unreserve: 'Fjern reservation',
    tag: 'Reserveret',
    busy: 'Et øjeblik …',
    confirmUnreserve: 'Fjern reservationen? Gør det kun, hvis det var jer, der reserverede ønsket.',
    reserved: (t) => `Tak! »${t}« er reserveret.`,
    unreserved: (t) => `Reservationen af »${t}« er fjernet.`,
    taken: (t) => `»${t}« blev lige reserveret af en anden. Vælg gerne et af de andre ønsker.`,
    failed: 'Det gik ikke igennem. Prøv igen om lidt.',
    offline: 'Grå ønsker er allerede reserveret. Lige nu kan vi ikke vise de nyeste reservationer, så kig forbi igen senere, før I køber noget.'
  };

  window.parseWishes = parseWishes;
  window.wishState = wishState;
  window.wishesEndpoint = endpointFrom;

  const list = document.querySelector('#wishes');
  if (!list) return;
  const hint = document.querySelector('#wishes-hint');
  const status = document.querySelector('#wishes-status');
  const endpoint = endpointFrom(window.WEDDING_CONFIG);
  let wishes = [];
  let taken = new Set();
  let live = false;
  let busy = false;

  async function call(options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, { ...options, cache: 'no-store', signal: controller.signal });
      // Apps Script answers 200 even when the script fails, so read its own answer.
      const answer = response.ok ? await response.json() : null;
      if (!answer || !Array.isArray(answer.reserved)) throw new Error('No reservation list');
      taken = new Set(answer.reserved.map(String));
      live = true;
      return answer;
    } finally {
      clearTimeout(timer);
    }
  }

  async function act(wish, action) {
    if (busy) return;
    if (action === 'unreserve' && !window.confirm(TEXT.confirmUnreserve)) return;
    busy = true;
    for (const button of list.querySelectorAll('button')) button.disabled = true;
    const button = list.querySelector(`button[data-index="${wishes.indexOf(wish)}"]`);
    if (button) button.textContent = TEXT.busy;
    status.textContent = '';
    let message = TEXT.failed;
    try {
      // URL-encoded with no custom headers: a "simple" request, so no CORS preflight.
      const answer = await call({ method: 'POST', body: new URLSearchParams({ action, wish: wish.title }) });
      message = answer.ok
        ? (action === 'reserve' ? TEXT.reserved : TEXT.unreserved)(wish.title)
        : answer.error === 'taken' ? TEXT.taken(wish.title) : TEXT.failed;
    } catch (error) {
      // message already says it failed
    } finally {
      busy = false;
      render();
      // Answer next to the button that was pressed; below the list it can be off screen on a phone.
      list.children[wishes.indexOf(wish)].append(status);
      status.textContent = message;
    }
  }

  function render() {
    list.textContent = '';
    wishes.forEach((wish, index) => {
      const state = wishState(wish, taken, live);
      const li = document.createElement('li');
      if (state.reserved) li.className = 'is-reserved';
      const text = document.createElement('span');
      text.className = 'wish-text';
      li.append(text);
      const title = document.createElement(state.linked ? 'a' : 'span');
      title.className = 'wish-title';
      title.textContent = wish.title;
      if (state.linked) { title.href = wish.link; title.target = '_blank'; title.rel = 'noopener'; }
      text.append(title);
      if (state.reserved) {
        const tag = document.createElement('span');
        tag.className = 'wish-tag';
        tag.textContent = TEXT.tag;
        text.append(tag);
      }
      if (wish.note) {
        const note = document.createElement('span');
        note.className = 'wish-note';
        note.textContent = wish.note;
        text.append(note);
      }
      if (state.action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wish-action';
        button.dataset.index = String(index);
        button.textContent = TEXT[state.action];
        button.setAttribute('aria-label', `${TEXT[state.action]}: ${wish.title}`);
        button.addEventListener('click', () => act(wish, state.action));
        li.append(button);
      }
      list.append(li);
    });
  }

  // The page copy explains the buttons; without the service there are none, so say that instead.
  function showHint() {
    if (!live) hint.textContent = TEXT.offline;
    hint.hidden = false;
  }

  fetch('wishes.yaml', { cache: 'no-cache' })
    .then((response) => (response.ok ? response.text() : ''))
    .then((text) => {
      wishes = parseWishes(text);
      if (!wishes.length) return;
      render(); // the list first, straight from the YAML; reservations follow
      list.hidden = false;
      document.querySelector('#wishlist-pending').hidden = true;
      if (!endpoint) return showHint();
      return call({ method: 'GET' }).then(render, () => {}).then(showHint);
    })
    .catch(() => {});
})();
