import { visibleSponsors } from '../../content/sponsors.js';
import Reveal from '../Reveal.jsx';

/** Patrocinadores: una sola fila de logos, todos del mismo tamaño (sin niveles). */
function Tile({ s }) {
  const inner = s.logo ? (
    <img src={s.logo} alt={s.name} width={s.width} height={s.height} loading="lazy" decoding="async" className="max-h-20 w-auto max-w-full object-contain" />
  ) : (
    <span className="text-center font-bold leading-tight">{s.name}</span>
  );
  const base = 'flex min-h-32 items-center justify-center rounded-2xl bg-white p-5 text-carbon';
  if (s.url && !s.placeholder) {
    return (
      <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${base} transition-opacity duration-200 hover:opacity-80`}>
        {inner}
        <span className="sr-only"> (abre en una pestaña nueva)</span>
      </a>
    );
  }
  return <div className={base}>{inner}</div>;
}

export default function Sponsors() {
  if (!visibleSponsors.length) return null;

  return (
    <section aria-labelledby="sponsors-title" className="bg-white py-7 text-carbon sm:py-10">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal className="text-center">
          <h2 id="sponsors-title"><span className="title-mark">Patrocinan</span></h2>
        </Reveal>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visibleSponsors.map((s, i) => (
            <Reveal as="li" key={s.name} delay={i * 0.08}>
              <Tile s={s} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
