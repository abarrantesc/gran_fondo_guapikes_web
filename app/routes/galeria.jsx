import { pageMeta } from '../lib/seo.js';
import { PageHeader, Section, ButtonLink } from '../components/ui.jsx';
import Reveal from '../components/Reveal.jsx';
import GaleriaGrid from '../components/galeria/GaleriaGrid.jsx';
import { fotos } from '../content/galeria.js';

export const meta = () =>
  pageMeta({
    title: 'Galería',
    description: 'Fotografías del Gran Fondo Guápiles: pelotón, carretera y ambiente del evento, publicadas con autorización.',
    path: '/galeria',
  });

export default function Page() {
  const hayFotos = fotos.length > 0;
  return (
    <>
      <PageHeader
        eyebrow="Galería"
        title="Fotos de la primera edición"
        intro="Imágenes del Gran Fondo Guápiles. Tocá una foto para verla en grande y navegá con las flechas del teclado."
      />
      <Section tone="menta">
        {hayFotos ? (
          <Reveal>
            <GaleriaGrid fotos={fotos} />
            <p className="mt-8 max-w-[65ch] text-sm text-[var(--muted)]">
              Fotografías publicadas con autorización. Si aparecés en una y querés que la retiremos, escribinos desde la página de contacto.
            </p>
          </Reveal>
        ) : (
          <Reveal className="max-w-[65ch] rounded-2xl border border-[#e3e6df] bg-white p-6 sm:p-8">
            <h2 className="">Galería en preparación</h2>
            <p className="mt-4 text-lg">
              Las fotos de la primera edición se publicarán cuando estén autorizadas.
            </p>
            <ButtonLink to="/evento" className="mt-6">Conocer el evento</ButtonLink>
          </Reveal>
        )}
      </Section>
    </>
  );
}
