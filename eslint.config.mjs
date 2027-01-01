import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default [
  {
    ignores: ['dist/', '.astro/', 'node_modules/', 'src/content/posts/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    files: ['src/**/*.{astro,ts,tsx,mjs}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['public/wedding/assets/*.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
  {
    // CommonJS on purpose (.cjs in a "type": "module" package), so require() is expected.
    files: ['wedding-tools/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['scripts/**/*.mjs', 'verification/**/*.mjs', '*.mjs'],
    languageOptions: { globals: globals.node },
  },
];
