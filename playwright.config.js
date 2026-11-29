import { defineConfig } from '@playwright/test';

const VIEWPORTS = [
  { name: 'm360', width: 360, height: 740 },
  { name: 'm390', width: 390, height: 844 },
  { name: 't768', width: 768, height: 1024 },
  { name: 'd1024', width: 1024, height: 768 },
  { name: 'd1440', width: 1440, height: 900 },
];

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  retries: 0,
  workers: 4,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    locale: 'es-CR',
    timezoneId: 'America/Costa_Rica',
    trace: 'off',
  },
  // Sirve build/client con un servidor estático propio (vite preview no da 404 real en subrutas).
  webServer: {
    command: 'npm run build && node scripts/static-server.mjs 4173',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: true,
    timeout: 240_000,
  },
  projects: VIEWPORTS.map((v) => ({
    name: v.name,
    use: { viewport: { width: v.width, height: v.height }, browserName: 'chromium', hasTouch: v.width < 768 },
    // Los flujos funcionales corren en 390 y 1440; el resto de proyectos solo corre pruebas de layout.
    grep: ['m390', 'd1440'].includes(v.name) ? undefined : /@layout/,
  })),
});
