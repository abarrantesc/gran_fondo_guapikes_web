import { registrationService, ServiceUnavailableError } from '../../lib/services/registrationService.js';

/**
 * clientLoader compartido por /pago/resultado y /inscripcion/confirmacion.
 * Lee solo el id opaco ?registro= (sin datos personales) y consulta el estado al servicio:
 * nunca se deduce el resultado de parámetros del redirect de la pasarela.
 */
export async function loadRegistrationStatus({ request }) {
  const id = new URL(request.url).searchParams.get('registro');
  if (!id || !/^[A-Za-z0-9_-]{4,64}$/.test(id)) return { id: null, result: null, error: null };
  try {
    const result = await registrationService.getStatus(id);
    return { id, result, error: null };
  } catch (err) {
    return {
      id,
      result: null,
      error: {
        unavailable: err instanceof ServiceUnavailableError,
        message: err?.message || 'No se pudo consultar el estado. Intentá de nuevo.',
      },
    };
  }
}
