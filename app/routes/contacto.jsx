import { PageHeader, Section } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import Card from '../components/forms/Card.jsx';
import ContactForm from '../components/contacto/ContactForm.jsx';
import ContactChannels from '../components/contacto/ContactChannels.jsx';
import { pageMeta } from '../lib/seo.js';
import { BRAND_FULL } from '../content/site.js';

export const meta = () =>
  pageMeta({
    title: 'Contacto',
    description: `Escribile a la organización de ${BRAND_FULL}: formulario de contacto y canales oficiales.`,
    path: '/contacto',
  });

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={BRAND_FULL}
        title="Contacto"
        intro="Escribinos tus consultas sobre el evento. La próxima edición está por anunciar."
      />
      <Section tone="menta" className="!pt-8 sm:!pt-10">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8">
          <Reveal>
            <Card>
              <h2 className="mb-6">Enviá un mensaje</h2>
              <ContactForm />
            </Card>
          </Reveal>
          <Reveal delay={0.08}>
            <ContactChannels />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
