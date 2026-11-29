import { Container } from '../ui.jsx';

/**
 * Hero de páginas internas: foto a sangre, degradado funcional selva (#163528) desde abajo y desde la izquierda
 * para contraste AA del texto blanco, contenido anclado abajo a la izquierda. La foto es decorativa (alt vacío).
 * Entrada en CSS (foto 1.06 -> 1 en 1400 ms, texto desde abajo): corre sin JS y termina visible.
 * Las fotos de Nitro Bikes llevan marca de agua centrada abajo: el degradado inferior la cubre.
 */
const CSS = `
@keyframes gfg-ph-photo { from { transform: scale(1.06); } to { transform: none; } }
@keyframes gfg-ph-rise { from { opacity: .01; transform: translateY(28px); } to { opacity: 1; transform: none; } }
.gfg-ph-photo { animation: gfg-ph-photo 1400ms cubic-bezier(.22,1,.36,1) both; }
.gfg-ph-rise { animation: gfg-ph-rise 850ms cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce) { .gfg-ph-photo, .gfg-ph-rise { animation: none !important; } }
`;

export default function PhotoHero({ src, pos = 'center', eyebrow, title, intro, top, children }) {
  return (
    <section data-on-photo className="relative isolate flex min-h-[64svh] flex-col justify-end overflow-hidden bg-carbon text-white lg:min-h-[72svh]">
      <style href="gfg-photo-hero" precedence="medium">{CSS}</style>
      <img
        src={src}
        alt=""
        width="1617"
        height="1080"
        fetchPriority="high"
        decoding="async"
        className="gfg-ph-photo absolute inset-0 -z-20 size-full object-cover"
        style={{ objectPosition: pos }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-selva from-[8%] via-selva/70 via-45% to-selva/15" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-selva/85 via-selva/35 via-50% to-transparent" />
      <Container className="pb-12 pt-24 sm:pb-16 lg:pb-20">
        <div className="gfg-ph-rise">
          {top}
          {eyebrow && <p className="mb-4 inline-block rounded-full border border-white/70 px-3.5 py-1.5 text-sm font-semibold">{eyebrow}</p>}
          <h1 className="max-w-[20ch] text-white" style={{ fontSize: 'clamp(2.5rem, 1.6rem + 3.6vw, 4.5rem)', lineHeight: 1.02, letterSpacing: '-0.03em' }}>{title}</h1>
        </div>
        {intro && <p className="gfg-ph-rise mt-5 max-w-[56ch] text-lg text-white/95" style={{ animationDelay: '140ms' }}>{intro}</p>}
        {children && <div className="gfg-ph-rise" style={{ animationDelay: '240ms' }}>{children}</div>}
      </Container>
    </section>
  );
}
