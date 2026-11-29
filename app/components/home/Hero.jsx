import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { animate, inView } from 'motion';
import { ArrowRight } from 'lucide-react';
import { BRAND_FULL, IS_DEMO, TAGLINE_LEAD, TAGLINE_MAIN, TAGLINE_SUB } from '../../content/site.js';
import { event } from '../../content/event.js';
import { rutas } from '../../content/rutas.js';
import { ButtonLink } from '../ui.jsx';

/**
 * ÚNICO PUNTO PARA LA FOTO DEL HERO.
 * Cambiar foto: src, width, height (dimensiones reales) y alt. Solo fotos reales con autorización.
 * IMG_4693: el ciclista de morado que encabeza el pelotón está al ~52 % horizontal y en la mitad inferior.
 * Desktop: la foto es a sangre completa y un degradado negro suave
 * a la izquierda y abajo da contraste al texto. Móvil: la foto ocupa la parte superior y el texto queda debajo.
 */
export const HERO_PHOTO = {
  src: '/fotos/hero/IMG_4693.JPG',
  width: 1617,
  height: 1080,
  alt: 'Pelotón encabezado por un ciclista con camiseta morada, con motocicletas de apoyo a la derecha, en una carretera bordeada de árboles.',
};

/*
 * Entrada en CSS (corre sin JS y termina visible; el HTML prerenderizado nunca queda en opacity 0 si falla el JS):
 * foto 1.08 -> 1 en 1400 ms, líneas del título desde abajo (máscara) 850 ms con 0/120/240 ms, cajitas con stagger 90 ms.
 */
const HERO_CSS = `
@keyframes gfg-photo-in { from { transform: scale(1.08); } to { transform: none; } }
@keyframes gfg-line-in { from { transform: translateY(105%); } to { transform: none; } }
@keyframes gfg-rise-in { from { opacity: .01; transform: translateY(24px); } to { opacity: 1; transform: none; } }
.gfg-photo-in { animation: gfg-photo-in 1400ms cubic-bezier(.22,1,.36,1) both; }
.gfg-line { display: block; overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.gfg-line > span { display: block; animation: gfg-line-in 850ms cubic-bezier(.22,1,.36,1) both; }
.gfg-rise { animation: gfg-rise-in 800ms cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce) {
  .gfg-photo-in, .gfg-line > span, .gfg-rise { animation: none !important; }
}
`;

const shortDate = (iso) =>
  new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Costa_Rica' })
    .format(new Date(`${iso}T12:00:00-06:00`))
    .replace(/\./g, '')
    .replace(/ de /g, ' ');

/** Contador 0 -> valor al entrar en pantalla. El valor final ya está en el HTML; sin JS o con reduced motion no cambia. */
function Counter({ value }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let controls;
    const stop = inView(el, () => {
      controls = animate(0, value, {
        duration: 1.3,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => { el.textContent = String(Math.round(v)); },
      });
    });
    return () => {
      stop();
      controls?.stop();
      el.textContent = String(value);
    };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}

const delay = (ms) => ({ animationDelay: `${ms}ms` });

