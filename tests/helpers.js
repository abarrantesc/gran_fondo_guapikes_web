export const PUBLIC_ROUTES = [
  '/', '/evento', '/rutas', '/rutas/larga', '/rutas/corta', '/guia', '/galeria',
  '/preguntas-frecuentes', '/contacto', '/privacidad', '/terminos', '/inscripcion',
  '/inscripcion/confirmacion', '/pago/resultado',
];
export const PRERENDERED = [
  '/', '/evento', '/rutas', '/rutas/larga', '/rutas/corta', '/guia', '/galeria',
  '/preguntas-frecuentes', '/contacto', '/privacidad', '/terminos', '/inscripcion',
];

/** Espera a que la app hidrate (React Router expone __reactRouterContext y los botones responden). */
export async function ready(page) {
  await page.waitForLoadState('networkidle');
}

export async function fillStep1(page) {
  await page.getByTestId('demo-fill').click();
}

export async function goToPayment(page, route = 'larga') {
  await page.goto('/inscripcion');
  await ready(page);
  await page.getByTestId(`route-option-${route}`).click();
  await page.getByTestId('step-next').click();
  await page.getByTestId('demo-fill').click();
  await page.getByTestId('step-next').click();
  await page.getByLabel(/Acepto los/).check();
  await page.getByLabel(/Acepto la política/).check();
  await page.getByTestId('step-next').click();
  await page.getByTestId('payment-panel').waitFor();
}
