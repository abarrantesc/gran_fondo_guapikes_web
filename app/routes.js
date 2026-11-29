import { index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.jsx'),
  route('evento', 'routes/evento.jsx'),
  route('rutas', 'routes/rutas.jsx'),
  route('rutas/larga', 'routes/ruta-larga.jsx'),
  route('rutas/corta', 'routes/ruta-corta.jsx'),
  route('inscripcion', 'routes/inscripcion.jsx'),
  route('inscripcion/confirmacion', 'routes/confirmacion.jsx'),
  route('pago/resultado', 'routes/pago-resultado.jsx'),
  route('guia', 'routes/guia.jsx'),
  route('galeria', 'routes/galeria.jsx'),
  route('preguntas-frecuentes', 'routes/faq.jsx'),
  route('contacto', 'routes/contacto.jsx'),
  route('privacidad', 'routes/privacidad.jsx'),
  route('terminos', 'routes/terminos.jsx'),
  route('*', 'routes/not-found.jsx'),
];
