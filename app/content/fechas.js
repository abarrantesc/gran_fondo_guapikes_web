import { IS_DEMO } from './site.js';

/**
 * FECHAS IMPORTANTES.
 * ATENCIÓN: estas fechas son DE EJEMPLO (placeholder), pedidas por el cliente para maquetar la sección.
 * NO están confirmadas por el organizador. Igual que los patrocinadores ficticios, solo se muestran en
 * modo demo (IS_DEMO); en production `fechasVisibles` queda vacío y la sección no se renderiza.
 * Para publicarlas: confirmar cada fecha, quitar `placeholder: true` y revisar CONTENT_TODO.md.
 */
export const fechas = [
  { date: '5 de noviembre al 15 de diciembre', title: 'Fase 1', status: 'past', placeholder: true },
  { date: '16 de diciembre al 15 de enero', title: 'Fase 2', status: 'past', placeholder: true },
  { date: '16 de enero al 16 de febrero', title: 'Fase 3', status: 'next', placeholder: true },
  { date: '16 de febrero', title: 'Cierre de inscripciones', status: 'future', placeholder: true },
  { date: '19 y 20 de febrero', title: 'Entrega de kits', status: 'future', placeholder: true },
  { date: '27 de febrero', title: 'Feria del evento', status: 'future', placeholder: true },
  { date: '28 de febrero', title: 'Día del evento', status: 'future', placeholder: true },
];

export const fechasVisibles = fechas.filter((f) => IS_DEMO || !f.placeholder);
// Aviso retirado de la interfaz a pedido del cliente; se conserva por si vuelve a hacer falta.
export const FECHAS_DEMO_NOTE = 'Fechas de ejemplo para el diseño (demo). No están confirmadas por el organizador.';
