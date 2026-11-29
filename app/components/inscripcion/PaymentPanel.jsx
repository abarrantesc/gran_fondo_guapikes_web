import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { CreditCard, LoaderCircle } from 'lucide-react';
import { IS_DEMO } from '../../content/site.js';
import { paymentService } from '../../lib/services/paymentService.js';
import { Button } from '../ui.jsx';
import { ErrorNotice } from './Notices.jsx';

export const resultPath = (id) => `/pago/resultado?registro=${encodeURIComponent(id)}`;

/**
 * Inicio de pago (paso 4 y reintento desde /pago/resultado).
 * Producción: pide checkout al backend y redirige a la pasarela (la vuelta NO prueba el pago).
 * Demo: un solo botón que resuelve el pago sin pasarela real (sin textos de demostración a pedido del cliente).
 * Bloqueo de doble envío con ref + estado; los botones solo se deshabilitan durante el envío.
 */
export default function PaymentPanel({ registrationId, onBeforeRedirect, retry = false }) {
  const navigate = useNavigate();
  const lock = useRef(false);
  const [busy, setBusy] = useState(null); // null | 'checkout' | outcome
  const [error, setError] = useState(null);
  const [live, setLive] = useState('');

  async function run(kind, fn) {
    if (lock.current) return;
    lock.current = true;
    setBusy(kind);
    setError(null);
    setLive(kind === 'checkout' ? 'Preparando el pago…' : 'Simulando el resultado del pago…');
    try {
      const keepLocked = await fn();
      if (!keepLocked) {
        lock.current = false;
        setBusy(null);
      }
    } catch (err) {
      setError(err?.message || 'No se pudo iniciar el pago. Intentá de nuevo.');
      setLive('No se pudo iniciar el pago.');
      lock.current = false;
      setBusy(null);
    }
  }

  const startReal = () =>
    run('checkout', async () => {
      const { checkoutUrl } = await paymentService.startCheckout(registrationId);
      onBeforeRedirect?.();
      setLive('Redirigiendo a la pasarela de pago…');
      window.location.assign(checkoutUrl);
      return true; // se queda bloqueado mientras el navegador sale hacia la pasarela
    });

  const simulate = (outcome) =>
    run(outcome, async () => {
      await paymentService.startCheckout(registrationId);
      await paymentService.simulateOutcome(registrationId, outcome);
      onBeforeRedirect?.();
      await navigate(resultPath(registrationId));
      setLive('');
      return false;
    });

  return (
    <div data-testid="payment-panel">
      <p className="sr-only" aria-live="polite" role="status">{live}</p>
      {error && (
        <div className="mb-6">
          <ErrorNotice title="No se pudo continuar con el pago" testId="payment-error">{error}</ErrorNotice>
        </div>
      )}
      {IS_DEMO ? (
        <div>
          <p className="mb-4 text-carbon">
            Te llevaremos a la pasarela de pago segura. El monto lo calcula el servidor; los datos de la tarjeta se ingresan
            solo en la pasarela. Al volver, consultaremos el estado del pago.
          </p>
          <Button
            type="button"
            onClick={() => simulate('paid')}
            disabled={busy !== null}
            aria-busy={busy === 'paid' || undefined}
            data-testid="demo-outcome-paid"
          >
            {busy === 'paid' ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <CreditCard aria-hidden="true" className="size-5" />}
            {busy === 'paid' ? 'Preparando el pago…' : retry ? 'Reintentar pago' : 'Ir a pagar'}
          </Button>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-carbon">
            Te llevaremos a la pasarela de pago segura. El monto lo calcula el servidor; los datos de la tarjeta se ingresan
            solo en la pasarela. Al volver, consultaremos el estado real del pago.
          </p>
          <Button type="button" onClick={startReal} disabled={busy !== null} aria-busy={busy === 'checkout' || undefined} data-testid="start-checkout">
            {busy === 'checkout' ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <CreditCard aria-hidden="true" className="size-5" />}
            {busy === 'checkout' ? 'Preparando el pago…' : retry ? 'Reintentar pago' : 'Ir a pagar'}
          </Button>
        </div>
      )}
    </div>
  );
}
