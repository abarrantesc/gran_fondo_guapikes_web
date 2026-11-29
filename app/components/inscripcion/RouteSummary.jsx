import { Link } from 'react-router';
import { formatKm } from '../../lib/format.js';

/**
 * Resumen de la distancia elegida, dentro del formulario. Franja oscura con acentos lima.
 * El precio NO se muestra como oferta: no hay tarifas confirmadas y el monto lo calcula el servidor.
 */
export default function RouteSummary({ ruta, serverAmount, className = '' }) {
  return (
    <section
      aria-label="Resumen de tu selección"
      data-testid="route-summary"
      className={`overflow-hidden rounded-2xl bg-carbon text-white ${className}`}
    >
      <span aria-hidden="true" className="block h-1 bg-lima" />
      {ruta ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-lima">Tu selección</p>
            <p className="mt-1 text-lg font-bold leading-tight" data-testid="route-summary-name">{ruta.name}</p>
            <dl className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-xs tabular-nums text-white/85">
              <div className="flex gap-1.5">
                <dt>Anunciada:</dt>
                <dd className="font-semibold text-white">{formatKm(ruta.announcedKm)}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt>GPS:</dt>
                <dd className="font-semibold text-white">{formatKm(ruta.gps.km)} · {ruta.gps.elevationM}&nbsp;m+</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-xs text-white/80">Total</p>
              <p className="text-xl font-extrabold text-lima" data-testid="route-summary-price">{serverAmount ?? 'Por confirmar'}</p>
            </div>
            <Link
              to={`/rutas/${ruta.slug}`}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center rounded-lg border border-white/35 px-3.5 text-xs font-semibold hover:border-lima hover:text-lima"
            >
              Ver ruta<span className="sr-only"> (se abre en otra pestaña)</span>
            </Link>
          </div>
        </div>
      ) : (
        <p className="px-5 py-4 text-sm text-white/85">
          <span className="font-bold uppercase tracking-[0.16em] text-lima">Tu selección:</span> todavía no elegiste distancia.
        </p>
      )}
    </section>
  );
}
