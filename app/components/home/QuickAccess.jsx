import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { fotos } from '../../content/galeria.js';
import Reveal from '../Reveal.jsx';

const foto = (name) => fotos.find((f) => f.src.endsWith(name));

// Fotos elegidas por dónde está el sujeto: el texto va abajo, sobre asfalto o vegetación con degradado selva.
// La primera es la grande (2x2 en desktop); las otras dos se apilan a su derecha.
const TILES = [
  { to: '/guia', title: 'Guía del participante', text: 'Horarios, entrega de kit y recomendaciones.', f: foto('IMG_4694.JPG'), pos: 'object-[50%_35%]' },
  { to: '/galeria', title: 'Galería', text: 'Fotos de la primera edición.', f: foto('IMG_4691.JPG'), pos: 'object-[72%_50%]' },
  { to: '/evento', title: 'El evento', text: 'Historia, organización y salida.', f: foto('IMG_4657.JPG'), pos: 'object-[40%_55%]' },
];

export default function QuickAccess() {
  const tiles = TILES.filter((t) => t.f);
  if (!tiles.length) return null;
  return (
    <section aria-labelledby="acceso-title" className="bg-white py-7 text-carbon sm:py-10">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal>
          <h2 id="acceso-title"><span className="title-mark">Antes de rodar</span></h2>
        </Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr] lg:grid-rows-2">
          {tiles.map((t, i) => (
            <Reveal as="li" key={t.to} delay={i * 0.12} className={i === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
              <Link
                to={t.to}
                className={`group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-carbon p-5 text-white sm:p-7 ${
                  i === 0 ? 'min-h-[22rem] lg:min-h-[34rem]' : 'min-h-[15rem]'
                }`}
              >
                <img
                  src={t.f.src}
                  width={t.f.width}
                  height={t.f.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105 ${t.pos}`}
                />
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-selva via-selva/55 via-45% to-transparent" />
                <span className={`font-extrabold leading-tight tracking-tight ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>{t.title}</span>
                <span className="mt-1 flex items-end justify-between gap-4 text-white/90">
                  {t.text}
                  <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-carbon text-carbon transition-transform duration-500 group-hover:translate-x-1">
                    <ArrowRight className="size-5" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
