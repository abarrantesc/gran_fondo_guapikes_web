import { SITE_NAME, BRAND_FULL, SITE_URL, OG_IMAGE } from '../content/site.js';

/**
 * Helper de metadatos para `export function meta()` de cada ruta.
 * Uso: export const meta = () => pageMeta({ title, description, path: '/evento' });
 * noindex: demo, pagos, confirmación, 404.
 */
export function pageMeta({ title, description, path = '/', noindex = false }) {
  const fullTitle = title === SITE_NAME ? BRAND_FULL : `${title} | ${SITE_NAME}`;
  const tags = [
    { title: fullTitle },
    { name: 'description', content: description },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: 'es_CR' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
  if (noindex) tags.push({ name: 'robots', content: 'noindex, nofollow' });
  if (SITE_URL) {
    const base = SITE_URL.replace(/\/$/, '');
    if (!noindex) tags.push({ tagName: 'link', rel: 'canonical', href: `${base}${path}` });
    tags.push({ property: 'og:url', content: `${base}${path}` });
    tags.push({ property: 'og:image', content: `${base}${OG_IMAGE}` });
  }
  return tags;
}
