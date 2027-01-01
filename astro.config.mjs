import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { marginNotes } from './src/lib/marginNotes.mjs';

export default defineConfig({
  site: 'https://stefanchristensen.me',
  output: 'static',
  markdown: {
    processor: satteri({ hastPlugins: [marginNotes] }),
  },
});
