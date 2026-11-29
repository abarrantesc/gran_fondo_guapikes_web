// Origen único de configuración del sitio. VITE_* es público: nunca secretos.
export const SITE_NAME = 'Gran Fondo Guápiles';
export const ORGANIZER = 'Nitro Bikes CR';
// Nombre de marca completo: debe aparecer visible en el sitio (encabezado, portada, pie y metadatos de portada).
export const BRAND_FULL = `${SITE_NAME} by ${ORGANIZER}`;
// Lema del hero: línea de entrada + palabra grande + subtítulo. TAGLINE es el lema completo (footer, metadatos).
export const TAGLINE_LEAD = 'Recorriendo la belleza de';
export const TAGLINE_MAIN = 'Guápiles';
export const TAGLINE = `${TAGLINE_LEAD} ${TAGLINE_MAIN}`;
export const TAGLINE_SUB = 'Dos distancias, una experiencia inolvidable y los paisajes que hacen único al Caribe costarricense.';
export const SITE_URL = import.meta.env.VITE_SITE_URL || '';
// 'demo' | 'production'. En production sin backend, los formularios muestran "servicio no disponible".
export const APP_MODE = import.meta.env.VITE_APP_MODE === 'production' ? 'production' : 'demo';
export const IS_DEMO = APP_MODE === 'demo';
// WhatsApp de la organización (Costa Rica, +506). Cambiar aquí si cambia el número.
export const WHATSAPP_NUMBER = '50686945063';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola, quiero información sobre el Gran Fondo Guápiles.')}`;
export const INSTAGRAM_URL = 'https://www.instagram.com/granfondoguapiles/';
export const OG_IMAGE = '/brand/social/og-oscuro-1200x630.jpg';

export const NAV = [
  { to: '/rutas', label: 'Rutas' },
  { to: '/guia', label: 'Guía' },
  { to: '/contacto', label: 'Contacto' },
];
export const FOOTER_NAV = [
  { to: '/preguntas-frecuentes', label: 'Preguntas frecuentes' },
  { to: '/galeria', label: 'Galería' },
  { to: '/privacidad', label: 'Privacidad' },
  { to: '/terminos', label: 'Términos' },
];
