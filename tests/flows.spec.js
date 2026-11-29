import { test, expect } from '@playwright/test';
import { goToPayment, ready } from './helpers.js';

test.describe('Flujos de inscripción (demo)', () => {
  test('home -> ruta -> inscripción', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    const vw = page.viewportSize().width;
    if (vw < 1024) {
      await page.getByRole('button', { name: 'Abrir menú' }).click();
      await page.getByRole('navigation', { name: 'Principal móvil' }).getByRole('link', { name: 'Rutas' }).click();
    } else {
      await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Rutas' }).click();
    }
    await expect(page).toHaveURL(/\/rutas$/);
    await page.getByRole('link', { name: /larga/i }).first().click();
    await expect(page).toHaveURL(/\/rutas\/larga$/);
    await page.getByRole('link', { name: /inscri/i }).filter({ visible: true }).last().click();
    await expect(page).toHaveURL(/\/inscripcion/);
    await expect(page.getByTestId('registration-wizard')).toBeVisible();
  });

  test('validación vacía muestra resumen de errores con foco', async ({ page }) => {
    await page.goto('/inscripcion');
    await ready(page);
    await page.getByTestId('step-next').click();
    const summary = page.getByTestId('error-summary');
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    // paso 2 vacío
    await page.getByTestId('route-option-larga').click();
    await page.getByTestId('step-next').click();
    await page.getByTestId('step-next').click();
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    const links = await summary.getByRole('link').count();
    expect(links).toBeGreaterThan(5);
    await summary.getByRole('link').first().click();
    await expect(page.locator(':focus')).toHaveAttribute('id', /fullName|name/i);
  });

  test('Atrás conserva datos y elegir ruta cambia el resumen', async ({ page }) => {
    await page.goto('/inscripcion');
    await ready(page);
    const aside = page.locator('aside').first();
    const before = await aside.innerText();
    await page.getByTestId('route-option-larga').click();
    const larga = await aside.innerText();
    await page.getByTestId('route-option-corta').click();
    const corta = await aside.innerText();
    expect(larga).not.toBe(before);
    expect(corta).not.toBe(larga);
    await page.getByTestId('step-next').click();
    await page.getByTestId('demo-fill').click();
    await page.getByLabel('Nombre completo').fill('Ana Prueba Quesada');
    await page.getByTestId('step-next').click();
    await expect(page.getByTestId('review-data')).toContainText('Ana Prueba Quesada');
    await page.getByTestId('step-back').click();
    await expect(page.getByLabel('Nombre completo')).toHaveValue('Ana Prueba Quesada');
    await page.getByTestId('step-back').click();
    await expect(page.getByTestId('route-option-corta').locator('input')).toBeChecked();
  });

  test('doble clic en confirmar no duplica', async ({ page }) => {
    let calls = 0;
    page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('127.0.0.1')) calls++; });
    await page.goto('/inscripcion');
    await ready(page);
    await page.getByTestId('route-option-larga').click();
    await page.getByTestId('step-next').click();
    await page.getByTestId('demo-fill').click();
    await page.getByTestId('step-next').click();
    await page.getByLabel(/Acepto los/).check();
    await page.getByLabel(/Acepto la política/).check();
    await page.getByTestId('step-next').dblclick();
    await expect(page.getByTestId('payment-panel')).toBeVisible();
    await expect(page.getByTestId('step-heading')).toHaveText('Pago');
    await expect(page.getByTestId('payment-panel')).toHaveCount(1);
    expect(calls).toBe(0);
    // doble clic en un botón de resultado: una sola navegación
    await page.getByTestId('demo-outcome-paid').dblclick();
    await expect(page).toHaveURL(/\/pago\/resultado\?registro=/);
    await expect(page.getByTestId('status-view')).toHaveCount(1);
  });

  for (const [outcome, status, titulo] of [
    ['paid', 'paid', /Pago aprobado/],
    ['failed', 'failed', /Pago rechazado/],
    ['pending_payment', 'pending_payment', /Pago pendiente/],
  ]) {
    test(`botón demo ${outcome}`, async ({ page }) => {
      await goToPayment(page);
      await page.getByTestId(`demo-outcome-${outcome}`).click();
      await expect(page).toHaveURL(/\/pago\/resultado/);
      const sv = page.getByTestId('status-view');
      await expect(sv).toHaveAttribute('data-status', status);
      await expect(sv).toContainText(titulo);
      await expect(page.getByTestId('demo-status-label')).toBeVisible();
    });
  }

  test('sin datos personales en URL, localStorage ni sessionStorage tras inscripción demo', async ({ page }) => {
    await goToPayment(page);
    await page.getByTestId('demo-outcome-paid').click();
    await expect(page).toHaveURL(/\/pago\/resultado/);
    const urls = [];
    page.on('framenavigated', (f) => urls.push(f.url()));
    await page.goto('/inscripcion/confirmacion');
    await ready(page);
    const store = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
    const bad = ['Ficticia', 'participante@ejemplo', '1-0000-0000', '8000-0000', 'Contacto Ficticio'];
    for (const b of bad) {
      expect(store, `storage contiene ${b}`).not.toContain(b);
    }
  });

  test('URL durante el flujo no contiene datos personales', async ({ page }) => {
    await goToPayment(page);
    await page.getByTestId('demo-outcome-paid').click();
    await expect(page).toHaveURL(/\/pago\/resultado/);
    const u = decodeURIComponent(page.url());
    for (const b of ['Ficticia', 'ejemplo', '1-0000', '8000']) expect(u).not.toContain(b);
    const st = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
    for (const b of ['Ficticia', 'ejemplo', '1-0000', '8000']) expect(st).not.toContain(b);
  });
});

