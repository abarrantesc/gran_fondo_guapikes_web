import { pageMeta } from '../lib/seo.js';
import { getRuta } from '../content/rutas.js';
import RutaDetalle from '../components/paginas/RutaDetalle.jsx';

export const meta = () =>
  pageMeta({
    title: 'Ruta larga',
    description: 'Ruta larga del Gran Fondo Guápiles: 120 km anunciados y 118,7 km medidos por GPS en la primera edición.',
    path: '/rutas/larga',
  });

export default function RutaLarga() {
  return <RutaDetalle ruta={getRuta('larga')} otra={getRuta('corta')} />;
}
