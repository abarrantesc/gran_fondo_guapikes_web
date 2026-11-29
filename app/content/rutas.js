// Datos históricos de la primera edición. Distancias anunciadas y GPS se muestran diferenciadas.
export const rutas = [
  {
    id: 'larga',
    slug: 'larga',
    name: 'Ruta larga',
    announcedKm: 120,
    gps: { km: 118.7, elevationM: 322 },
    gpxUrl: null, // solo si existe archivo real
    mapUrl: null, // enlace externo verificable cuando exista
    summary: 'La opción de mayor distancia de la primera edición.',
  },
  {
    id: 'corta',
    slug: 'corta',
    name: 'Ruta corta',
    announcedKm: 90,
    gps: { km: 83.32, elevationM: 282 },
    gpxUrl: null,
    mapUrl: null,
    summary: 'La opción de menor distancia de la primera edición.',
  },
];
export const getRuta = (slug) => rutas.find((r) => r.slug === slug);
// Nota interna: NO se muestra en el sitio (el cliente pidió quitarla). Sigue aquí como recordatorio del pendiente.
export const GPS_NOTE = 'Medición GPS de la primera edición, por contrastar con el racebook original.';