test.describe('Contacto (demo)', () => {
  test('foco en el resumen de errores (intención de ContactForm.onInvalid)', async ({ page }) => {
    await page.goto('/contacto');
    await ready(page);
    await page.getByRole('button', { name: /Probar envío/ }).click();
    await expect(page.locator('#contacto-resumen')).toBeVisible();
    await expect(page.locator('#contacto-resumen')).toBeFocused();
  });

  test('error de validación y éxito demo', async ({ page }) => {
    await page.goto('/contacto');
    await ready(page);
    await page.getByRole('button', { name: /Probar envío/ }).click();
    const res = page.locator('#contacto-resumen');
    await expect(res).toBeVisible();
    await page.getByLabel('Nombre', { exact: true }).fill('Ana Prueba');
    await page.getByLabel('Correo electrónico').fill('ana@ejemplo.test');
    await page.getByLabel('Asunto').fill('Consulta de prueba');
    await page.getByLabel('Mensaje').fill('Mensaje de prueba con suficiente longitud para validar.');
    await page.getByRole('button', { name: /Probar envío/ }).click();
    const ok = page.locator('#contacto-resultado');
    await expect(ok).toContainText('Demostración');
  });
});

test.describe('Menú móvil y teclado', () => {
  test('menú móvil: abre, Escape cierra, foco vuelve, scroll bloqueado', async ({ page }) => {
    test.skip(page.viewportSize().width >= 1024, 'solo móvil');
    await page.goto('/');
    await ready(page);
    const btn = page.getByRole('button', { name: 'Abrir menú' });
    await btn.click();
    await expect(page.locator('#menu-movil')).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu-movil')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
  });

  test('skip link es el primer tabulable y lleva al contenido', async ({ page }) => {
    await page.goto('/evento');
    await ready(page);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    const id = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
    expect(['main-content', 'contenido', 'main', 'MAIN']).toContain(id);
  });

  test('foco visible en enlaces con teclado', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement);
      return { w: s.outlineWidth, st: s.outlineStyle, sh: s.boxShadow };
    });
    expect(outline.st !== 'none' || outline.sh !== 'none').toBeTruthy();
  });
});

test.describe('Galería', () => {
  test('visor: abrir, flechas, Escape, foco vuelve', async ({ page }) => {
    await page.goto('/galeria');
    await ready(page);
    const trigger = page.getByRole('button', { name: /Ampliar foto 1 de/ });
    await trigger.click();
    const dlg = page.getByRole('dialog');
    await expect(dlg).toBeVisible();
    await expect(dlg.getByRole('button', { name: 'Cerrar visor' })).toBeFocused();
    await expect(dlg).toContainText(/^\s*1 de/);
    await page.keyboard.press('ArrowRight');
    await expect(dlg).toContainText('2 de');
    await page.keyboard.press('ArrowLeft');
    await expect(dlg).toContainText('1 de');
    await page.keyboard.press('ArrowLeft');
    await expect(dlg).not.toContainText('1 de 1');
    await page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe('Marca', () => {
  test('marca completa visible en home', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    const txt = await page.locator('body').innerText();
    expect(txt).toMatch(/Gran Fondo Guápiles/i);
    expect(txt).toMatch(/Nitro Bikes CR/i);
    const brandVisible = await page.getByText(/Gran Fondo Guápiles by Nitro Bikes CR/i).filter({ visible: true }).count();
    expect(brandVisible, 'texto exacto "Gran Fondo Guápiles by Nitro Bikes CR" visible').toBeGreaterThan(0);
  });
});
