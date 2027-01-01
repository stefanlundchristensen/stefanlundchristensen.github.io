import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

// PNG fallbacks for the SVG favicon: Google wants a raster >= 48px, and iOS
// ignores SVG for the home-screen icon. favicon.svg has no text, so no font is
// loaded; system fonts stay off so the output does not depend on the machine.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const svg = readFileSync(path.join(root, 'public/favicon.svg'), 'utf8');

function renderPng(size, outPath, background) {
  const resvg = new Resvg(svg, {
    font: { loadSystemFonts: false },
    background,
    fitTo: { mode: 'width', value: size },
  });
  const pngBuffer = resvg.render().asPng();
  writeFileSync(outPath, pngBuffer);
  console.log(
    `Generated: ${path.relative(root, outPath)} (${pngBuffer.length} bytes)`,
  );
}

// Tab icon stays transparent like the SVG; the touch icon gets the site
// background because iOS composites onto black.
renderPng(96, path.join(root, 'public/favicon-96.png'), undefined);
renderPng(180, path.join(root, 'public/apple-touch-icon.png'), '#f0f1ee');
