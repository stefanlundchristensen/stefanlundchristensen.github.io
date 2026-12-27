import { escapeXml } from './format.mjs';

const DISPLAY = 'Inter Variable, Inter, sans-serif';
const BODY = 'Inter Variable, Inter, -apple-system, sans-serif';

export const OG_W = 1200;
export const OG_H = 630;

export function wrapTitle(title, maxChars) {
  const words = title.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (line && (line + ' ' + word).length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * @param {{title: string, category?: string}} spec
 * @param {import('./palette.mjs').Palette} P
 */
export function composeOgCard(spec, P) {
  const steps = [
    { max: 40, size: 60, chars: 30 },
    { max: 80, size: 50, chars: 37 },
    { max: Infinity, size: 42, chars: 43 },
  ];
  const step = steps.find((s) => spec.title.length <= s.max);
  const lines = wrapTitle(spec.title, step.chars).slice(0, 4);
  const lineHeight = step.size * 1.14;
  const titleStartY = 250;

  const parts = [`<rect width="${OG_W}" height="${OG_H}" fill="${P.bg}"/>`];

  if (spec.category) {
    parts.push(
      `<text x="80" y="158" font-family="${BODY}" font-size="20" font-weight="400" letter-spacing="2.4" fill="${P.accent}">${escapeXml(spec.category.toUpperCase())}</text>`,
    );
  }
  parts.push(
    `<line x1="80" y1="182" x2="164" y2="182" stroke="${P.accent}" stroke-width="1"/>`,
  );

  lines.forEach((l, i) => {
    parts.push(
      `<text x="80" y="${Math.round(titleStartY + i * lineHeight)}" font-family="${DISPLAY}" font-size="${step.size}" font-weight="400" letter-spacing="-1" fill="${P.ink(1)}">${escapeXml(l)}</text>`,
    );
  });

  parts.push(
    `<text x="80" y="566" font-family="${DISPLAY}" font-size="26" font-weight="400" letter-spacing="-0.5" fill="${P.ink(0.85)}">Stefan Christensen</text>`,
    `<text x="1120" y="566" font-family="${BODY}" font-size="16" fill="${P.ink(0.5)}" text-anchor="end">stefanchristensen.me</text>`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">${parts.join('')}</svg>`;
}
