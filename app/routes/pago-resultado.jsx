import { useRevalidator } from 'react-router';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import { IS_DEMO } from '../content/site.js';
import { pageMeta } from '../lib/seo.js';
import { Button, ButtonLink, PageHeader, Section } from '../components/ui.jsx';
import { ErrorNotice } from '../components/inscripcion/Notices.jsx';
import StatusView from '../components/inscripcion/StatusView.jsx';
import PaymentPanel from '../components/inscripcion/PaymentPanel.jsx';
import { loadRegistrationStatus } from '../components/inscripcion/statusLoader.js';

export const meta = () =>
  pageMeta({ title: 'Resultado del pago', description: 'Estado del pago de la inscripción.', path: '/pago/resultado', noindex: true });

// Volver de la pasarela no prueba el pago: el estado siempre se consulta al servicio.
export const clientLoader = loadRegistrationStatus;

export function HydrateFallback() {
  return (
    <>
      <PageHeader eyebrow="Pago" title="Resultado del pago" />
      <Section tone="menta" className="!pt-8 sm:!pt-10">
        <p className="flex items-center gap-2" role="status" aria-live="polite">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> Consultando el estado del pago…
        </p>
      </Section>
    </>
  );
}

export default function PagoResultado({ loaderData }) {
  const { id, result, error } = loaderData ?? {};
  const revalidator = useRevalidator();
  const refreshing = revalidator.state === 'loading';

  return (
    <>
      <PageHeader eyebrow="Pago" title="Resultado del pago" />
      <Section tone="menta" className="!pt-8 sm:!pt-10" data-testid="payment-result" data-state={result?.status ?? (error ? 'error' : 'empty')}>
        <div className="max-w-[760px] space-y-8">
          <p className="sr-only" role="status" aria-live="polite">{refreshing ? 'Actualizando el estado…' : ''}</p>

          {!id && (
            <div data-testid="payment-result-empty" className="space-y-4">
              <p className="text-lg">No hay un pago para consultar desde esta página.</p>
              <ButtonLink to="/inscripcion">Ir a inscripción</ButtonLink>
            </div>
          )}

          {error && (
            <ErrorNotice title={error.unavailable ? 'Servicio no disponible' : 'No se pudo consultar el estado'} testId="payment-result-error">
              <p>{error.message}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {!error.unavailable && (
                  <Button type="button" variant="outline" onClick={() => revalidator.revalidate()} disabled={refreshing}>
                    <RefreshCw aria-hidden="true" className="size-5" /> Intentar de nuevo
                  </Button>
                )}
                <ButtonLink to="/contacto" variant="outline">Escribir a la organización</ButtonLink>
              </div>
            </ErrorNotice>
          )}

          {result && (
            <StatusView status={result.status} demo={result.demo}>
              <div className="mt-6 flex flex-wrap gap-3">
                {result.status === 'paid' && (
                  <ButtonLink to={`/inscripcion/confirmacion?registro=${encodeURIComponent(id)}`} data-testid="go-confirmation">
                    {result.demo ? 'Ver confirmación de prueba' : 'Ver confirmación'}
                  </ButtonLink>
                )}
                {result.status === 'pending_payment' && (
                  <Button type="button" variant="outline" onClick={() => revalidator.revalidate()} disabled={refreshing} data-testid="refresh-status">
                    {refreshing ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <RefreshCw aria-hidden="true" className="size-5" />}
                    {refreshing ? 'Actualizando…' : 'Actualizar estado'}
                  </Button>
                )}
                {result.status === 'expired' && (
                  <ButtonLink to="/inscripcion" data-testid="restart-registration">Iniciar una nueva inscripción</ButtonLink>
                )}
              </div>
            </StatusView>
          )}

          {result && (result.status === 'failed' || result.status === 'cancelled' || (IS_DEMO && result.status === 'pending_payment')) && (
            <section aria-labelledby="reintento" className="space-y-4 rounded-2xl border border-[#e3e6df] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-8">
              <h2 id="reintento">
                {result.status === 'pending_payment' ? 'Probar otro resultado' : 'Reintentar el pago'}
              </h2>
              <p>Se usa la misma inscripción: no se crea un registro duplicado.</p>
              <PaymentPanel registrationId={id} retry />
            </section>
          )}
        </div>
      </Section>
    </>
  );
}
