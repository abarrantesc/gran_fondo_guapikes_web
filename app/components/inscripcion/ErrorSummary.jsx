import { forwardRef } from 'react';
import { CircleAlert } from 'lucide-react';
import { fieldId } from './Field.jsx';

/**
 * Resumen de errores: recibe foco al fallar la validación; cada enlace lleva al campo con error.
 * items: [{ name, label, message }]
 */
const ErrorSummary = forwardRef(function ErrorSummary({ items }, ref) {
  if (!items.length) return null;
  const focusField = (e, name) => {
    e.preventDefault();
    const el = document.getElementById(fieldId(name));
    el?.focus();
    el?.scrollIntoView({ block: 'center' });
  };
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-labelledby="resumen-errores-titulo"
      data-testid="error-summary"
      className="mb-8 scroll-mt-28 rounded-2xl border border-[#b3261e] bg-white p-4 text-carbon shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-5"
    >
      <h3 id="resumen-errores-titulo" className="flex items-center gap-2 !text-base !font-semibold !tracking-normal">
        <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-[#b3261e]" />
        {items.length === 1 ? 'Revisá 1 campo para continuar' : `Revisá ${items.length} campos para continuar`}
      </h3>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">
        {items.map((it) => (
          <li key={it.name}>
            <a href={`#${fieldId(it.name)}`} onClick={(e) => focusField(e, it.name)} className="text-[#b3261e] underline underline-offset-4 hover:no-underline">
              {it.label}: {it.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});

export default ErrorSummary;
