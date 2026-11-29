/**
 * Fotos de la galería. Para agregar una: copiá el archivo a public/fotos/galeria/,
 * leé sus dimensiones reales (sips -g pixelWidth -g pixelHeight archivo) y sumá un objeto.
 * alt: describí solo lo que se ve. caption y credit son opcionales.
 * Solo fotos propias o con autorización. Lista vacía = la página muestra estado vacío.
 */
const CREDIT = 'Nitro Bikes CR';

export const fotos = [
  {
    src: '/fotos/galeria/IMG_4691.JPG',
    width: 1617,
    height: 1080,
    alt: 'Pelotón de ciclistas tomando una curva de la carretera junto a una baranda metálica, bajo árboles de hojas verdes.',
    credit: CREDIT,
  },
  {
    src: '/fotos/galeria/IMG_4657.JPG',
    width: 1080,
    height: 1617,
    alt: 'Pelotón largo de ciclistas subiendo por una carretera angosta rodeada de vegetación verde.',
    credit: CREDIT,
  },
  {
    src: '/fotos/galeria/IMG_4692.JPG',
    width: 1617,
    height: 1080,
    alt: 'Grupo de ciclistas pedaleando en fila por una carretera sombreada entre árboles y vegetación densa.',
    credit: CREDIT,
  },
  // IMG_4690.JPG omitida a propósito: muestra carpas de otra marca (podría leerse como patrocinio). Reactivar solo si el organizador lo confirma.
  {
    src: '/fotos/galeria/IMG_4694.JPG',
    width: 1080,
    height: 1617,
    alt: 'Ciclistas de frente subiendo por una carretera estrecha, con matas de banano a la izquierda y el pelotón alargándose hacia el fondo.',
    credit: CREDIT,
  },
  {
    src: '/fotos/galeria/IMG_4693.JPG',
    width: 1617,
    height: 1080,
    alt: 'Pelotón encabezado por un ciclista con camiseta morada, con motocicletas de apoyo a la derecha, en una carretera bordeada de árboles.',
    credit: CREDIT,
  },
];
