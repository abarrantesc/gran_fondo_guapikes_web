// Único origen de datos de edición, estado, fechas y precios.
// Información histórica: contrastar con el racebook original antes de publicar.
export const event = {
  name: 'Gran Fondo Guápiles',
  location: 'Guápiles, Pococí, Limón, Costa Rica',
  concept: 'Recorriendo la belleza de Guápiles',
  // 'past' | 'announced' | 'open' | 'closed'
  status: 'past',
  nextEdition: null, // { date, registrationOpen, prices } cuando exista confirmación
  previousEdition: {
    label: 'Primera edición',
    date: '2026-11-22',
    startPlace: 'Hotel Suerre, Guápiles',
    startTime: '6:30 a. m.',
    // Precios históricos: NO son la oferta actual.
    historicPricesCRC: { regular: { larga: 18000, corta: 17000 }, preventa: { larga: 15000, corta: 14000 } },
  },
  organizer: 'Nitro Bikes CR', // organizador: mostrar siempre "Gran Fondo Guápiles by Nitro Bikes CR" como texto; no es patrocinador ni se usa su logo sin archivo suministrado
  kit: ['Botella', 'Gel', 'Snacks', 'Paquete de pastillas de sal', 'Cupón y regalías de patrocinadores'],
  kitNote: 'Kit de la primera edición; vigencia para la próxima edición por confirmar.',
};
export const NEXT_EDITION_LABEL = 'Próxima edición por anunciar';
