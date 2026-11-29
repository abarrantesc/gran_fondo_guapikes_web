import { useEffect, useRef } from 'react';
import { animate, inView } from 'motion';

/**
 * Revelado una vez: translateY 40 px + opacity, 800 ms con easing suave (el cliente pidió movimientos menos rápidos y más dinámicos).
 * NO usa `initial` de motion: eso escribiría estilos ocultos en el HTML prerenderizado y,
 * sin JS, el contenido quedaría invisible. Aquí todo es visible por defecto; tras hidratar
 * solo se oculta lo que está debajo del viewport. Con reduced motion no hace nada.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, className, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (el.getBoundingClientRect().top < window.innerHeight) return undefined;

    el.style.opacity = '0.001';
    el.style.transform = 'translateY(40px)';
    const stop = inView(
      el,
      () => {
        animate(el, { opacity: 1, transform: 'translateY(0px)' }, { duration: 0.85, delay: Math.min(delay, 0.45), ease: [0.22, 1, 0.36, 1] });
      },
      { margin: '0px 0px -60px 0px' },
    );
    return () => {
      stop();
      el.style.opacity = '';
      el.style.transform = '';
    };
  }, [delay]);

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
