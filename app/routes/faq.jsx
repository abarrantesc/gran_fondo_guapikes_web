import { PageHeader, Section, ButtonLink } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import { faq } from '../content/faq.js';
import { pageMeta } from '../lib/seo.js';

export const meta = () =>
  pageMeta({
    title: 'Preguntas frecuentes',
    description: 'Respuestas sobre la primera edición del Gran Fondo Guápiles by Nitro Bikes CR: salida, distancias, kit y próxima edición.',
    path: '/preguntas-frecuentes',
  });

// details/summary nativo: todas las respuestas están en el HTML prerenderizado (indexables sin JS)
// y funcionan con teclado sin código adicional. Sin JSON-LD FAQPage (contenido aún no verificado).
export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Gran Fondo Guápiles by Nitro Bikes CR" title="Preguntas frecuentes" intro="Lo esencial sobre la primera edición y lo que todavía está por confirmar." />
      <Section tone="menta">
        <div className="grid max-w-3xl gap-3">
          {faq.map((item, i) => (
            <Reveal key={item.q} delay={Math.min(i * 0.08, 0.4)}>
              <details className="group rounded-xl border border-carbon-viva/25 bg-white transition-shadow duration-200 open:border-turquesa/50 open:shadow-[0_10px_24px_-14px_rgba(22,53,40,0.35)]">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#eceee9] text-carbon transition-colors duration-200 group-open:bg-carbon group-open:text-white">
                    <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-300 group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 3v14M3 10h14" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-[65ch] px-5 pb-5 text-[var(--muted)]">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section tone="agua" className="!py-7 sm:!py-10">
        <Reveal className="flex flex-wrap items-center gap-4">
          <p className="text-lg font-semibold">¿No encontrás tu respuesta?</p>
          <ButtonLink to="/contacto">Ir a contacto</ButtonLink>
        </Reveal>
      </Section>
    </>
  );
}
