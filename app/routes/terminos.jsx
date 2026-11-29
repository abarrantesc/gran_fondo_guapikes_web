import LegalPage from '../components/contacto/LegalPage.jsx';
import { pageMeta } from '../lib/seo.js';

export const meta = () =>
  pageMeta({
    title: 'Términos (provisional)',
    description: 'Borrador provisional de términos de Gran Fondo Guápiles by Nitro Bikes CR, pendiente de aprobación del organizador.',
    path: '/terminos',
    noindex: true, // provisional hasta aprobación del organizador
  });

const sections = [
  { id: 'organizador', title: 'Organizador', body: ['Gran Fondo Guápiles by Nitro Bikes CR. Razón social y datos legales: por confirmar.'] },
  { id: 'uso', title: 'Uso del sitio', body: ['El sitio ofrece información del evento. La información histórica de la primera edición puede cambiar para próximas ediciones.'] },
  { id: 'inscripcion', title: 'Inscripción y pagos', body: ['No hay inscripción abierta. Condiciones de inscripción, precios, cambios y reembolsos: por confirmar.'] },
  { id: 'participacion', title: 'Participación y riesgos', body: ['Reglamento, seguros, exoneración de responsabilidad y requisitos del participante: por confirmar por el organizador.'] },
  { id: 'imagen', title: 'Uso de imagen', body: ['Condiciones sobre fotografías y video del evento: por confirmar.'] },
  { id: 'ley', title: 'Ley aplicable y contacto', body: ['Jurisdicción y canal de contacto: por confirmar. Mientras tanto, Instagram @granfondoguapiles.'] },
];

export default function Page() {
  return <LegalPage title="Términos" intro="Borrador de estructura mientras el organizador define las condiciones." sections={sections} />;
}
