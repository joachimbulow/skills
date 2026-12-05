import { defineConfig } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const cache = join(homedir(), 'Library/Caches/ms-playwright');
const cached = existsSync(cache) ? readdirSync(cache).filter(name => name.startsWith('chromium-')).sort().reverse().map(name => join(cache, name, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')).find(path => existsSync(path)) : undefined;

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 900 },
    launchOptions: { executablePath: process.env.PRESENTATION_CHROMIUM_PATH ?? cached },
    screenshot: 'only-on-failure',
  },
  webServer: [
    { command: 'npm run dev -- --port 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
    { command: 'npm run dev:starter -- --port 4174', url: 'http://127.0.0.1:4174', reuseExistingServer: true },
    { command: 'npm run dev:architecture -- --port 4175', url: 'http://127.0.0.1:4175', reuseExistingServer: true },
  ],
});
