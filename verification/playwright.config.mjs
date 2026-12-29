import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const port = 4322;
// Paths as plain strings: a URL pathname keeps %20 for spaces and breaks in folders such as Application Support.
const evidence = fileURLToPath(new URL('./evidence/', import.meta.url));

export default defineConfig({
  testDir: '.',
  outputDir: `${evidence}failures`,
  forbidOnly: true,
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: `${evidence}results.json` }],
    ['html', { outputFolder: `${evidence}report`, open: 'never' }],
  ],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    screenshot: 'only-on-failure',
    serviceWorkers: 'block',
    // Second lock behind the network guard in site.mjs: no other host name resolves.
    launchOptions: {
      args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
    },
  },
  // Launch and cleanup. A port already in use is an error, so we never drive someone else's server.
  // --ignore-lock keeps the preview in the foreground: run by an AI agent, Astro otherwise starts a
  // background server that would outlive this run.
  webServer: {
    command: `mkdir -p "${evidence}" && (npm run build && exec node node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port ${port} --ignore-lock) > "${evidence}server.log" 2>&1`,
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'doctor', testMatch: 'doctor.spec.mjs' },
    {
      name: 'phone',
      testMatch: 'journeys/*.spec.mjs',
      dependencies: ['doctor'],
      use: {
        viewport: { width: 375, height: 812 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      testMatch: 'journeys/*.spec.mjs',
      dependencies: ['doctor'],
      use: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
    },
  ],
});
