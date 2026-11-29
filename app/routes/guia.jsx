import { Droplet, Zap, Cookie, Pill, Ticket, Gift, Wrench, HardHat, GlassWater, CloudSun, Users, HeartPulse } from 'lucide-react';
import { Section } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import Pendiente from '../components/paginas/Pendiente.jsx';
import PhotoHero from '../components/paginas/PhotoHero.jsx';
import CtaInscripcion from '../components/paginas/CtaInscripcion.jsx';
import { pageMeta } from '../lib/seo.js';
import { hoverCard } from '../components/paginas/Motion.jsx';
import { event } from '../content/event.js';

export const meta = () =>
  pageMeta({
    title: 'Guía del participante',
    description: 'Horarios conocidos, contenido del kit, recomendaciones generales de ciclismo y reglamento provisional del Gran Fondo Guápiles.',
    path: '/guia',
  });

const recomendaciones = [
  [Wrench, 'Revisá tu bicicleta', 'Frenos, cadena, llantas y cambios antes del día del evento. Si dudás, llevala a una revisión mecánica.'],
  [HardHat, 'Casco y visibilidad', 'Usá casco abrochado y, si podés, luces y ropa visible. Respetá las indicaciones de tránsito y del personal.'],
  [GlassWater, 'Hidratación y energía', 'Salí hidratado, tomá líquido con frecuencia y comé algo antes de sentir hambre o sed.'],
  [CloudSun, 'Clima del Caribe', 'Puede haber calor, humedad y lluvia. Llevá protección solar y considerá una capa liviana impermeable.'],
  [Users, 'Rodá en grupo con cuidado', 'Avisá cambios de dirección y frenadas, mantené distancia y evitá movimientos bruscos.'],
  [HeartPulse, 'Conocé tus límites', 'Elegí la distancia según tu preparación y tu salud. Ante cualquier malestar, detenete y pedí ayuda.'],
];

// Icono por item real de event.kit; si se agrega uno nuevo, cae en Gift.
const KIT_ICONS = {
  Botella: Droplet,
  Gel: Zap,
  Snacks: Cookie,
  'Paquete de pastillas de sal': Pill,
  'Cupón y regalías de patrocinadores': Ticket,
};
// Mosaico irregular (5 items): cierra sin huecos en 1, 2 y 4 columnas. Cada icono con su propio color.
const KIT_SPAN = ['sm:col-span-2', '', '', 'sm:col-span-2 lg:col-span-2', 'sm:col-span-2 lg:col-span-2'];
const KIT_COLOR = ['bg-carbon text-white', 'bg-carbon text-white', 'bg-lima text-carbon', 'bg-[#eceee9] text-carbon', 'bg-[#f4f5f3] text-carbon'];
const REC_COLOR = ['bg-carbon text-white', 'bg-carbon text-white', 'bg-lima text-carbon', 'bg-[#eceee9] text-carbon', 'bg-[#f4f5f3] text-carbon', 'bg-carbon text-white'];

export default function Guia() {
  const prev = event.previousEdition;
  return (
    <>
      <PhotoHero
        src="/fotos/galeria/IMG_4691.JPG"
        pos="50% 50%"
        eyebrow="Para participantes"
        title="Guía"
        intro="Horarios, kit, recomendaciones y reglamento. Solo publicamos lo confirmado; el resto figura como pendiente."
      />

      <Section aria-labelledby="horarios-t">
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5"><h2 id="horarios-t"><span className="title-mark">Horarios</span></h2></Reveal>
          <dl className="grid gap-4 sm:grid-cols-[1.2fr_1fr] lg:col-span-7">
            <Reveal delay={0.1}>
              <div className={`h-full rounded-2xl border border-[#e3e6df] bg-[#f4f5f3] p-6 ${hoverCard}`}>
                <dt className="text-sm font-semibold">Salida (primera edición)</dt>
                <dd className="font-display text-7xl font-extrabold leading-none text-carbon">{prev.startTime}</dd>
                <dd className="mt-2">{prev.startPlace}</dd>
              </div>
            </Reveal>
            <Reveal delay={0.25}>
              <div className={`h-full rounded-2xl border border-[#e3e6df] bg-[#f4f5f3] p-6 ${hoverCard}`}>
                <dt className="text-sm font-semibold">Otros horarios</dt>
                <dd className="mt-2">Entrega de kit, tiempo de corte y premiación: <Pendiente /></dd>
              </div>
            </Reveal>
          </dl>
        </div>
      </Section>

      <Section tone="hoja" aria-labelledby="kit-t">
        <Reveal>
          <h2 id="kit-t" className="text-white"><span className="title-mark">Entrega de kit</span></h2>
          <p className="mt-3 text-white/95">El kit de la primera edición incluyó:</p>
        </Reveal>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {event.kit.map((k, i) => {
            const Icon = KIT_ICONS[k] || Gift;
            return (
              <Reveal key={k} as="li" delay={i * 0.1} className={KIT_SPAN[i % KIT_SPAN.length]}>
                <div className={`flex h-full items-center gap-4 rounded-2xl bg-white p-5 text-carbon sm:p-6 ${hoverCard}`}>
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${KIT_COLOR[i % KIT_COLOR.length]}`}>
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                  </span>
                  <span className="text-lg font-semibold">{k}</span>
                </div>
              </Reveal>
            );
          })}
        </ul>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[65ch] text-white/95">{event.kitNote}</p>
          <p className="mt-3">Lugar y fecha de entrega: <Pendiente tone="dark" /></p>
        </Reveal>
      </Section>

      <Section tone="menta" aria-labelledby="recomendaciones-t">
        <Reveal>
          <h2 id="recomendaciones-t"><span className="title-mark">Recomendaciones generales</span></h2>
          <p className="mt-4 max-w-[65ch]">Consejos generales de ciclismo; no sustituyen las indicaciones oficiales del organizador.</p>
        </Reveal>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {recomendaciones.map(([Icon, t, d], i) => (
            <Reveal key={t} as="li" delay={(i % 2) * 0.12}>
              <div className={`flex h-full gap-4 rounded-2xl border border-white bg-white p-5 ${hoverCard}`}>
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${REC_COLOR[i % REC_COLOR.length]}`}>
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <div>
                  <h3>{t}</h3>
                  <p className="mt-1 max-w-[55ch]">{d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="reglamento-t" className="!py-12 sm:!py-16">
        <Reveal className="rounded-2xl border border-[#e3e6df] bg-[#f4f5f3] p-6 sm:p-8">
          <h2 id="reglamento-t"><span className="title-mark">Reglamento</span></h2>
          <p className="mt-3 inline-block rounded-full border border-[#e3e6df] bg-[#eceee9] px-3 py-1 text-sm font-bold text-carbon">Provisional: pendiente de aprobación del organizador</p>
          <div className="mt-4 max-w-[65ch] space-y-3">
            <p>El reglamento oficial todavía no está publicado. Cuando el organizador lo apruebe, lo encontrarás en esta página.</p>
            <p>Documento PDF del reglamento: <Pendiente>Por publicar</Pendiente></p>
          </div>
        </Reveal>
      </Section>

      <CtaInscripcion />
    </>
  );
}
