import { Check } from 'lucide-react';

export const STEPS = [
  { kicker: 'Paso 1', label: 'Ruta' },
  { kicker: 'Paso 2', label: 'Corredor' },
  { kicker: 'Paso 3', label: 'Paquete' },
  { kicker: 'Paso 4', label: 'Revisión' },
  { kicker: 'Final', label: 'Pago' },
];

/**
 * Pasos: en columna a la izquierda desde lg, y en cuadrícula compacta en pantallas chicas.
 * El actual va en carbón; los completados muestran un check.
 */
export default function StepIndicator({ current }) {
  const pct = ((current + 1) / STEPS.length) * 100;

  return (
    <nav aria-label="Progreso de la inscripción" data-testid="step-indicator">
      <p className="sr-only" data-testid="step-counter">
        Paso {current + 1} de {STEPS.length}: {STEPS[current].label}
      </p>

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1 lg:gap-1.5">
        {STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li
              key={s.label}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${active ? 'bg-carbon text-white' : 'text-[#4a554e] lg:bg-transparent'} ${!active ? 'bg-[#f1f2ef] lg:bg-transparent' : ''}`}
            >
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                  active ? 'bg-lima text-carbon' : done ? 'bg-carbon text-white' : 'bg-white text-[#4a554e] ring-1 ring-inset ring-[#d9ddd5]'
                }`}
              >
                {done ? <Check className="size-4" strokeWidth={3} /> : String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-sm font-bold ${active ? 'text-white' : 'text-carbon'}`}>{s.label}</span>
                {active && <span className="block text-xs text-white/75">En curso</span>}
              </span>
              <span className="sr-only">{done ? ' (completado)' : active ? ' (paso actual)' : ' (pendiente)'}</span>
            </li>
          );
        })}
      </ol>

      <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eceee9]">
        <div className="h-full rounded-full bg-carbon transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </nav>
  );
}
