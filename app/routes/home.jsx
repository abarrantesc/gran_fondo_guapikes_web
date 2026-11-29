import { pageMeta } from '../lib/seo.js';
import { SITE_NAME, BRAND_FULL, TAGLINE } from '../content/site.js';
import Hero from '../components/home/Hero.jsx';
import Distancias from '../components/home/Distancias.jsx';
import GpxCards from '../components/home/GpxCards.jsx';
import Fechas from '../components/home/Fechas.jsx';
import Sponsors from '../components/home/Sponsors.jsx';
import CtaInscripcion from '../components/paginas/CtaInscripcion.jsx';

export const meta = () =>
  pageMeta({
    title: SITE_NAME, // pageMeta lo convierte en BRAND_FULL para la portada
    description: `${TAGLINE}. ${BRAND_FULL}: ciclismo de ruta en Guápiles, Limón. Primera edición el 22 de noviembre de 2026; próxima edición por anunciar.`,
    path: '/',
  });

// Portada: hero + distancias. El resto de secciones (resumen, kit, GPX, fechas, accesos, patrocinadores, FAQ)
// se quitaron a pedido del cliente; sus componentes siguen en app/components/home/ y app/components/Timeline.jsx.
export default function Page() {
  return (
    <>
      <Hero />
      <Distancias />
      <GpxCards />
      <Fechas />
      <Sponsors />
      <CtaInscripcion />
    </>
  );
}
