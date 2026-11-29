import { Link } from 'react-router';
import { Section } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import PhotoHero from '../components/paginas/PhotoHero.jsx';
import Pendiente from '../components/paginas/Pendiente.jsx';
import CtaInscripcion from '../components/paginas/CtaInscripcion.jsx';
import { pageMeta } from '../lib/seo.js';
import { rutas } from '../content/rutas.js';
import { CountUp, FillBar, hoverCard } from '../components/paginas/Motion.jsx';
import { formatKm } from '../lib/format.js';

export const meta = () =>
  pageMeta({
    title: 'Rutas',
    description: 'Compará la ruta larga (120 km anunciados) y la corta (90 km anunciados) del Gran Fondo Guápiles, con su medición GPS.',
    path: '/rutas',
  });

const MAX_KM = Math.max(...rutas.map((r) => r.announcedKm)); // escala común de las barras: la distancia anunciada más larga
const FOTOS = { larga: '/fotos/galeria/IMG_4691.JPG', corta: '/fotos/galeria/IMG_4692.JPG' };

export default function Rutas() {
  return (
    <>
      <PhotoHero
        src="/fotos/hero/IMG_4693.JPG"
        pos="50% 65%"
        eyebrow="Primera edición"
        title="Rutas"
        intro="Dos distancias para rodar el Caribe. Mostramos la distancia anunciada y la medición GPS por separado."
      />

      <Section tone="menta" aria-label="Distancias de las rutas">
        <ul className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          {rutas.map((r, i) => {
            const pct = Math.round((r.gps.km / MAX_KM) * 1000) / 10;
            const larga = i === 0;
            return (
              <Reveal key={r.id} as="li" delay={i * 0.18}>
                <div className={`h-full rounded-2xl p-6 sm:p-8 ${larga ? 'bg-carbon text-white' : 'border border-[#e3e6df] bg-white'} ${hoverCard}`}>
                  <p className="font-semibold">{r.name}</p>
                  <p className={`font-display font-extrabold leading-none ${larga ? 'text-8xl sm:text-9xl' : 'text-7xl text-carbon sm:text-8xl'}`}>
                    <CountUp value={r.announcedKm} /> km
                  </p>
                  <p className={`mt-2 text-sm ${larga ? 'text-white/90' : ''}`}>anunciados</p>
                  <div className="mt-6">
                    <FillBar pct={pct} delay={0.3 + i * 0.2} className={larga ? 'bg-lima' : 'bg-carbon'} trackClass={larga ? 'bg-white/20' : 'bg-[#f4f5f3]'} />
                    <p className={`mt-2 text-sm ${larga ? 'text-white/90' : 'text-[var(--muted)]'}`}>GPS: {formatKm(r.gps.km)}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      <Section aria-label="Detalle de las rutas">
        <div className="grid gap-6 md:grid-cols-[1.25fr_1fr]">
          {rutas.map((r, i) => (
            <Reveal key={r.id} delay={i * 0.18}>
              <article className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white ${i === 0 ? 'border-carbon-viva/40' : 'border-[#e3e6df]'} ${hoverCard}`}>
                <div data-on-photo className={`relative isolate bg-bosque ${i === 0 ? 'aspect-[16/9]' : 'aspect-[16/8]'}`}>
                  <img src={FOTOS[r.slug]} alt="" width="1617" height="1080" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
                  <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-carbon/85 via-carbon/20 to-transparent" />
                  <h2 id={`${r.id}-t`} className="absolute left-5 top-4 text-white">{r.name}</h2>
                  <span aria-hidden="true" className={`absolute bottom-0 left-0 h-1.5 w-24 ${i === 0 ? 'bg-carbon' : 'bg-carbon'}`} />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p>{r.summary}</p>
                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#e3e6df] pt-5">
                    <div>
                      <dt className="text-sm font-semibold">GPS</dt>
                      <dd className="font-display text-4xl font-extrabold leading-none text-carbon">{formatKm(r.gps.km)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold">Desnivel positivo</dt>
                      <dd className="font-display text-4xl font-extrabold leading-none text-carbon">{r.gps.elevationM} m</dd>
                    </div>
                  </dl>
                  <p className="mt-5 text-sm">
                    Archivo GPX:{' '}
                    {r.gpxUrl ? (
                      <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={r.gpxUrl} download>Descargar</a>
                    ) : (
                      <Pendiente>GPX por publicar</Pendiente>
                    )}
                  </p>
                  <p className="mt-auto pt-5">
                    <Link to={`/rutas/${r.slug}`} className="inline-flex min-h-11 items-center font-semibold text-carbon underline decoration-carbon-viva decoration-2 underline-offset-4">
                      Ver detalle de la {r.name.toLowerCase()}
                    </Link>
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaInscripcion />
    </>
  );
}
