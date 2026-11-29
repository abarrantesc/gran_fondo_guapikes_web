import { IS_DEMO } from '../../content/site.js';

/**
 * Servicio de contacto. Misma interfaz en demo y producción:
 *   submitContact(values, { signal? }) -> Promise<ContactResult>
 *   ContactResult = { status: 'demo' | 'sent' | 'error', code?, message }
 *   code: 'unavailable' | 'network' | 'timeout' | 'rate_limited' | 'invalid' | 'server' | 'duplicate'
 *
 * Reglas:
 *  - DEMO: respuesta simulada, sin red. Nunca se dice que se envió un correo.
 *  - PRODUCCIÓN sin endpoint configurado: "servicio no disponible". Sin fallback silencioso a éxito.
 *  - Solo `status: 'sent'` tras una respuesta 2xx real del backend.
 *
 * CONTRATO BACKEND (a implementar; este sitio es estático, sin servidor propio):
 *   POST {VITE_CONTACT_API_URL}   (por ejemplo /api/contact)
 *   Headers: Content-Type: application/json, Idempotency-Key: <uuid generado por intento lógico>
 *   Body: { name, email, subject, message, website }
 *   200/201/202 -> { ok: true }   |  400/422 -> { ok:false, errors? }  |  429 -> rate limit (Retry-After)
 *   El backend DEBE: validar de nuevo todos los campos (tipos, longitudes, formato de correo) sin
 *   confiar en el cliente; descartar si `website` viene lleno; aplicar rate limit por IP/huella
 *   (p. ej. 5 envíos/hora) y protección antiabuso (Turnstile/hCaptcha u otra); deduplicar por
 *   Idempotency-Key; sanear contenido y prevenir inyección de cabeceras de correo; no registrar
 *   datos personales en logs; configurar CORS solo para el dominio del sitio.
 *   VITE_* es público: el endpoint puede ser público, pero NUNCA claves de proveedor de correo.
 */

const ENDPOINT = import.meta.env.VITE_CONTACT_API_URL || '';
const TIMEOUT_MS = 10000;

let inFlight = null; // evita doble envío concurrente
let pendingKey = null; // la misma clave se reutiliza en reintentos hasta que haya éxito

function newKey() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const result = (status, code, message) => ({ status, code, message });

export const DEMO_NOTICE = 'Demostración: este mensaje no se envía.';

async function sendDemo() {
  await new Promise((r) => setTimeout(r, 600)); // simula latencia, sin red
  return result('demo', undefined, DEMO_NOTICE);
}

async function sendReal(values, outerSignal) {
  if (!ENDPOINT) {
    return result('error', 'unavailable', 'El servicio de contacto no está disponible por ahora. Escribinos por Instagram.');
  }
  pendingKey ??= newKey();
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, TIMEOUT_MS);
  outerSignal?.addEventListener('abort', () => controller.abort(), { once: true });
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': pendingKey },
      body: JSON.stringify(values),
      signal: controller.signal,
      credentials: 'omit',
    });
    if (res.ok) {
      pendingKey = null;
      return result('sent', undefined, 'Recibimos tu mensaje. Gracias por escribirnos.');
    }
    if (res.status === 409) { pendingKey = null; return result('sent', 'duplicate', 'Ya habíamos recibido este mensaje.'); }
    if (res.status === 429) return result('error', 'rate_limited', 'Enviaste muchos mensajes seguidos. Esperá unos minutos e intentá de nuevo.');
    if (res.status === 400 || res.status === 422) { pendingKey = null; return result('error', 'invalid', 'El servidor rechazó los datos. Revisá el formulario e intentá de nuevo.'); }
    return result('error', 'server', 'No pudimos enviar tu mensaje por un problema del servicio. Intentá de nuevo más tarde.');
  } catch (err) {
    if (timedOut) return result('error', 'timeout', 'La solicitud tardó demasiado. Revisá tu conexión e intentá de nuevo.');
    if (err?.name === 'AbortError') return result('error', 'network', 'Se canceló el envío.');
    return result('error', 'network', 'No hay conexión con el servicio. Revisá tu internet e intentá de nuevo.');
  } finally {
    clearTimeout(timer);
  }
}

export function submitContact(values, { signal } = {}) {
  if (inFlight) return inFlight; // doble envío: misma promesa, no se repite la solicitud
  inFlight = (IS_DEMO ? sendDemo() : sendReal(values, signal)).finally(() => { inFlight = null; });
  return inFlight;
}
