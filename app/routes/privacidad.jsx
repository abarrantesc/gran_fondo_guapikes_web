import LegalPage from '../components/contacto/LegalPage.jsx';
import { pageMeta } from '../lib/seo.js';

export const meta = () =>
  pageMeta({
    title: 'Privacidad (provisional)',
    description: 'Borrador provisional de privacidad de Gran Fondo Guápiles by Nitro Bikes CR, pendiente de aprobación del organizador.',
    path: '/privacidad',
    noindex: true, // provisional hasta aprobación del organizador
  });

const sections = [
  { id: 'responsable', title: 'Responsable', body: ['Responsable del tratamiento: por confirmar por el organizador (Nitro Bikes CR). Razón social y datos de identificación: por confirmar.'] },
  { id: 'datos', title: 'Qué datos se pedirían', body: ['En el formulario de contacto: nombre, correo electrónico, asunto y mensaje.', 'En una futura inscripción, los datos que defina el organizador. Hoy no hay inscripción abierta.'] },
  { id: 'finalidad', title: 'Finalidad', body: ['Responder consultas sobre el evento y, cuando exista, gestionar la inscripción. Otras finalidades: por confirmar.'] },
  { id: 'conservacion', title: 'Conservación y derechos', body: ['Plazos de conservación y cómo ejercer derechos sobre los datos: por confirmar por el organizador y su asesoría legal.'] },
  { id: 'terceros', title: 'Terceros y cookies', body: ['Proveedores de correo, pagos o analítica: por confirmar. Este sitio no usa estos servicios mientras no se confirme lo contrario.'] },
  { id: 'contacto', title: 'Contacto', body: ['Canal de contacto para temas de privacidad: por confirmar. Mientras tanto, Instagram @granfondoguapiles.'] },
];

export default function Page() {
  return <LegalPage title="Privacidad" intro="Borrador de estructura mientras el organizador define la política." sections={sections} />;
}
