import { data } from 'react-router';
import { PageHeader, Section, ButtonLink } from '../components/ui.jsx';
import { pageMeta } from '../lib/seo.js';

export const meta = () =>
  pageMeta({
    title: 'Página no encontrada',
    description: 'La página que buscás no existe o cambió de lugar.',
    path: '/404',
    noindex: true,
  });

// ssr:false => no hay loader de servidor; clientLoader lanza 404 (data() es la API vigente en v8).
// El error lo captura el ErrorBoundary de esta ruta, que conserva Header/Footer del layout raíz.
export function clientLoader() {
  throw data(null, { status: 404 });
}

function NotFoundView() {
  return (
    <>
      <PageHeader eyebrow="Error 404" title="Página no encontrada" intro="La dirección que abriste no existe o cambió de lugar. Elegí a dónde seguir." />
      <Section tone="menta" className="!pt-10">
        <p aria-hidden="true" className="mb-6 font-display text-9xl font-extrabold leading-none text-carbon sm:text-[12rem]">404</p>
        <nav aria-label="Volver al sitio" className="flex flex-wrap gap-4">
          <ButtonLink to="/">Ir al inicio</ButtonLink>
          <ButtonLink to="/rutas" variant="outline">Ver rutas</ButtonLink>
          <ButtonLink to="/contacto" variant="outline">Contacto</ButtonLink>
        </nav>
      </Section>
    </>
  );
}

export function ErrorBoundary() {
  return <NotFoundView />;
}

export default function Page() {
  return <NotFoundView />;
}
