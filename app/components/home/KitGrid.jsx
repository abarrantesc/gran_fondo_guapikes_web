import { Cookie, Droplet, Gift, Pill, Ticket, Zap } from 'lucide-react';
import { event } from '../../content/event.js';
import Reveal from '../Reveal.jsx';

// Icono por palabra clave del ítem real de event.kit (sin inventar ítems). Gift como respaldo.
const ICONS = [
  [/botella/i, Droplet],
  [/gel/i, Zap],
  [/snack/i, Cookie],
  [/pastilla|sal\b/i, Pill],
  [/cup[oó]n|regal/i, Ticket],
];
const iconFor = (item) => ICONS.find(([re]) => re.test(item))?.[1] ?? Gift;

/*
 * Mosaico de tamaños variados (no tarjetas idénticas). Colores con contraste AA:
 * carbón sobre hoja-viva / sol-suave / menta-fuerte / blanco; blanco sobre turquesa.
 * Grilla de 6 columnas en md: el primero ocupa 2x2, el resto 2 columnas.
 */
const TILES = [
  { cls: 'col-span-2 md:row-span-2 bg-carbon text-carbon', icon: 'bg-white/30 text-carbon', big: true },
  { cls: 'md:col-span-2 bg-carbon text-white', icon: 'bg-white/15 text-white' },
  { cls: 'md:col-span-2 bg-lima text-carbon', icon: 'bg-white/70 text-carbon' },
  { cls: 'md:col-span-2 bg-white text-carbon', icon: 'bg-[#f4f5f3] text-carbon' },
  { cls: 'md:col-span-2 bg-[#eceee9] text-carbon', icon: 'bg-white/70 text-carbon' },
];

export default function KitGrid() {
  return (
    <section aria-labelledby="kit-title" className="bg-[#f4f5f3] py-7 text-carbon sm:py-10">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="kit-title"><span className="title-mark">Kit de inscripción</span></h2>
          <p className="max-w-[46ch] text-[var(--muted)]">{event.kitNote}</p>
        </Reveal>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-6">
          {event.kit.map((item, i) => {
            const Icon = iconFor(item);
            const t = TILES[i % TILES.length];
            return (
              <Reveal
                as="li"
                key={item}
                delay={Math.min(i * 0.09, 0.45)}
                className={`flex flex-col justify-between gap-6 rounded-2xl p-5 sm:p-6 ${t.big ? 'min-h-48 md:min-h-full' : 'min-h-36'} ${t.cls}`}
              >
                <span className={`grid place-items-center rounded-full ${t.big ? 'size-16' : 'size-12'} ${t.icon}`}>
                  <Icon aria-hidden="true" className={t.big ? 'size-8' : 'size-6'} strokeWidth={2} />
                </span>
                <span className={`font-bold leading-tight ${t.big ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>{item}</span>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
