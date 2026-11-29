import Reveal from './Reveal.jsx';

/**
 * Línea de tiempo "Fechas importantes": círculos numerados sobre una línea, título de fase y fecha debajo.
 * API: <Timeline items={[{ date, title, detail?, status?: 'past' | 'next' | 'future' }]} />
 * Desktop: horizontal (una columna por hito, la línea pasa por el centro de los círculos).
 * Móvil: vertical, con la línea a la izquierda.
 * Los hitos "next"/"future" no llevan fecha confirmada: se muestran tal cual, sin inventar nada.
 */
const STATUS_TEXT = { past: 'Realizado', next: 'Próximo', future: 'Pendiente' };

function Circle({ n, status }) {
  const base = 'relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-base font-extrabold';
  // Solo lima, carbón, grises y blanco (sin verdes ni naranja).
  const tone =
    status === 'past'
      ? 'bg-carbon text-white'
      : status === 'next'
        ? 'bg-lima text-carbon ring-4 ring-lima/30'
        : 'bg-white text-carbon/55 ring-2 ring-inset ring-carbon/20';
  return <span aria-hidden="true" className={`${base} ${tone}`}>{n}</span>;
}

export default function Timeline({ items = [], className = '' }) {
  return (
    <ol className={`relative grid gap-8 md:grid-flow-col md:auto-cols-fr md:gap-4 ${className}`}>
      {/* Línea horizontal (desktop): pasa por el centro de los círculos. */}
      <span aria-hidden="true" className="absolute left-0 right-0 top-6 hidden h-0.5 bg-carbon/15 md:block" />
      {/* Línea vertical (móvil). */}
      <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-0.5 -translate-x-1/2 bg-carbon/15 md:hidden" />

      {items.map((it, i) => {
        const status = it.status || 'future';
        return (
          <li key={`${it.title}-${i}`} className="relative">
            <Reveal delay={i * 0.14} className="flex gap-4 md:flex-col md:items-center md:gap-4 md:text-center">
              <Circle n={i + 1} status={status} />
              <div className="min-w-0 pt-1 md:pt-0">
                <p className="text-base font-extrabold uppercase leading-tight text-carbon sm:text-lg">
                  {it.title}
                  <span className="sr-only"> ({STATUS_TEXT[status]})</span>
                </p>
                <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted)]">{it.date}</p>
                {it.detail && <p className="mx-auto mt-2 max-w-[28ch] text-sm text-[var(--muted)]">{it.detail}</p>}
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
