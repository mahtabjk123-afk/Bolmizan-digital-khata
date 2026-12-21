import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL: 'http://127.0.0.1:3000',
    headless: true,
    viewport: { width: 412, height: 915 }
  },
  webServer: {
    command: 'npx tsx server.ts',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: true,
    timeout: 30000,
    env: {
      PORT: '3000',
      NODE_ENV: 'test',
      SOVEREIGN_CONTROL_PIN: '12345678',
      AUTH_SESSION_SECRET: 'test-only-session-secret-at-least-thirty-two-characters',
    }
  }
});

