#!/usr/bin/env node
/**
 * Post-build: genera sitemap.xml, robots.txt y 404.html dentro de build/client.
 * Se ejecuta desde package.json > scripts.build, después de `react-router build`.
 * Node ESM puro, sin dependencias. Requiere Node >= 22.12.
 *
 * Modo producción (VITE_SITE_URL = URL https real):
 *   - sitemap.xml con SOLO las rutas de INDEXABLE_PATHS que tienen HTML prerenderizado y sin noindex.
 *   - robots.txt con Allow: / y Disallow de rutas de pago/confirmación, y línea Sitemap.
 *
 * Modo staging (VITE_SITE_URL ausente, placeholder "example", localhost, http o inválida):
 *   - NO se genera sitemap.xml (se elimina uno viejo para no publicar URLs falsas).
 *   - robots.txt con "Disallow: /". Se imprime una advertencia.
 *
 * Siempre: 404.html (copia de la página 404 prerenderizada si existe; si no, __spa-fallback.html).
 *
 * VITE_SITE_URL: se lee de process.env. Si no está, se lee de los archivos .env de Vite
 * (mismo orden de precedencia) para que el HTML canonical y el sitemap usen la misma URL.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLIENT_DIR = join(ROOT, 'build', 'client');
const SITE_NAME = 'Gran Fondo Guápiles';

/**
 * Rutas INDEXABLES: únicas que pueden aparecer en el sitemap.
 *
 * Excluidas a propósito:
 *  - /inscripcion: noindex mientras la demo o la edición esté cerrada. Para indexarla:
 *    quitar el noindex de app/routes/inscripcion.jsx y agregar '/inscripcion' aquí.
 *  - /inscripcion/confirmacion y /pago/resultado: comprobantes y resultados de pago, siempre noindex.
 *  - /privacidad y /terminos: PROVISIONALES hasta la aprobación del organizador.
 *    Para activarlas: agregar '/privacidad' y '/terminos' a este arreglo y confirmar
 *    que la página ya no tiene noindex.
 */
const INDEXABLE_PATHS = [
  '/',
  '/evento',
  '/rutas',
  '/rutas/larga',
  '/rutas/corta',
  '/guia',
  '/galeria',
  '/preguntas-frecuentes',
  '/contacto',
];

// Bloqueadas en robots.txt en producción. Nota: un Disallow impide que los rastreadores lean el
// noindex de esas páginas; por eso no son indexables igualmente sin enlaces externos. Ver README.
const DISALLOW_PATHS = ['/pago/', '/inscripcion/confirmacion', '/__spa-fallback.html'];

const log = (msg) => console.log(`[seo] ${msg}`);
const warn = (msg) => console.warn(`[seo] ADVERTENCIA: ${msg}`);

function readSiteUrlRaw() {
  const fromProcess = process.env.VITE_SITE_URL?.trim();
  if (fromProcess) return { raw: fromProcess, source: 'process.env' };

  // Mismo orden de precedencia que Vite: .env.production.local > .env.production > .env.local > .env
  for (const file of ['.env.production.local', '.env.production', '.env.local', '.env']) {
    const path = join(ROOT, file);
    if (!existsSync(path)) continue;
    const match = readFileSync(path, 'utf8').match(/^\s*VITE_SITE_URL\s*=\s*(.*)$/m);
    if (!match) continue;
    const value = match[1].replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
    if (value) return { raw: value, source: file };
  }
  return { raw: '', source: null };
}

/** Devuelve el origin (https://dominio) o null con el motivo. */
function resolveSiteOrigin(raw) {
  if (!raw) return { origin: null, reason: 'VITE_SITE_URL no está definida' };
  if (/example|\.invalid\b|localhost|127\.0\.0\.1/i.test(raw)) {
    return { origin: null, reason: `VITE_SITE_URL es un placeholder o una dirección local (${raw})` };
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    return { origin: null, reason: `VITE_SITE_URL no es una URL válida (${raw})` };
  }
  if (url.protocol !== 'https:') return { origin: null, reason: `VITE_SITE_URL debe usar https (${raw})` };
  return { origin: url.origin, reason: null };
}

