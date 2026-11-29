import { CircleAlert } from 'lucide-react';
import { ButtonLink } from '../ui.jsx';

/** Aviso de error de servicio (texto + icono). */
export function ErrorNotice({ title, children, testId }) {
  return (
    <div data-testid={testId} className="flex items-start gap-3 rounded-2xl border border-[#b3261e] bg-white p-4 text-carbon">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#b3261e]" />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1">{children}</div>}
      </div>
    </div>
  );
}

/** Estado sin formulario: inscripción cerrada o servicio no disponible. No recolecta datos. */
export function NoFormState({ testId, title, children }) {
  return (
    <div data-testid={testId} className="max-w-[65ch]">
      <h2>{title}</h2>
      <div className="mt-4 space-y-4 text-lg">{children}</div>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/contacto">Escribir a la organización</ButtonLink>
        <ButtonLink to="/evento" variant="outline">Ver información del evento</ButtonLink>
      </div>
    </div>
  );
}
