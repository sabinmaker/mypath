import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'pruebas/pantallas',
  outputDir: 'pruebas/resultados',
  timeout: 60_000,
  workers: 3,
  fullyParallel: true,
  use: { actionTimeout: 5_000, channel: 'chrome', baseURL: 'http://localhost:4173', locale: 'es-ES' },
  projects: [
    { name: 'pc', testMatch: 'juego.spec.ts', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'iphone', testMatch: 'juego.spec.ts', use: { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'windows', testMatch: 'windows.spec.ts' },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173' },
});
