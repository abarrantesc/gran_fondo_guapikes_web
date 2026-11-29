import { BRAND_FULL, ORGANIZER, SITE_NAME } from '../../content/site.js';
import { event, NEXT_EDITION_LABEL } from '../../content/event.js';

/**
 * Banda superior del formulario: fondo carbón, título en dos líneas (la segunda en lima),
 * líneas decorativas suaves y cajitas con los datos reales del evento.
 */
const prev = event.previousEdition;

export default function FormHeader({ intro }) {
  const datos = [
    { k: 'Fecha', v: NEXT_EDITION_LABEL },
    { k: 'Salida', v: prev.startPlace },
  ];

  return (
    <div className="relative isolate overflow-hidden bg-carbon px-5 py-9 text-white sm:px-8 sm:py-11">
      {/* Líneas decorativas (no aportan información). */}
      <svg aria-hidden="true" viewBox="0 0 800 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full opacity-[0.18]">
        {[0, 14, 28, 42, 56].map((d) => (
          <path key={d} d={`M-20 ${150 - d} C 180 ${80 - d}, 320 ${190 - d}, 520 ${110 - d} S 760 ${40 - d}, 860 ${90 - d}`} fill="none" stroke="#d7e321" strokeWidth="1" />
        ))}
      </svg>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="inline-block rounded-full bg-lima px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-carbon">
            Formulario de inscripción
          </p>
          <h1 className="mt-4 leading-[0.95]" style={{ fontSize: 'clamp(1.75rem, 1.1rem + 2.6vw, 3rem)' }}>
            <span className="block text-white">Inscribite al</span>
            <span className="block text-lima">{SITE_NAME}</span>
          </h1>
          {intro && <p className="mt-4 max-w-[52ch] text-sm text-white/85 sm:text-base">{intro}</p>}
          <p className="sr-only">{BRAND_FULL}, organizado por {ORGANIZER}</p>
        </div>

        <dl className="flex flex-wrap gap-3">
          {datos.map((d) => (
            <div key={d.k} className="min-w-[9rem] rounded-xl border border-white/30 px-4 py-2.5">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/70">{d.k}</dt>
              <dd className="mt-0.5 text-sm font-bold">{d.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
