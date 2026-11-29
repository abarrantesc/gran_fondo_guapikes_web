import { MessageCircle } from 'lucide-react';
import { Section } from '../ui.jsx';
import Reveal from '../Reveal.jsx';
import { WHATSAPP_URL } from '../../content/site.js';
import { NEXT_EDITION_LABEL } from '../../content/event.js';

/** Cierre de página: franja oscura con el estado de la próxima edición y contacto por WhatsApp. */
export default function CtaInscripcion({ tone = 'white' }) {
  return (
    <Section tone={tone === 'carbon' || tone === 'bosque' ? 'white' : tone} className="!py-7 sm:!py-10">
      <Reveal className="grid gap-6 overflow-hidden rounded-2xl bg-carbon p-6 text-white sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <h2 className="text-white">{NEXT_EDITION_LABEL}</h2>
          <p className="mt-3 max-w-[60ch] text-white/90">
            Todavía no hay fecha ni precios confirmados para la próxima edición.
          </p>
        </div>
        <div className="lg:justify-self-end">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-lima px-6 py-3 font-semibold text-carbon transition-colors duration-150 hover:bg-[#c8d31c]"
          >
            <MessageCircle aria-hidden="true" className="size-5" />
            WhatsApp
            <span className="sr-only"> (abre en una pestaña nueva)</span>
          </a>
        </div>
      </Reveal>
    </Section>
  );
}