const htmlPathFor = (path) => join(CLIENT_DIR, path === '/' ? 'index.html' : `${path.slice(1)}/index.html`);

function isIndexable(path) {
  const file = htmlPathFor(path);
  if (!existsSync(file)) {
    warn(`${path} no tiene HTML prerenderizado (${file}); se omite del sitemap.`);
    return false;
  }
  if (/<meta[^>]*\bcontent="[^"]*noindex/i.test(readFileSync(file, 'utf8'))) {
    warn(`${path} tiene noindex; se omite del sitemap.`);
    return false;
  }
  return true;
}

const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function sitemapXml(origin, paths) {
  const urls = paths.map((p) => `  <url>\n    <loc>${escapeXml(`${origin}${p}`)}</loc>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function robotsProduction(origin) {
  return [
    '# Generado por scripts/generate-seo.mjs (producción).',
    'User-agent: *',
    'Allow: /',
    ...DISALLOW_PATHS.map((p) => `Disallow: ${p}`),
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

function robotsStaging(reason) {
  return [
    `# Modo staging: ${reason}.`,
    '# No indexar hasta definir VITE_SITE_URL con el dominio real (https).',
    'User-agent: *',
    'Disallow: /',
    '',
  ].join('\n');
}

/** 404.html: página 404 prerenderizada si existe; si no, el SPA fallback de React Router. */
function write404() {
  const prerendered = join(CLIENT_DIR, '404', 'index.html');
  const fallback = join(CLIENT_DIR, '__spa-fallback.html');
  let html;
  if (existsSync(prerendered)) {
    html = readFileSync(prerendered, 'utf8');
    log('404.html: usando la página 404 prerenderizada.');
  } else if (existsSync(fallback)) {
    html = readFileSync(fallback, 'utf8');
    warn('404.html usa __spa-fallback.html: el HTML no trae contenido de 404 hasta que carga el JS.');
  } else {
    warn('No existe 404 prerenderizada ni __spa-fallback.html; no se generó 404.html.');
    return;
  }
  // Metadatos mínimos y noindex para la 404 (se inyectan solo si faltan).
  const extra = [];
  if (!/<title[\s>]/i.test(html)) extra.push(`<title>Página no encontrada | ${SITE_NAME}</title>`);
  if (!/<meta[^>]*name="robots"/i.test(html)) extra.push('<meta name="robots" content="noindex, nofollow"/>');
  if (extra.length && /<head>/i.test(html)) html = html.replace(/<head>/i, `<head>${extra.join('')}`);
  writeFileSync(join(CLIENT_DIR, '404.html'), html);
}

function main() {
  if (!existsSync(CLIENT_DIR)) {
    console.error(`[seo] No existe ${CLIENT_DIR}. Ejecutá react-router build antes.`);
    process.exit(1);
  }

  write404();

  const { raw, source } = readSiteUrlRaw();
  const { origin, reason } = resolveSiteOrigin(raw);

  if (!origin) {
    warn(`${reason}. MODO STAGING: sin sitemap.xml y robots.txt con "Disallow: /".`);
    warn('Definí VITE_SITE_URL con el dominio real (https://...) para generar el sitemap de producción.');
    rmSync(join(CLIENT_DIR, 'sitemap.xml'), { force: true });
    writeFileSync(join(CLIENT_DIR, 'robots.txt'), robotsStaging(reason));
    return;
  }

  const paths = INDEXABLE_PATHS.filter(isIndexable);
  if (paths.length === 0) {
    console.error('[seo] Ninguna ruta indexable tiene HTML prerenderizado válido. Revisá react-router.config.js.');
    process.exit(1);
  }

  writeFileSync(join(CLIENT_DIR, 'sitemap.xml'), sitemapXml(origin, paths));
  writeFileSync(join(CLIENT_DIR, 'robots.txt'), robotsProduction(origin));
  log(`Producción: ${origin} (fuente: ${source}). ${paths.length} URLs en sitemap.xml y robots.txt.`);
}

main();
