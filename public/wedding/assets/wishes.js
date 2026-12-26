(() => {
  'use strict';
  // Reads the wish list from ../wishes.yaml (a small YAML subset: a list of flat "key: value" items)
  // and shows it as a grid on the wish list page (oenskeliste/). Reserved wishes are greyed out and not linked.
  //
  // Guests reserve and unreserve on the page through a small Google Apps Script
  // (wedding-tools/wishes-apps-script.gs, URL in config.js as wishesEndpoint). It stores only
  // the titles of reserved wishes. If the script is missing or down, the list still shows,
  // without the buttons. `reserved: true` in the YAML is Stefan's own mark and always wins.
  //
  // A wish with `quantity: 7` can be reserved in part. Each reserved piece is its own row in the
  // script, titled "<title> · 1" to "<title> · 7", so the script needs no notion of amounts.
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
        reserved: /^(true|yes|ja)$/i.test(w.reserved || ''),
        ...(/^[a-z0-9-]+$/.test(w.drawing || '') && { drawing: w.drawing }),
        ...(/^[1-9]\d*$/.test(w.quantity || '') && { quantity: Number(w.quantity) })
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

  const unitKey = (wish, n) => `${wish.title} · ${n}`;

  // The piece numbers of a quantity wish that are reserved, lowest first.
  function reservedUnits(wish, taken) {
    const prefix = unitKey(wish, '');
    return [...taken]
      .filter((t) => t.startsWith(prefix) && /^[1-9]\d*$/.test(t.slice(prefix.length)))
      .map((t) => Number(t.slice(prefix.length)))
      .sort((a, b) => a - b);
  }

  // Like wishState, for a wish with a quantity. A wish reserved as a whole (by Stefan, or by its
  // plain title) counts as fully reserved and keeps the plain wish's single button. The link stays
  // when guests have shared the pieces between them, since each still has to buy their own.
  function quantityState(wish, taken, live) {
    const whole = wishState(wish, taken, live);
    const count = whole.reserved ? wish.quantity : Math.min(wish.quantity, reservedUnits(wish, taken).length);
    const free = wish.quantity - count;
    const partial = live && !whole.reserved;
    return {
      reserved: free === 0,
      linked: whole.linked,
      action: whole.reserved ? whole.action : '',
      count,
      free,
      canReserve: partial && free > 0,
      canUnreserve: partial && count > 0
    };
  }

  // The stored title to reserve or remove next: the first free piece, or the last reserved one.
  function nextUnit(wish, taken, action) {
    if (action === 'unreserve') {
      const last = reservedUnits(wish, taken).pop();
      return last ? unitKey(wish, last) : '';
    }
    if (!quantityState(wish, taken, true).free) return '';
    for (let n = 1; n <= wish.quantity; n++) if (!taken.has(unitKey(wish, n))) return unitKey(wish, n);
    return '';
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
    left: (count, free) => `${count} af ${count + free} reserveret${free ? `, ${free} tilbage` : ''}`,
    howMany: { reserve: 'Hvor mange vil I give?', unreserve: 'Hvor mange af jeres egne vil I fjerne?' },
    cancel: 'Luk',
    progress: (n, amount) => `${n} af ${amount} …`,
    confirmUnreserveSome: (n) => `Fjern reservationen af ${n} stk.? Gør det kun, hvis det var jer, der reserverede dem.`,
    reservedSome: (n, t) => `Tak! I har reserveret ${n} stk. af »${t}«.`,
    unreservedSome: (n, t) => `Reservationen af ${n} stk. af »${t}« er fjernet.`,
    onlySome: (n, t) => `Andre nåede at reservere først, så I fik ${n} stk. af »${t}«.`,
    failedSome: { reserve: (n, amount) => `Forbindelsen svigtede. ${n} af ${amount} blev reserveret. Tjek tallet her, før I prøver igen.`,
      unreserve: (n, amount) => `Forbindelsen svigtede. ${n} af ${amount} reservationer blev fjernet. Tjek tallet her, før I prøver igen.` },
    failed: 'Det gik ikke igennem. Prøv igen om lidt.',
    offline: 'Grå ønsker er allerede reserveret. Lige nu kan vi ikke vise de nyeste reservationer, så kig forbi igen senere, før I køber noget.'
  };

  window.parseWishes = parseWishes;
  window.wishState = wishState;
  window.quantityState = quantityState;
  window.nextUnit = nextUnit;
  window.wishesEndpoint = endpointFrom;

  const list = document.querySelector('#wishes');
  if (!list) return;
  const hint = document.querySelector('#wishes-hint');
  const status = document.querySelector('#wishes-status');
  const root = list.dataset.root; // the path from this page to /wedding/
  const endpoint = endpointFrom(window.WEDDING_CONFIG);
  let wishes = [];
  let taken = new Set();
  let live = false;
  let busy = false;
  let picker = null; // the open "how many?" step: { wish, action }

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

  // Reserve or remove several pieces, one request at a time. Every answer carries the current
  // list, so a piece someone else just took is skipped and the next free one is tried.
  async function actSome(wish, action, amount, button) {
    if (busy) return;
    if (action === 'unreserve' && !window.confirm(TEXT.confirmUnreserveSome(amount))) return;
    busy = true;
    for (const control of list.querySelectorAll('button, select')) control.disabled = true;
    let done = 0;
    let failed = false;
    try {
      for (let key; done < amount && (key = nextUnit(wish, taken, action));) {
        button.textContent = TEXT.progress(done + 1, amount);
        const answer = await call({ method: 'POST', body: new URLSearchParams({ action, wish: key }) });
        if (answer.ok) done++;
        else if (answer.error !== 'taken') throw new Error(answer.error);
      }
    } catch (error) {
      failed = true;
      await call({ method: 'GET' }).catch(() => {}); // show what was stored before it failed
    }
    busy = false;
    picker = null;
    render();
    list.children[wishes.indexOf(wish)].append(status);
    status.textContent = failed ? TEXT.failedSome[action](done, amount)
      : action === 'unreserve' ? TEXT.unreservedSome(done, wish.title)
      : done === amount ? TEXT.reservedSome(done, wish.title)
      : done ? TEXT.onlySome(done, wish.title) : TEXT.taken(wish.title);
  }

  function actionButton(label, wish, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wish-action';
    button.textContent = label;
    button.setAttribute('aria-label', `${label}: ${wish.title}`);
    button.addEventListener('click', () => onClick(button));
    return button;
  }

  // The buttons of a quantity wish, or the "how many?" step once one of them is pressed.
  function quantityControls(wish, state) {
    const row = document.createElement('div');
    row.className = 'wish-controls';
    const show = (next, focus) => {
      picker = next;
      render();
      list.children[wishes.indexOf(wish)].querySelector(focus).focus();
    };
    if (!picker || picker.wish !== wish) {
      for (const action of ['reserve', 'unreserve']) {
        if (!(action === 'reserve' ? state.canReserve : state.canUnreserve)) continue;
        const button = actionButton(TEXT[action], wish, () => show({ wish, action }, 'select'));
        button.dataset.action = action;
        row.append(button);
      }
      return row;
    }
    const { action } = picker;
    const label = document.createElement('label');
    label.textContent = TEXT.howMany[action];
    const select = document.createElement('select');
    const max = action === 'reserve' ? state.free : state.count;
    for (let n = 1; n <= max; n++) select.append(new Option(String(n), String(n)));
    label.append(select);
    row.append(
      label,
      actionButton(TEXT[action], wish, (button) => actSome(wish, action, Number(select.value), button)),
      actionButton(TEXT.cancel, wish, () => show(null, `[data-action="${action}"]`))
    );
    return row;
  }

  function render() {
    list.textContent = '';
    wishes.forEach((wish, index) => {
      const state = (wish.quantity ? quantityState : wishState)(wish, taken, live);
      const li = document.createElement('li');
      if (state.reserved) li.className = 'is-reserved';
      const drawing = document.createElement('img');
      drawing.className = 'wish-drawing';
      drawing.alt = '';
      drawing.width = 240;
      drawing.height = 180;
      drawing.loading = 'lazy';
      // A wish added without a drawing gets our heart.
      drawing.src = root + (wish.drawing ? `assets/oensker/${wish.drawing}.svg` : 'assets/hjerte.webp');
      li.append(drawing);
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
      // Without the service the count is unknown, so show none.
      if (wish.quantity && live) {
        const left = document.createElement('span');
        left.className = 'wish-left';
        left.textContent = TEXT.left(state.count, state.free);
        text.append(left);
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
      if (state.canReserve || state.canUnreserve) li.append(quantityControls(wish, state));
      list.append(li);
    });
  }

  // The page copy explains the buttons; without the service there are none, so say that instead.
  function showHint() {
    if (!live) hint.textContent = TEXT.offline;
    hint.hidden = false;
  }

  fetch(`${root}wishes.yaml`, { cache: 'no-cache' })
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
