import { useCallback, useEffect, useRef } from "react";

const FOCUSABLE =
  'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
const iconBtn =
  "inline-flex size-12 items-center justify-center rounded-lg bg-white text-carbon transition-colors duration-200 hover:bg-[#eceee9] focus-visible:outline-lima";

function Icon({ d }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

/** Visor accesible. Se carga con React.lazy solo al abrir la primera foto. */
export default function Lightbox({ fotos, index, onClose, onIndex }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const total = fotos.length;
  const foto = fotos[index];

  // Bloqueo de scroll del fondo y foco inicial.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);


  const go = useCallback((delta) => onIndex((index + delta + total) % total), [index, total, onIndex]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "Tab") {
        const items = dialogRef.current?.querySelectorAll(FOCUSABLE);
        if (!items?.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [go, onClose]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Visor de fotos de la galería"
      className="fixed inset-0 z-[100] flex flex-col bg-carbon/95 text-white"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-base font-semibold tabular-nums"
        >
          {index + 1} de {total}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor"
          className={iconBtn}
        >
          <Icon d="M6 6l12 12M18 6L6 18" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-20">
        {total > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Foto anterior"
            className={`${iconBtn} absolute left-2 top-1/2 z-10 -translate-y-1/2 sm:left-5`}
          >
            <Icon d="M15 5l-7 7 7 7" />
          </button>
        )}
        <img
          key={foto.src}
          src={foto.src}
          width={foto.width}
          height={foto.height}
          alt={foto.alt}
          decoding="async"
          className="max-h-full max-w-full object-contain"
          style={{ aspectRatio: `${foto.width} / ${foto.height}` }}
        />
        {total > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Foto siguiente"
            className={`${iconBtn} absolute right-2 top-1/2 z-10 -translate-y-1/2 sm:right-5`}
          >
            <Icon d="M9 5l7 7-7 7" />
          </button>
        )}
      </div>

      <div className="min-h-16 px-5 py-4 text-center text-sm text-white/85">
        {foto.caption && (
          <p className="text-base text-white">{foto.caption}</p>
        )}
      </div>
    </div>
  );
}
