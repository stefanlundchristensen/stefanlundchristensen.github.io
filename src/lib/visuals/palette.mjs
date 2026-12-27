/**
 * @typedef {object} Palette
 * @property {string} name
 * @property {string} bg
 * @property {string} accent
 * @property {(alpha: number) => string} ink
 * @property {(alpha: number) => string} tint
 * @property {string} blend
 */

function rgba(r, g, b) {
  return (alpha) =>
    alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

/** @type {Palette} */
export const LIGHT = {
  name: 'light',
  bg: '#f0f1ee',
  accent: '#566e79',
  ink: rgba(52, 61, 64),
  tint: rgba(86, 110, 121),
  blend: 'multiply',
};
