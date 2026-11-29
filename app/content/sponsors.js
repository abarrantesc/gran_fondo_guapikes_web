import { IS_DEMO } from './site.js';

/**
 * PATROCINADORES.
 * Los logos actuales son PROVISIONALES ("por mientras"): se bajaron de fuentes públicas y están
 * pendientes de autorización y de archivo oficial del organizador. Por eso llevan `placeholder: true`
 * y solo se muestran en modo demo (IS_DEMO); en production `visibleSponsors` queda vacío.
 * Para publicarlos: pedir el logo oficial (preferible SVG/PNG con fondo transparente), confirmar el
 * permiso, quitar `placeholder` y añadir `url` del sitio. Ver CONTENT_TODO.md.
 */
export const sponsors = [
  { name: 'Nitro Cycling', logo: '/brand/sponsors/nitro-cycling.jpg', width: 150, height: 150, placeholder: true },
  { name: 'Hotel Suerre', logo: '/brand/sponsors/hotel-suerre.png', width: 206, height: 148, placeholder: true },
  { name: 'Impetsa, Industria Petrolera', logo: '/brand/sponsors/impetsa.jpg', width: 447, height: 447, placeholder: true },
];

export const visibleSponsors = sponsors.filter((s) => IS_DEMO || !s.placeholder);
export const SPONSORS_DEMO_NOTE = 'Logos provisionales: pendientes de autorización y de archivo oficial.';
