import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { rutas } from '../../content/rutas.js';
import { IS_DEMO } from '../../content/site.js';
import { event } from '../../content/event.js';
import { ButtonLink } from '../ui.jsx';
import Reveal from '../Reveal.jsx';

/**
 * Sección de distancias (debajo del hero): una tarjeta por ruta, con foto de fondo,
 * velo de color y la cifra en grande con trazo hueco (-webkit-text-stroke).
 * Fotos reales de la primera edición; no se muestran precios porque no hay confirmados.
 */
const FOTOS = {
  larga: { src: '/fotos/galeria/distancia1.JPG', width: 1617, height: 1080, pos: '50% 38%', alt: 'Dos ciclistas atacando al frente del pelotón en una carretera entre vegetación.' },
  corta: { src: '/fotos/galeria/distancia2.JPG', width: 1080, height: 1617, pos: '50% 30%', alt: 'Ciclista sonriendo antes de la salida, con casco y lentes.' },
};
// Velo: carbón para la ruta larga, verde hoja para la corta (sin amarillo de relleno).
const VELO = {
  larga: 'bg-carbon/72',
  corta: 'bg-carbon/72',
};
const STROKE = { WebkitTextStroke: '2px rgba(255,255,255,.95)', color: 'transparent' };

export default function Distancias() {
  return (
    <section aria-labelledby="distancias-title" className="bg-white py-7 text-carbon sm:py-10">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal className="text-center">
          <h2 id="distancias-title"><span className="title-mark">Distancias</span></h2>
          <p className="mx-auto mt-3 max-w-[55ch] text-[var(--muted)]">
            Las dos rutas de la {event.previousEdition.label.toLowerCase()}, con salida desde el {event.previousEdition.startPlace}.
          </p>
        </Reveal>

        <ul className="mt-8 grid gap-5 sm:gap-6 md:grid-cols-2">
          {rutas.map((r, i) => {
            const f = FOTOS[r.slug];
            return (
              <li key={r.id}>
                <Reveal delay={i * 0.14}>
                  <article className="relative isolate overflow-hidden rounded-2xl">
                    <img
                      src={f.src}
                      width={f.width}
                      height={f.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 -z-20 size-full object-cover"
                      style={{ objectPosition: f.pos }}
                    />
                    <span aria-hidden="true" className={`absolute inset-0 -z-10 ${VELO[r.slug]}`} />
                    <span className="sr-only">{f.alt}</span>

                    <div className="flex min-h-[29rem] flex-col items-center justify-between gap-6 px-5 py-10 text-center text-white sm:min-h-[33rem] sm:px-8 sm:py-12">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.42em] text-white/85">Distancia</p>
                        <p className="font-display mt-2 text-[clamp(4.5rem,13vw,8rem)] font-extrabold leading-none" style={STROKE}>
                          {r.announcedKm}K
                        </p>
                        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/90">{r.name}</p>
                      </div>

                      <dl className="grid w-full max-w-xs gap-3">
                        <div className="rounded-xl border border-white/35 bg-white/10 px-3 py-3 backdrop-blur-[2px]">
                          <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-white/80">Desnivel</dt>
                          <dd className="font-display mt-0.5 text-2xl font-bold">{r.gps.elevationM} m+</dd>
                        </div>
                      </dl>

                      <div className="w-full max-w-xs">
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/85">Precio por confirmar</p>
                        <ButtonLink
                          to={IS_DEMO ? `/inscripcion?ruta=${r.slug}` : `/rutas/${r.slug}`}
                          variant="lima"
                          className="group mt-4 !h-14 w-full !text-base !font-bold"
                        >
                          {IS_DEMO ? 'Inscribirme' : 'Ver la ruta'}
                          <ArrowRight aria-hidden="true" className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
                        </ButtonLink>
                        <Link to={`/rutas/${r.slug}`} className="mt-3 inline-block min-h-11 py-2 text-sm font-medium text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">
                          Detalle de la {r.name.toLowerCase()}
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
