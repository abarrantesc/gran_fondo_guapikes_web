// Framework Mode: frontend estático (sin servidor en runtime) + prerender de páginas públicas.
const PUBLIC_PATHS = [
  '/',
  '/evento',
  '/rutas',
  '/rutas/larga',
  '/rutas/corta',
  '/guia',
  '/galeria',
  '/preguntas-frecuentes',
  '/contacto',
  '/inscripcion',
  '/inscripcion/confirmacion',
  '/pago/resultado',
  '/404',
  '/privacidad',
  '/terminos',
];

export default {
  appDirectory: 'app',
  ssr: false,
  prerender: PUBLIC_PATHS,
};
