import { LoaderCircle } from 'lucide-react';
import { rutas } from '../content/rutas.js';
import { pageMeta } from '../lib/seo.js';
import { ButtonLink, PageHeader, Section } from '../components/ui.jsx';
import { ErrorNotice } from '../components/inscripcion/Notices.jsx';
import StatusView from '../components/inscripcion/StatusView.jsx';
import { loadRegistrationStatus } from '../components/inscripcion/statusLoader.js';

export const meta = () =>
  pageMeta({ title: 'Confirmación', description: 'Confirmación de inscripción.', path: '/inscripcion/confirmacion', noindex: true });

/**
 * Comprobante no público: en producción el backend solo responde con la cookie de sesión creada
 * al registrarse (ver contrato en registrationService.js). Nunca se busca por cédula.
 * No se genera QR ni número de comprobante: la confirmación real la emite el backend.
 */
export const clientLoader = loadRegistrationStatus;

export function HydrateFallback() {
  return (
    <>
      <PageHeader eyebrow="Inscripción" title="Confirmación" />
      <Section tone="menta" className="!pt-8 sm:!pt-10">
        <p className="flex items-center gap-2" role="status" aria-live="polite">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> Consultando la inscripción…
        </p>
      </Section>
    </>
  );
}

export default function Confirmacion({ loaderData }) {
  const { id, result, error } = loaderData ?? {};
  const ruta = rutas.find((r) => r.id === result?.routeId);
  const paid = result?.status === 'paid';

  return (
    <>
      <PageHeader eyebrow="Inscripción" title="Confirmación" />
      <Section tone="menta" className="!pt-8 sm:!pt-10" data-testid="confirmation" data-state={result?.status ?? (error ? 'error' : 'empty')}>
        <div className="max-w-[760px] space-y-8">

          {!id && (
            <div data-testid="confirmation-empty" className="space-y-4">
              <p className="text-lg">
                No hay una inscripción para mostrar. Por privacidad, la confirmación solo está disponible en la misma sesión en que te inscribiste.
              </p>
              <ButtonLink to="/inscripcion">Ir a inscripción</ButtonLink>
            </div>
          )}

          {error && (
            <ErrorNotice title={error.unavailable ? 'Servicio no disponible' : 'No se pudo mostrar la confirmación'} testId="confirmation-error">
              <p>{error.message}</p>
              <p className="mt-2">
                Si completaste el pago, revisá tu correo o escribí a la organización desde la página de contacto.
              </p>
            </ErrorNotice>
          )}

          {result && !paid && (
            <StatusView status={result.status} demo={result.demo}>
              <div className="mt-6">
                <ButtonLink to={`/pago/resultado?registro=${encodeURIComponent(id)}`}>Ver estado del pago</ButtonLink>
              </div>
            </StatusView>
          )}

          {result && paid && (
            <div data-testid="confirmation-paid" className="rounded-2xl border border-[#e3e6df] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-8">
              <h2>Inscripción confirmada</h2>
              <dl className="mt-4 grid gap-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
                <dt className="font-semibold text-[#4a554e]">Ruta</dt>
                <dd>{ruta?.name ?? '—'}</dd>
                {result.maskedEmail && (
                  <>
                    <dt className="font-semibold text-[#4a554e]">Correo de confirmación</dt>
                    <dd className="break-words">{result.maskedEmail}</dd>
                  </>
                )}
              </dl>
              {!result.demo && <p className="mt-4">Te enviamos los detalles al correo registrado. Guardalo para la entrega del kit.</p>}
            </div>
          )}

          <ButtonLink to="/guia" variant="outline">Ver guía del participante</ButtonLink>
        </div>
      </Section>
    </>
  );
}
