import { test } from '@playwright/test';
import { ready } from './helpers.js';

const ROUTES = ['/', '/evento', '/rutas', '/rutas/larga', '/guia', '/galeria', '/contacto', '/inscripcion'];
test.describe('Capturas', () => {
  for (const r of ROUTES) {
    test(`captura ${r}`, async ({ page }, info) => {
      await page.goto(r);
      await ready(page);
      // forzar carga de imágenes lazy
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 250)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1200);
      const name = (r === '/' ? 'home' : r.slice(1).replace(/\//g, '-'));
      await page.screenshot({ path: `screenshots/${name}-${info.project.name === 'm390' ? '390' : '1440'}.png`, fullPage: true });
    });
  }
});
