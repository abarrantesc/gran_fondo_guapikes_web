import { PageHeader, Section } from '../ui.jsx';
import Reveal from '../Reveal.jsx';

/** Plantilla de páginas legales PROVISIONALES (privacidad y términos). */
export default function LegalPage({ title, intro, sections }) {
  return (
    <>
      <PageHeader eyebrow="Gran Fondo Guápiles by Nitro Bikes CR" title={title} intro={intro} />
      <Section tone="menta" className="!pt-10">
        <Reveal>
          <div role="note" className="mb-10 max-w-3xl rounded-xl border border-turquesa/40 bg-[#f4f5f3] p-4 font-semibold text-carbon">
            Provisional: pendiente de aprobación del organizador. Este texto no es una política ni unos términos definitivos.
          </div>
        </Reveal>
        <div className="max-w-3xl">
          {sections.map((s, i) => (
            <Reveal key={s.title} delay={Math.min(i * 0.05, 0.2)}>
              <section aria-labelledby={`legal-${s.id}`} className="grid gap-x-6 border-t border-[#e3e6df] py-7 sm:grid-cols-[4.5rem_1fr]">
                <span aria-hidden="true" className="font-display text-5xl font-extrabold leading-none text-carbon">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h2 id={`legal-${s.id}`}>{s.title}</h2>
                  <div className="mt-3 max-w-[65ch] space-y-3 text-[var(--muted)]">
                    {s.body.map((p) => <p key={p}>{p}</p>)}
                  </div>
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
