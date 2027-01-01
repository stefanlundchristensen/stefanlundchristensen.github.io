/**
 * @typedef {object} Palette
 * @property {string} bg
 * @property {string} accent
 * @property {(alpha: number) => string} ink
 */

function rgba(r, g, b) {
  return (alpha) =>
    alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}

/** @type {Palette} */
export const LIGHT = {
  bg: '#f0f1ee',
  accent: '#566e79',
  ink: rgba(52, 61, 64),
};
