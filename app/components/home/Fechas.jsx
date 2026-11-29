import { fechasVisibles } from '../../content/fechas.js';
import Timeline from '../Timeline.jsx';
import Reveal from '../Reveal.jsx';

/** Relieve del fondo: rayas diagonales claras + luz y sombra internas en los bordes. */
const RELIEVE_CSS = `
.gfg-relieve {
  background-color: #f2f3f0;
  background-image:
    repeating-linear-gradient(135deg, rgba(255,255,255,.75) 0 3px, transparent 3px 12px),
    repeating-linear-gradient(135deg, rgba(21,24,21,.045) 0 1px, transparent 1px 12px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(21,24,21,.07);
}
`;

/** Fechas importantes: título resaltado en lima + línea de tiempo numerada. Oculta si no hay fechas visibles. */
export default function Fechas() {
  if (fechasVisibles.length === 0) return null;
  return (
    <section aria-labelledby="fechas-title" className="gfg-relieve py-10 text-carbon sm:py-14">
      <style href="gfg-relieve" precedence="medium">{RELIEVE_CSS}</style>
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16">
        <Reveal className="text-center">
          <h2 id="fechas-title">
            <span className="title-mark">Fechas importantes</span>
          </h2>
        </Reveal>
        <Timeline items={fechasVisibles} className="mt-10" />
      </div>
    </section>
  );
}
