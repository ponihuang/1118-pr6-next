import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:43619'
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 25000,
  use: { baseURL, browserName: 'chromium', channel: 'chrome', viewport: { width: 1440, height: 900 } },
  workers: 1,
  webServer: {
    command: 'npm run dev -- --mode test --host 127.0.0.1 --port 43619 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    env: {
      VITE_API_URL: '/__test__/api',
      VITE_BASE_URL: '/',
      VITE_SYSTEM_UUID: '',
      VITE_LOGIN_URL: '/__test__/login',
    },
  },
})
