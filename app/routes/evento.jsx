import { Section } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import Pendiente from '../components/paginas/Pendiente.jsx';
import PhotoHero from '../components/paginas/PhotoHero.jsx';
import CtaInscripcion from '../components/paginas/CtaInscripcion.jsx';
import { pageMeta } from '../lib/seo.js';
import { event } from '../content/event.js';
import { BRAND_FULL, INSTAGRAM_URL } from '../content/site.js';
import { formatDate } from '../lib/format.js';
import Timeline from '../components/Timeline.jsx';

export const meta = () =>
  pageMeta({
    title: 'Evento',
    description: 'Historia, ubicación y organización del Gran Fondo Guápiles by Nitro Bikes CR, un evento de ciclismo en Guápiles, Pococí, Limón.',
    path: '/evento',
  });

const card = 'rounded-2xl bg-white p-6 sm:p-8';
const prev = event.previousEdition;

// Cronología real: solo la edición realizada y lo pendiente.
const FECHAS = [
  { date: '22 nov 2026', title: `${prev.label} realizada`, detail: `Salida desde el ${prev.startPlace}, ${prev.startTime}.`, status: 'past' },
  { date: 'Por anunciar', title: 'Próxima edición', detail: 'Sin fecha ni precios confirmados.', status: 'next' },
  { date: 'Por anunciar', title: 'Inscripciones', detail: 'Se anunciarán en este sitio y en el Instagram oficial.', status: 'future' },
];

export default function Evento() {
  return (
    <>
      <PhotoHero
        src="/fotos/galeria/IMG_4692.JPG"
        pos="50% 55%"
        eyebrow={event.concept}
        title="El evento"
        intro={`${BRAND_FULL}: un gran fondo de ciclismo de ruta en Guápiles, en el Caribe costarricense.`}
      />

      <Section aria-labelledby="historia-t">
        <Reveal className="grid gap-8 lg:grid-cols-12">
          <h2 id="historia-t" className="lg:col-span-5"><span className="title-mark">Historia</span></h2>
          <div className="max-w-[65ch] space-y-4 lg:col-span-7">
            <p>
              La primera edición del Gran Fondo Guápiles se realizó el {formatDate(prev.date)}, con salida desde el {prev.startPlace} a las {prev.startTime}.
              Se ofrecieron dos distancias: una ruta larga y una corta.
            </p>
            <p>El proyecto está en sus comienzos. Compartiremos más historia del evento a medida que se confirme y se documente.</p>
          </div>
        </Reveal>
      </Section>

      <Section tone="menta">
        <div className="grid gap-5 lg:grid-cols-12">
          <Reveal as="section" className={`${card} lg:col-span-7`} aria-labelledby="ubicacion-t">
            <h2 id="ubicacion-t"><span className="title-mark">Ubicación</span></h2>
            <p className="mt-4 max-w-[65ch]">{event.location}. En la primera edición la salida fue en el {prev.startPlace}.</p>
            <p className="mt-4 max-w-[65ch]">Punto de salida y logística de la próxima edición: <Pendiente /></p>
          </Reveal>
          <Reveal as="section" delay={0.15} className="rounded-2xl bg-carbon p-6 text-white sm:p-8 lg:col-span-5" aria-labelledby="organizacion-t">
            <h2 id="organizacion-t"><span className="title-mark">Organización</span></h2>
            <p className="mt-4">El evento se presenta como <strong>{BRAND_FULL}</strong>. El organizador es {event.organizer}.</p>
            <p className="mt-4">
              Novedades en el Instagram oficial{' '}
              <a className="inline-flex min-h-11 items-center font-semibold text-white underline decoration-2 underline-offset-4 hover:decoration-4" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @granfondoguapiles<span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section aria-labelledby="naturaleza-t">
        <Reveal className="grid gap-8 lg:grid-cols-12">
          <h2 id="naturaleza-t" className="lg:col-span-5"><span className="title-mark">Naturaleza del evento</span></h2>
          <div className="max-w-[65ch] space-y-4 lg:col-span-7">
            <p>
              Un gran fondo es una salida cicloturista de larga distancia: se rueda en grupo por carretera, con distintas distancias a elegir. El concepto del evento es «{event.concept}».
            </p>
            <p>Categorías, tiempos y formato de clasificación: <Pendiente /></p>
          </div>
        </Reveal>
      </Section>

      <Section tone="agua" aria-labelledby="fechas-t">
        <Reveal className="text-center">
          <h2 id="fechas-t"><span className="title-mark">Fechas importantes</span></h2>
        </Reveal>
        <Timeline items={FECHAS} className="mt-10" />
      </Section>

      <CtaInscripcion />
    </>
  );
}
