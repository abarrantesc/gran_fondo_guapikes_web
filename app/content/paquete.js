/**
 * Paquete y retiro.
 * PROVISIONAL: el kit comunicado de la primera edición NO incluía camiseta ni jersey, y no hay
 * tiendas de retiro confirmadas. Estas opciones están para maquetar el paso; el organizador debe
 * confirmar qué prendas se entregan, qué tallas y dónde se retira. Ver CONTENT_TODO.md.
 */
export const tallas = ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((v) => ({ value: v, label: v }));

export const tiendasRetiro = [
  { value: 'guapiles', label: 'Guápiles (por confirmar)' },
  { value: 'san-jose', label: 'San José (por confirmar)' },
  { value: 'evento', label: 'El día del evento, en la salida' },
];
