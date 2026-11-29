import { useSyncExternalStore } from 'react';
import { IS_DEMO } from '../content/site.js';
import { event, NEXT_EDITION_LABEL } from '../content/event.js';
import { pageMeta } from '../lib/seo.js';
import { registrationAvailable } from '../lib/services/registrationService.js';
import { Section } from '../components/ui.jsx';
import RegistrationWizard from '../components/inscripcion/RegistrationWizard.jsx';
import FormHeader from '../components/inscripcion/FormHeader.jsx';
import { NoFormState } from '../components/inscripcion/Notices.jsx';

const OPEN = event.status === 'open';
// Modo: demo (flujo completo sin backend) · closed (producción, evento no abierto) · unavailable (producción sin backend) · open.
const MODE = IS_DEMO ? 'demo' : !OPEN ? 'closed' : !registrationAvailable ? 'unavailable' : 'open';

export function meta() {
  return pageMeta({
    title: 'Inscripción',
    description: 'Inscripción al Gran Fondo Guápiles: elegí ruta, completá tus datos y continuá al pago.',
    path: '/inscripcion',
    noindex: MODE !== 'open',
  });
}

const subscribe = () => () => {};
/** true solo en el cliente tras hidratar: el formulario no se prerenderiza para que sin JS no envíe datos por URL. */
const useHydrated = () => useSyncExternalStore(subscribe, () => true, () => false);

export default function Inscripcion() {
  const hydrated = useHydrated();
  const conFormulario = MODE === 'demo' || MODE === 'open';
  return (
    <Section tone="menta" className="!py-8 sm:!py-12" data-testid={`inscripcion-${MODE}`}>
      <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-3xl border border-[#e3e6df] bg-white shadow-[0_1px_3px_rgba(0,0,0,.06)]">
        <FormHeader
          intro={
            conFormulario
              ? 'Cinco pasos: ruta, corredor, paquete, revisión y pago. Podés volver atrás sin perder lo que escribiste.'
              : `La primera edición ya se realizó. ${NEXT_EDITION_LABEL}.`
          }
        />
        <div className="px-5 py-8 sm:px-8 sm:py-10">
          {MODE === 'closed' && (
            <NoFormState testId="registration-closed" title="Inscripciones cerradas">
              <p>
                No hay inscripciones abiertas en este momento. La fecha, las rutas y los precios de la próxima edición
                se anunciarán en los canales oficiales.
              </p>
              <p>Si tenés consultas, escribí a la organización.</p>
            </NoFormState>
          )}
          {MODE === 'unavailable' && (
            <NoFormState testId="registration-unavailable" title="Servicio no disponible">
              <p>El servicio de inscripción no está disponible en este momento. No se recolectó ningún dato.</p>
              <p>Intentá más tarde o escribí a la organización.</p>
            </NoFormState>
          )}
          {conFormulario && (
            <>
              <noscript>
                <p className="rounded-2xl border border-[#e3e6df] bg-white p-4">
                  La inscripción necesita JavaScript activado. Activalo en tu navegador o escribí a la organización desde la página de contacto.
                </p>
              </noscript>
              {hydrated ? (
                <RegistrationWizard />
              ) : (
                <p className="text-[#4a554e]" aria-live="polite">Cargando el formulario…</p>
              )}
            </>
          )}
        </div>
      </div>
    </Section>
  );
}
