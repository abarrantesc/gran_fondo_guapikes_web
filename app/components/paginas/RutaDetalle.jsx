import { Link } from 'react-router';
import { Mountain, GlassWater, ClipboardCheck, MapPin } from 'lucide-react';
import { ButtonLink, Section } from '../ui.jsx';
import Reveal from '../Reveal.jsx';
import Pendiente from './Pendiente.jsx';
import PhotoHero from './PhotoHero.jsx';
import CtaInscripcion from './CtaInscripcion.jsx';
import { CountUp, FillBar, hoverCard } from './Motion.jsx';

const FOTOS = { larga: ['/fotos/hero/IMG_4693.JPG', '50% 60%'], corta: ['/fotos/galeria/IMG_4692.JPG', '50% 60%'] };

const decimalsOf = (n) => (String(n).split('.')[1] || '').length;

/** Plantilla única de detalle de ruta. `ruta` viene de getRuta(); `otra` es la ruta hermana. */
export default function RutaDetalle({ ruta, otra }) {
  const [foto, pos] = FOTOS[ruta.slug] || FOTOS.larga;
  const pct = Math.min(100, Math.round((ruta.gps.km / ruta.announcedKm) * 1000) / 10);
  const secciones = [
    { id: 'perfil', Icon: Mountain, icon: 'bg-carbon text-white', col: 'md:col-span-3', box: 'bg-[#f4f5f3] border-[#e3e6df]', title: 'Perfil de la ruta', body: `Desnivel positivo medido por GPS en la primera edición: ${ruta.gps.elevationM} m+. El detalle del perfil altimétrico está` },
    { id: 'hidratacion', Icon: GlassWater, icon: 'bg-carbon text-white', col: 'md:col-span-2', box: 'bg-[#f4f5f3] border-[#e3e6df]', title: 'Hidratación y abastecimiento', body: 'La ubicación de los puntos de hidratación está' },
    { id: 'requisitos', Icon: ClipboardCheck, icon: 'bg-lima text-carbon', col: 'md:col-span-5', box: 'bg-white border-[#e3e6df]', title: 'Requisitos', body: 'Los requisitos de participación (edad, equipo, tiempo máximo) están' },
  ];
  return (
    <>
      <PhotoHero
        src={foto}
        pos={pos}
        title={ruta.name}
        intro={ruta.summary}
        top={
          <p className="mb-4 text-sm font-semibold">
            <Link to="/rutas" className="inline-flex min-h-11 items-center underline underline-offset-4">Rutas</Link> / Primera edición
          </p>
        }
      />

      <Section tone="menta" aria-labelledby="distancia-t">
        <Reveal>
          <h2 id="distancia-t"><span className="title-mark">Distancia</span></h2>
        </Reveal>
        <dl className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
          <Reveal delay={0}>
            <div className={`h-full rounded-2xl bg-carbon p-6 text-white sm:p-8 ${hoverCard}`}>
              <dt className="text-sm font-semibold text-white/90">Distancia anunciada</dt>
              <dd className="mt-2 font-display text-7xl font-extrabold leading-none sm:text-8xl">
                <CountUp value={ruta.announcedKm} /> km
              </dd>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className={`h-full rounded-2xl border border-[#e3e6df] bg-white p-6 ${hoverCard}`}>
              <dt className="text-sm font-semibold">Medición GPS</dt>
              <dd className="mt-2 font-display text-6xl font-extrabold leading-none text-carbon sm:text-7xl">
                <CountUp value={ruta.gps.km} decimals={decimalsOf(ruta.gps.km)} /> km
              </dd>
              <dd className="mt-5"><FillBar pct={pct} delay={0.3} className="bg-carbon" trackClass="bg-[#f4f5f3]" /></dd>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <div className={`h-full rounded-2xl border border-[#e3e6df] bg-white p-6 ${hoverCard}`}>
              <dt className="text-sm font-semibold">Desnivel positivo</dt>
              <dd className="mt-2 font-display text-6xl font-extrabold leading-none text-carbon sm:text-7xl">
                <CountUp value={ruta.gps.elevationM} /> m
              </dd>
            </div>
          </Reveal>
        </dl>
      </Section>

      <Section>
        <div className="grid gap-4 md:grid-cols-5">
          {secciones.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.12} className={s.col}>
              <section aria-labelledby={`${s.id}-t`} className={`flex h-full gap-4 rounded-2xl border p-6 ${s.box} ${hoverCard}`}>
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${s.icon}`}>
                  <s.Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 id={`${s.id}-t`}>{s.title}</h3>
                  <p className="mt-3">{s.body} <Pendiente /></p>
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="agua" aria-labelledby="mapa-t" className="!py-7 sm:!py-10">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
          <h2 id="mapa-t" className="flex items-center gap-3">
            <MapPin aria-hidden="true" className="size-8 shrink-0 text-carbon" strokeWidth={1.75} />
            Mapa y GPX
          </h2>
          <div className="max-w-[65ch] space-y-4">
            {/* Slot de mapa bajo demanda: se activará cuando exista mapUrl verificable. No dibujar recorridos. */}
            {ruta.mapUrl ? (
              <p>
                <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={ruta.mapUrl} target="_blank" rel="noopener noreferrer">
                  Ver el mapa de la {ruta.name.toLowerCase()} (enlace externo)
                </a>
              </p>
            ) : (
              <p><strong>Mapa por publicar.</strong> Todavía no hay un mapa verificado de esta ruta.</p>
            )}
            {ruta.gpxUrl ? (
              <p>
                <a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={ruta.gpxUrl} download>Descargar archivo GPX</a>
              </p>
            ) : (
              <p>Archivo GPX: <Pendiente>GPX por publicar</Pendiente></p>
            )}
          </div>
        </Reveal>
      </Section>

      <Section className="!py-7 sm:!py-10">
        <Reveal as="p" className="flex max-w-[65ch] flex-wrap items-center gap-x-3 gap-y-2">
          <span>¿Querés comparar?</span>
          <ButtonLink to={`/rutas/${otra.slug}`} variant="outline">Ver la {otra.name.toLowerCase()}</ButtonLink>
          <Link to="/rutas" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Comparativa completa</Link>
        </Reveal>
      </Section>
      <CtaInscripcion />
    </>
  );
}
