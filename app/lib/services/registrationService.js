import { IS_DEMO } from '../../content/site.js';
import { ROUTE_IDS } from '../schemas/registration.js';

/**
 * Adaptador de inscripciones. Misma interfaz en demo y producción:
 *   create(payload, { idempotencyKey }) -> { id, status, expiresAt, demo }
 *   getStatus(id)                        -> { id, status, routeId, amount, currency, expiresAt, maskedEmail, demo }
 *
 * DEMO (IS_DEMO): sin red. Los registros viven solo en memoria del módulo (se pierden al recargar);
 * nada se escribe en localStorage/sessionStorage/URL ni se envía a terceros.
 *
 * PRODUCCIÓN: requiere VITE_API_BASE_URL (URL pública del backend propio; NO es un secreto).
 * Sin esa variable, todas las llamadas lanzan ServiceUnavailableError: nunca hay fallback a demo.
 *
 * ── Contrato propuesto (endpoints propios, a implementar por el equipo de backend; NO es la API de ONVO) ──
 * POST /api/registrations
 *   Headers: Content-Type: application/json, Idempotency-Key: <uuid por intento>
 *   Body: { routeId, participant: { fullName, idType, idNumber, email, phone },
 *           emergencyContact: { name, phone }, consents: { terms, privacy, marketing } }
 *   - Revalida todo con el mismo esquema; rechaza si el evento no está 'open'.
 *   - Calcula el monto en servidor según routeId y la tarifa vigente (el cliente no envía montos).
 *   - Crea el registro en estado 'pending_payment' ANTES de cualquier checkout.
 *   - Misma Idempotency-Key => devuelve el mismo registro (no duplica).
 *   - Establece una cookie de sesión httpOnly/Secure/SameSite=Lax que autoriza leer el estado.
 *   201 -> { id, status: 'pending_payment', expiresAt }
 *   422 -> { errors: { campo: mensaje } } · 409 -> inscripciones cerradas · 429 -> rate limit
 *
 * GET /api/registrations/:id/status   (credentials: 'include'; sin la cookie de sesión => 404)
 *   200 -> { id, status: 'pending_payment'|'paid'|'failed'|'cancelled'|'expired',
 *            routeId, amount, currency: 'CRC', expiresAt, maskedEmail }
 *   - El estado 'paid' solo lo fija el backend tras verificar el webhook del proveedor
 *     (autenticidad según la documentación oficial de ONVO, monto, moneda, referencia, idempotencia).
 *   - Nunca devuelve el número de identificación ni teléfonos.
 *
 * El :id es un identificador opaco y aleatorio (no secuencial, sin datos personales).
 */

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
export const BACKEND_CONFIGURED = Boolean(API_BASE);

export const REGISTRATION_STATUSES = ['pending_payment', 'paid', 'failed', 'cancelled', 'expired'];

export class ServiceUnavailableError extends Error {
  constructor(message = 'El servicio de inscripción no está disponible en este momento.') {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}
export class ServiceError extends Error {
  constructor(message, { status, fieldErrors } = {}) {
    super(message);
    this.name = 'ServiceError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function newIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Fetch con timeout y errores normalizados. Uso interno de los adaptadores de producción. */
export async function apiFetch(path, { method = 'GET', body, headers = {}, timeoutMs = 15000 } = {}) {
  if (!BACKEND_CONFIGURED) throw new ServiceUnavailableError();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (err) {
    throw new ServiceError(
      err?.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Intentá de nuevo en unos minutos.'
        : 'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
      { status: 0 },
    );
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const messages = {
      404: 'No encontramos esa inscripción en esta sesión.',
      409: 'Las inscripciones no están abiertas en este momento.',
      422: 'Hay datos que el servidor no aceptó. Revisalos e intentá de nuevo.',
      429: 'Demasiados intentos seguidos. Esperá un momento e intentá de nuevo.',
    };
    if (res.status === 503) throw new ServiceUnavailableError();
    throw new ServiceError(messages[res.status] || 'Ocurrió un error en el servidor. Intentá de nuevo más tarde.', {
      status: res.status,
      fieldErrors: data?.errors,
    });
  }
  return data;
}

// ── Implementación DEMO (memoria del módulo, sin red) ──────────────────────────────
const demoStore = new Map(); // id -> { id, status, routeId, maskedEmail, expiresAt, key }
const DEMO_TTL_MS = 30 * 60 * 1000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function maskEmail(email) {
  const [user = '', domain = ''] = String(email).split('@');
  return `${user.slice(0, 1)}•••@${domain}`;
}

/** Solo para paymentService (demo): fija el resultado simulado. */
export function _demoSetStatus(id, status) {
  const rec = demoStore.get(id);
  if (!rec) throw new ServiceError('No encontramos esa inscripción de prueba en esta sesión.', { status: 404 });
  rec.status = status;
  return rec;
}
export function _demoGet(id) {
  return demoStore.get(id);
}

const demoAdapter = {
  async create(payload, { idempotencyKey } = {}) {
    await wait(600);
    if (!ROUTE_IDS.includes(payload?.routeId)) throw new ServiceError('Ruta no válida.', { status: 422 });
    for (const rec of demoStore.values()) {
      if (idempotencyKey && rec.key === idempotencyKey) return { id: rec.id, status: rec.status, expiresAt: rec.expiresAt, demo: true };
    }
    const id = `demo-${newIdempotencyKey().replace(/[^a-z0-9]/gi, '').slice(0, 12)}`;
    const rec = {
      id,
      key: idempotencyKey,
      status: 'pending_payment',
      routeId: payload.routeId,
      maskedEmail: maskEmail(payload.participant?.email),
      expiresAt: new Date(Date.now() + DEMO_TTL_MS).toISOString(),
    };
    demoStore.set(id, rec);
    return { id, status: rec.status, expiresAt: rec.expiresAt, demo: true };
  },
  async getStatus(id) {
    await wait(400);
    const rec = demoStore.get(id);
    if (!rec) throw new ServiceError('No hay una inscripción de prueba activa en esta sesión. Al recargar la página la demostración se reinicia.', { status: 404 });
    if (rec.status === 'pending_payment' && Date.parse(rec.expiresAt) < Date.now()) rec.status = 'expired';
    return { id: rec.id, status: rec.status, routeId: rec.routeId, amount: null, currency: 'CRC', expiresAt: rec.expiresAt, maskedEmail: rec.maskedEmail, demo: true };
  },
};

// ── Implementación PRODUCCIÓN (backend propio) ─────────────────────────────────────
const apiAdapter = {
  async create(payload, { idempotencyKey } = {}) {
    const data = await apiFetch('/api/registrations', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    });
    if (!data?.id) throw new ServiceError('Respuesta inesperada del servidor.');
    return { id: data.id, status: data.status, expiresAt: data.expiresAt ?? null, demo: false };
  },
  async getStatus(id) {
    const data = await apiFetch(`/api/registrations/${encodeURIComponent(id)}/status`);
    if (!REGISTRATION_STATUSES.includes(data?.status)) throw new ServiceError('Respuesta inesperada del servidor.');
    return { ...data, demo: false };
  },
};

export const registrationService = IS_DEMO ? demoAdapter : apiAdapter;
/** true si el servicio puede atender solicitudes (demo siempre; producción solo con backend). */
export const registrationAvailable = IS_DEMO || BACKEND_CONFIGURED;
