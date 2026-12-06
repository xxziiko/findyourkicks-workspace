import { defineConfig } from '@playwright/test';

// 세 기능 PR이 함께 적용된 Shop의 실제 공개 카탈로그를 읽는다.
export default defineConfig({
  testDir: '.',
  testMatch: 'discovery.spec.ts',
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: process.env.SHOP_URL ?? 'http://localhost:3000',
    locale: 'ko-KR',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      use: {
        viewport: { width: 380, height: 850 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      use: { viewport: { width: 1280, height: 850 } },
    },
  ],
});
