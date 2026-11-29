import { useEffect, useRef } from 'react';
import { animate, inView } from 'motion';

/** Hover de tarjeta: sube 4 px con sombra suave en 250 ms (CSS). Aplicar al elemento interno, no al que lleva Reveal. */
export const hoverCard =
  'transition-[transform,box-shadow] duration-250 ease-out hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(22,53,40,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Número que cuenta al entrar en pantalla. El HTML prerenderizado ya trae el valor final (visible sin JS);
 * tras hidratar, si no hay reduced motion, cuenta de 0 al valor en ~1,6 s.
 */
export function CountUp({ value, decimals = 0, suffix = '', className }) {
  const ref = useRef(null);
  const fmt = new Intl.NumberFormat('es-CR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const final = `${fmt.format(value)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return undefined;
    const f = new Intl.NumberFormat('es-CR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    let controls;
    el.textContent = `${f.format(0)}${suffix}`;
    const stop = inView(el, () => {
      controls = animate(0, value, {
        duration: 1.6,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => { el.textContent = `${f.format(v)}${suffix}`; },
        onComplete: () => { el.textContent = `${f.format(value)}${suffix}`; },
      });
    });
    return () => {
      stop();
      controls?.stop();
      el.textContent = `${f.format(value)}${suffix}`;
    };
  }, [value, decimals, suffix]);

  return <span ref={ref} className={className}>{final}</span>;
}

/** Barra decorativa que se llena hasta `pct` % al entrar en pantalla (llena y visible sin JS). */
export function FillBar({ pct, delay = 0, className = 'bg-carbon', trackClass = 'bg-black/10' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return undefined;
    el.style.width = '0%';
    const stop = inView(el, () => {
      animate(el, { width: `${pct}%` }, { duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] });
    });
    return () => {
      stop();
      el.style.width = `${pct}%`;
    };
  }, [pct, delay]);
  return (
    <div aria-hidden="true" className={`h-2.5 w-full overflow-hidden rounded-full ${trackClass}`}>
      <div ref={ref} className={`h-full rounded-full ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