export default function Hero() {
  const prev = event.previousEdition;
  const photo = HERO_PHOTO;
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.1, 1]);
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);
  const [larga, corta] = rutas;

  const boxes = [
    {
      k: 'Distancias',
      v: (
        <span className="whitespace-nowrap font-display text-4xl font-extrabold leading-none">
          <Counter value={larga.announcedKm} /> <span className="text-white/60">/</span> <Counter value={corta.announcedKm} />
          <span className="ml-1 text-2xl text-lima">km</span>
        </span>
      ),
      sr: `${larga.announcedKm} y ${corta.announcedKm} kilómetros`,
    },
    { k: 'Salida', v: <span className="whitespace-nowrap text-xl font-extrabold leading-tight">{prev.startTime}</span>, sub: prev.startPlace.split(',')[0] },
    { k: 'Edición', v: <span className="whitespace-nowrap text-xl font-extrabold leading-tight">{shortDate(prev.date)}</span>, sub: prev.label },
    { k: 'Próxima', v: <span className="whitespace-nowrap text-xl font-extrabold leading-tight">Por anunciar</span>, sub: 'Fecha y precios' },
  ];

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      data-on-photo
      className="relative isolate flex min-h-[calc(100svh-4.25rem)] flex-col overflow-hidden bg-carbon text-white"
    >
      <style href="gfg-home-hero" precedence="medium">{HERO_CSS}</style>

      {/* Foto: arriba en móvil (68svh), a sangre desplazada a la derecha en desktop. Parallax en el contenedor, entrada CSS en la img. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-[-6svh] -z-20 h-[78svh] overflow-hidden lg:inset-0 lg:h-auto"
        style={reduce ? undefined : { scale: photoScale, y: photoY }}
      >
        <img
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="gfg-photo-in size-full object-cover object-[50%_45%] lg:object-[50%_55%]"
        />
        {/* Móvil: la foto se funde a negro carbón suave hacia abajo, donde empieza el texto. */}
        <span className="absolute inset-0 bg-linear-to-t from-carbon from-[4%] via-carbon/50 via-[30%] to-transparent to-[56%] lg:hidden" />
      </motion.div>
      <span className="sr-only">{photo.alt}</span>

      {/* Degradado funcional en negro carbón (#151815), suave: desde abajo y desde la izquierda en desktop; la foto se ve completa. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-linear-to-t from-carbon/70 via-carbon/15 via-[36%] to-transparent to-[62%] lg:block" />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-[62%] bg-linear-to-r from-carbon/70 from-[15%] via-carbon/40 via-[55%] to-transparent lg:block" />
      {/* Viñeta superior muy suave para que la marca respire sobre la foto. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-36 bg-linear-to-b from-carbon/35 to-transparent" />

      <motion.div
        className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 pb-14 pt-5 sm:px-8 sm:pb-24 sm:pt-8 lg:px-16 lg:pb-28"
        style={reduce ? undefined : { y: textY }}
      >
        <div className="mt-auto max-w-[42rem] pt-[50svh] lg:pt-16">
          <p className="gfg-rise inline-block rounded-full border border-white/70 px-3.5 py-1.5 text-sm font-semibold" style={delay(60)}>
            {prev.label} · {shortDate(prev.date)}
          </p>
          <p className="gfg-rise mt-6 text-lg font-medium text-white/95 sm:text-2xl" style={delay(120)}>{TAGLINE_LEAD}</p>
          <h1
            id="hero-title"
            className="mt-1 text-white"
            style={{ fontSize: 'clamp(3.25rem, 1.6rem + 7vw, 7rem)', lineHeight: 0.95, letterSpacing: '-0.01em' }}
          >
            <span className="gfg-line"><span style={delay(220)}>{TAGLINE_MAIN}</span></span>
          </h1>
          <p className="gfg-rise mt-5 max-w-[46ch] text-base text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,.45)] sm:text-lg" style={delay(330)}>
            {TAGLINE_SUB}
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-[auto_auto_auto_auto]">
            {boxes.map((b, i) => (
              <div
                key={b.k}
                className={`gfg-rise flex flex-col justify-between gap-2 rounded-[10px] border border-white/35 bg-white/[.06] p-3.5 backdrop-blur-[2px] sm:p-4 ${i === 0 ? 'col-span-2 lg:col-span-1' : ''} ${i === 3 ? 'col-span-2 min-[480px]:col-span-1' : ''}`}
                style={delay(320 + i * 90)}
              >
                <dt className="text-xs font-semibold text-white/80 sm:text-sm">{b.k}</dt>
                <dd>
                  {b.sr ? <><span aria-hidden="true">{b.v}</span><span className="sr-only">{b.sr}</span></> : b.v}
                  {b.sub && <span className="mt-0.5 block text-sm text-white/80">{b.sub}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <div className="gfg-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={delay(700)}>
            <ButtonLink
              to={IS_DEMO ? '/inscripcion' : '/contacto'}
              variant="lima"
              className="group !h-14 !px-7 !text-lg !font-bold"
            >
              {IS_DEMO ? 'Inscribirme' : 'Pedir información'}
              <ArrowRight aria-hidden="true" className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </ButtonLink>
            <ButtonLink to="/rutas" variant="outline-light" className="!h-14">Ver rutas</ButtonLink>
          </div>
          <p className="gfg-rise mt-6 flex items-center gap-2.5 text-sm font-semibold sm:text-base" style={delay(820)}>
            <img src="/brand/svg/simbolo-lima.svg" alt="" width="534" height="534" className="size-8 shrink-0" />
            <span>{BRAND_FULL}</span>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
