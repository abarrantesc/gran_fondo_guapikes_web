/**
 * Banderas SVG (country-flag-icons, 3x2). Solo se importa el mapa código → URL: cada SVG se emite como
 * archivo aparte (?no-inline, no se incrusta en el JS) y el navegador lo descarga al mostrarse
 * (<img loading="lazy">). No se usan emojis de bandera porque Windows no los muestra.
 */
const FLAG_URLS = import.meta.glob('../../../node_modules/country-flag-icons/3x2/[A-Z][A-Z].svg', {
  query: '?url&no-inline',
  import: 'default',
  eager: true,
  exhaustive: true,
});

const byCode = {};
for (const [path, url] of Object.entries(FLAG_URLS)) {
  byCode[path.slice(path.lastIndexOf('/') + 1, -4)] = url;
}

export const flagUrl = (code) => byCode[code];
