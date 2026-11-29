import { lazy, Suspense, useRef, useState } from 'react';

const Lightbox = lazy(() => import('./Lightbox.jsx'));

/**
 * Filas justificadas en CSS puro: cada foto crece en proporción a su relación de aspecto
 * (flex-grow = ratio) con una altura base común, así cada fila cierra a ancho completo con
 * cualquier número de fotos y sin celdas vacías. El pseudo-elemento final evita que una
 * última fila con pocas fotos se estire demasiado.
 */
const tileStyle = (foto) => {
  const ratio = foto.width / foto.height;
  return { flexGrow: Math.round(ratio * 100), flexBasis: `calc(var(--row-h) * ${ratio.toFixed(3)})` };
};

export default function GaleriaGrid({ fotos }) {
  const [open, setOpen] = useState(null);
  const triggerRef = useRef(null);

  const openAt = (i, el) => {
    triggerRef.current = el;
    setOpen(i);
  };
  const close = () => {
    setOpen(null);
    triggerRef.current?.focus();
  };

  return (
    <>
      <ul className="flex flex-wrap gap-2 [--row-h:150px] after:grow-[150] after:basis-0 after:content-[''] sm:gap-3 sm:[--row-h:200px] lg:[--row-h:260px]">
        {fotos.map((foto, i) => (
          <li key={foto.src} style={tileStyle(foto)} className="min-w-0 overflow-hidden rounded-xl bg-[#eceee9]">
            <button
              type="button"
              onClick={(e) => openAt(i, e.currentTarget)}
              aria-haspopup="dialog"
              aria-label={`Ampliar foto ${i + 1} de ${fotos.length}: ${foto.alt}`}
              className="group block size-full min-h-11 cursor-zoom-in"
            >
              <img
                src={foto.src}
                width={foto.width}
                height={foto.height}
                alt=""
                loading={i < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="size-full object-cover transition-transform duration-[250ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <Suspense fallback={null}>
          <Lightbox fotos={fotos} index={open} onClose={close} onIndex={setOpen} />
        </Suspense>
      )}
    </>
  );
}
