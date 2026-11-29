import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PUBLIC_ROUTES, PRERENDERED, ready } from './helpers.js';

test.describe('Layout @layout', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`sin overflow horizontal ${route} @layout`, async ({ page }) => {
      await page.goto(route);
      await ready(page);
      await page.waitForTimeout(500);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      expect(m.sw, `scrollWidth ${m.sw} > innerWidth ${m.iw}`).toBeLessThanOrEqual(m.iw);
    });
  }
});

test.describe('URLs directas y recarga', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`directa + recarga ${route}`, async ({ page }) => {
      const resp = await page.goto(route);
      await ready(page);
      const h1 = page.locator('h1');
      await expect(h1.first()).toBeVisible();
      const status = resp.status();
      const title1 = await page.title();
      expect(title1.length).toBeGreaterThan(3);
      await page.reload();
      await ready(page);
      await expect(page.locator('h1').first()).toBeVisible();
      expect(await page.title()).toBe(title1);
      expect(new URL(page.url()).pathname).toBe(route);
      test.info().annotations.push({ type: 'http-status', description: `${route} -> ${status}` });
      if (PRERENDERED.includes(route)) expect(status).toBe(200);
    });
  }

  test('404 en ruta inexistente', async ({ page }) => {
    const resp = await page.goto('/ruta-que-no-existe');
    await ready(page);
    test.info().annotations.push({ type: 'http-status', description: `404 test -> ${resp.status()}` });
    expect(resp.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: /Página no encontrada/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ir al inicio' })).toBeVisible();
    await expect(page.locator('meta[name=robots]').first()).toHaveAttribute('content', /noindex/);
  });

  test('404: una sola meta robots y un solo title (sin duplicados tras hidratar)', async ({ page }) => {
    await page.goto('/ruta-que-no-existe');
    await ready(page);
    await page.waitForTimeout(500);
    expect(await page.locator('meta[name=robots]').count(), 'meta robots duplicada').toBe(1);
    expect(await page.locator('title').count(), 'title duplicado').toBe(1);
  });

  test('404 en subruta inexistente anidada', async ({ page }) => {
    const resp = await page.goto('/rutas/media');
    await ready(page);
    expect(resp.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: /Página no encontrada/ })).toBeVisible();
  });
});

test.describe('axe WCAG 2a/2aa/22aa', () => {
  const AXE_ROUTES = ['/', '/evento', '/rutas', '/rutas/larga', '/rutas/corta', '/guia', '/galeria', '/preguntas-frecuentes', '/contacto', '/inscripcion', '/privacidad', '/terminos'];
  for (const route of AXE_ROUTES) {
    test(`axe ${route}`, async ({ page }) => {
      await page.goto(route);
      await ready(page);
      await page.waitForTimeout(800);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
      const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      const detail = bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`);
      expect(detail, detail.join('\n')).toEqual([]);
    });
  }

  test('axe /inscripcion con errores, paso 2, paso 3 y pago', async ({ page }) => {
    await page.goto('/inscripcion');
    await ready(page);
    const run = async (label) => {
      await page.waitForTimeout(700); // espera a que termine la animación de entrada del paso (evita falsos positivos de contraste)
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
      return r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
        .map((v) => `[${label}] ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    };
    const all = [];
    await page.getByTestId('step-next').click();
    all.push(...await run('errores paso 1'));
    await page.getByTestId('route-option-larga').click();
    await page.getByTestId('step-next').click();
    await page.getByTestId('step-next').click();
    all.push(...await run('errores paso 2'));
    await page.getByTestId('demo-fill').click();
    await page.getByTestId('step-next').click();
    all.push(...await run('revisión'));
    await page.getByLabel(/Acepto los/).check();
    await page.getByLabel(/Acepto la política/).check();
    await page.getByTestId('step-next').click();
    await page.getByTestId('payment-panel').waitFor();
    all.push(...await run('pago'));
    await page.getByTestId('demo-outcome-failed').click();
    await page.getByTestId('status-view').waitFor();
    all.push(...await run('resultado'));
    expect(all, all.join('\n')).toEqual([]);
  });
});

test.describe('Sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  const titles = new Map();
  for (const route of PRERENDERED) {
    test(`HTML sin JS ${route}`, async ({ page }) => {
      const resp = await page.goto(route);
      expect(resp.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      expect(await page.locator('title').count()).toBe(1);
      expect(await page.locator('main').innerText()).not.toMatch(/Contenido pendiente de construir/);
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(100);
      const hrefs = await page.locator('main a, header a, footer a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(3);
      for (const h of hrefs) expect(h && h !== '#' && !h.startsWith('javascript:'), `href inválido: ${h}`).toBeTruthy();
      expect(await page.locator('link[rel=icon]').count()).toBeGreaterThan(0);
      expect(await page.locator('link[rel=canonical]').count()).toBeLessThanOrEqual(1);
      expect(await page.locator('meta[name=description]').count()).toBe(1);
      titles.set(route, title);
    });
  }
  test('títulos únicos entre rutas prerenderizadas', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const seen = {};
    for (const route of PRERENDERED) {
      await page.goto(baseURL + route);
      const t = await page.title();
      (seen[t] ??= []).push(route);
    }
    await ctx.close();
    const dup = Object.entries(seen).filter(([, r]) => r.length > 1);
    expect(dup, `títulos repetidos: ${JSON.stringify(dup)}`).toEqual([]);
  });
});
