import { Ban, CircleCheck, CircleX, Clock, Hourglass } from 'lucide-react';

/** Presentación de cada estado del registro/pago: icono + título + explicación (no solo color). */
export const STATUS_INFO = {
  pending_payment: {
    Icon: Clock,
    title: 'Pago pendiente',
    tone: 'border-[#8a6d00] text-[#6b5400]',
    text: 'Todavía no hay confirmación del pago. Puede tardar unos minutos. No pagués de nuevo: actualizá el estado más tarde.',
  },
  paid: {
    Icon: CircleCheck,
    title: 'Pago aprobado',
    tone: 'border-[#1f6b3a] text-[#1f6b3a]',
    text: 'El pago quedó confirmado por el servidor y la inscripción está completa.',
  },
  failed: {
    Icon: CircleX,
    title: 'Pago rechazado',
    tone: 'border-[#b3261e] text-[#b3261e]',
    text: 'La pasarela rechazó el pago. Tu inscripción sigue pendiente: podés reintentar con otro medio de pago.',
  },
  cancelled: {
    Icon: Ban,
    title: 'Pago cancelado',
    tone: 'border-[#3f4a43] text-[#3f4a43]',
    text: 'Cancelaste el pago antes de completarlo. Tu inscripción sigue pendiente y podés reintentar.',
  },
  expired: {
    Icon: Hourglass,
    title: 'Inscripción expirada',
    tone: 'border-[#3f4a43] text-[#3f4a43]',
    text: 'Terminó el tiempo para completar el pago. Iniciá una nueva inscripción. Si ves un cargo, escribí a la organización.',
  },
};

export default function StatusView({ status, demo, children }) {
  const info = STATUS_INFO[status];
  if (!info) return null;
  const { Icon } = info;
  return (
    <div data-testid="status-view" data-status={status} className={`rounded-2xl border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-8 ${info.tone}`}>
      <h2 className="flex items-center gap-3">
        <Icon aria-hidden="true" className="size-7 shrink-0" />
        <span className="min-w-0">{info.title}</span>
      </h2>
      <p className="mt-3 text-carbon">
        {demo
          ? `Resultado simulado: ${info.title.toLowerCase()}. Nadie quedó inscrito y no se cobró nada.`
          : info.text}
      </p>
      {children}
    </div>
  );
}
