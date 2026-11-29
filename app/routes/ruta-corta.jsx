import { pageMeta } from '../lib/seo.js';
import { getRuta } from '../content/rutas.js';
import RutaDetalle from '../components/paginas/RutaDetalle.jsx';

export const meta = () =>
  pageMeta({
    title: 'Ruta corta',
    description: 'Ruta corta del Gran Fondo Guápiles: 90 km anunciados y 83,32 km medidos por GPS en la primera edición.',
    path: '/rutas/corta',
  });

export default function RutaCorta() {
  return <RutaDetalle ruta={getRuta('corta')} otra={getRuta('larga')} />;
}
