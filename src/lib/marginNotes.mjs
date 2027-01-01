// Turns each markdown footnote into a note beside its sentence. A Sätteri hast plugin, run by
// the processor in astro.config.mjs after the essay is parsed.
//
// The reference becomes a checkbox and a label, so the phone view opens the note in place with no
// script. Desktop CSS moves the note into the left notebook margin (`.note-body` in global.css).
// The footnotes list at the end of the essay is removed, because every note now sits where it is used.

const text = (value) => ({ type: 'text', value });

function element(tagName, properties = {}, children = []) {
  return { type: 'element', tagName, properties, children };
}

const isTag = (node, tagName) =>
  node?.type === 'element' && node.tagName === tagName;

function findAll(node, test, found = []) {
  if (test(node)) found.push(node);
  for (const child of node.children ?? []) findAll(child, test, found);
  return found;
}

const isFootnoteRef = (node) =>
  isTag(node, 'sup') &&
  node.children?.length === 1 &&
  isTag(node.children[0], 'a') &&
  node.children[0].properties?.dataFootnoteRef !== undefined;

// GFM marks back-links with data-footnote-backref; they are not part of the note's words.
function withoutBackrefs(nodes) {
  return nodes
    .filter(
      (node) =>
        !(
          node.type === 'element' &&
          node.properties?.dataFootnoteBackref !== undefined
        ),
    )
    .map((node) =>
      node.children
        ? { ...node, children: withoutBackrefs(node.children) }
        : node,
    );
}

// A footnote paragraph becomes a block span, so a note with several paragraphs stays one block.
function noteWords(listItem) {
  return withoutBackrefs(listItem.children).map((node) =>
    isTag(node, 'p')
      ? element('span', { className: ['note-p'] }, node.children)
      : node,
  );
}

export const marginNotes = {
  name: 'margin-notes',
  after(root, ctx) {
    const section = findAll(
      root,
      (node) =>
        isTag(node, 'section') && node.properties?.dataFootnotes !== undefined,
    )[0];
    if (!section) return;

    const definitions = new Map(
      findAll(section, (node) => isTag(node, 'li')).map((item) => [
        item.properties.id,
        item,
      ]),
    );

    // One footnote can be cited several times. Each citation gets its own number, so its checkbox,
    // label and anchor name stay unique on the page.
    const citations = new Map();
    for (const sup of findAll(root, isFootnoteRef)) {
      const link = sup.children[0];
      const source = String(link.properties.href).replace(
        /^#user-content-fn-/,
        '',
      );
      const item = definitions.get(`user-content-fn-${source}`);
      const n = (citations.get(source) ?? 0) + 1;
      citations.set(source, n);
      const id = `${source}-${n}`;
      const anchor = `--fn-${id}`;
      ctx.replaceNode(sup, [
        element(
          'span',
          { className: ['note'], style: `anchor-name: ${anchor}` },
          [
            element('input', {
              type: 'checkbox',
              id: `note-${id}`,
              className: ['note-toggle'],
            }),
            element(
              'label',
              { htmlFor: `note-${id}`, className: ['note-mark'] },
              [
                element('span', { className: ['sr-only'] }, [text('Note ')]),
                text(String(link.children[0]?.value ?? '')),
              ],
            ),
            element(
              'span',
              { className: ['note-body'], style: `position-anchor: ${anchor}` },
              item ? noteWords(item) : [],
            ),
          ],
        ),
      ]);
    }

    ctx.removeNode(section);
  },
};
