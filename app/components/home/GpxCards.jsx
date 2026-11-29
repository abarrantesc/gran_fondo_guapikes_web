import { Download, FileClock } from 'lucide-react';
import { rutas } from '../../content/rutas.js';
import Reveal from '../Reveal.jsx';

/**
 * Bloques de descarga GPX, uno por ruta: cifra grande sobre fondo oscuro con rayas diagonales
 * suaves y el símbolo de la marca como marca de agua.
 * La descarga aparece SOLO si rutas[].gpxUrl existe (hoy es null): si no, estado "GPX por publicar".
 */
const PATTERN_CSS = `
.gfg-gpx {
  background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.055) 0 2px, transparent 2px 14px);
}
`;

export default function GpxCards() {
  return (
    <section aria-labelledby="gpx-title" className="bg-white py-7 text-carbon sm:py-10">
      <style href="gfg-gpx-pattern" precedence="medium">{PATTERN_CSS}</style>
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal className="text-center">
          <h2 id="gpx-title"><span className="title-mark">Archivos de ruta</span></h2>
          <p className="mx-auto mt-3 max-w-[55ch] text-[var(--muted)]">
            Descargá el recorrido para tu ciclocomputadora cuando esté publicado.
          </p>
        </Reveal>

        <ul className="mt-8 grid gap-5 sm:gap-6 md:grid-cols-2">
          {rutas.map((r, i) => (
            <Reveal as="li" key={r.id} delay={i * 0.14}>
              <article className="gfg-gpx relative isolate flex min-h-[19rem] flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl bg-carbon px-5 py-12 text-center text-white sm:min-h-[22rem] sm:px-8">
                <img
                  src="/brand/svg/simbolo-blanco.svg"
                  alt=""
                  width="534"
                  height="534"
                  loading="lazy"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -right-5 -z-10 size-40 opacity-[0.07] sm:size-52"
                />
                <p className="font-display text-[clamp(3.5rem,9vw,6rem)] font-extrabold uppercase leading-[0.85]">
                  GPX
                  <span className="block">{r.announcedKm} km</span>
                </p>
                <p className="sr-only">{r.name}</p>

                {r.gpxUrl ? (
                  <a
                    href={r.gpxUrl}
                    download
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold uppercase tracking-[0.18em] text-carbon transition-colors duration-200 hover:bg-lima"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    Descargar ruta
                    <span className="sr-only"> de la {r.name.toLowerCase()} (archivo GPX)</span>
                  </a>
                ) : (
                  <p className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 px-7 text-sm font-bold uppercase tracking-[0.18em] text-white/85">
                    <FileClock aria-hidden="true" className="size-4" />
                    GPX por publicar
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
