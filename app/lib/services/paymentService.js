import { IS_DEMO } from '../../content/site.js';
import { apiFetch, ServiceError, _demoGet, _demoSetStatus } from './registrationService.js';

/**
 * Adaptador de pagos. Misma interfaz en demo y producción:
 *   startCheckout(registrationId) -> { demo, checkoutUrl, amount, currency }
 *   simulateOutcome(registrationId, outcome)  (SOLO demo; en producción lanza error)
 *
 * ── Contrato propuesto (endpoint propio; NO es la API de ONVO) ──
 * POST /api/registrations/:id/checkout   (credentials: 'include')
 *   - Solo si el registro está en 'pending_payment' (o 'failed'/'cancelled' para reintento seguro);
 *     reutiliza la intención de pago vigente si existe (sin cobros duplicados).
 *   - Crea la sesión de pago en ONVO desde el servidor (credenciales solo en servidor),
 *     con monto/moneda calculados por el backend y referencia = id del registro.
 *   - return_url: {SITE_URL}/pago/resultado?registro=:id (id opaco, sin datos personales).
 *   200 -> { checkoutUrl: 'https://…', amount, currency: 'CRC' }
 *   409 -> registro ya pagado o expirado.
 *
 * Volver de la pasarela NO prueba el pago: /pago/resultado siempre consulta
 * GET /api/registrations/:id/status, que solo marca 'paid' tras el webhook verificado.
 * No se guardan tarjetas: el ingreso de la tarjeta ocurre en la pasarela.
 */

export const DEMO_OUTCOMES = [
  { value: 'paid', label: 'Probar aprobado' },
  { value: 'failed', label: 'Probar rechazado' },
  { value: 'pending_payment', label: 'Probar pendiente' },
  { value: 'cancelled', label: 'Probar cancelado' },
  { value: 'expired', label: 'Probar expirado' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const demoAdapter = {
  async startCheckout(id) {
    await wait(300);
    const rec = _demoGet(id);
    if (!rec) throw new ServiceError('No encontramos esa inscripción de prueba en esta sesión.', { status: 404 });
    if (rec.status === 'paid') throw new ServiceError('Esta inscripción de prueba ya figura como pagada.', { status: 409 });
    if (rec.status === 'expired') throw new ServiceError('La inscripción de prueba expiró. Iniciá una nueva.', { status: 409 });
    rec.status = 'pending_payment';
    return { demo: true, checkoutUrl: null, amount: null, currency: 'CRC' };
  },
  async simulateOutcome(id, outcome) {
    if (!DEMO_OUTCOMES.some((o) => o.value === outcome)) throw new ServiceError('Resultado de prueba no válido.');
    await wait(500);
    _demoSetStatus(id, outcome);
    return { status: outcome, demo: true };
  },
};

const apiAdapter = {
  async startCheckout(id) {
    const data = await apiFetch(`/api/registrations/${encodeURIComponent(id)}/checkout`, { method: 'POST' });
    let url;
    try {
      url = new URL(data?.checkoutUrl);
    } catch {
      throw new ServiceError('Respuesta inesperada del servidor de pagos.');
    }
    if (url.protocol !== 'https:') throw new ServiceError('Respuesta inesperada del servidor de pagos.');
    return { demo: false, checkoutUrl: url.href, amount: data.amount ?? null, currency: data.currency ?? 'CRC' };
  },
  async simulateOutcome() {
    throw new ServiceError('La simulación de pagos solo existe en modo demostración.');
  },
};

export const paymentService = IS_DEMO ? demoAdapter : apiAdapter;
