/**
 * Estilos compartidos de formularios (inscripción y contacto): input neutro de formulario moderno.
 * Reposo: relleno gris muy claro, borde 1px neutro, radio 10px. Texto 16 px en móvil (evita el zoom
 * automático de iOS al enfocar) y 14 px desde sm. Foco: fondo blanco y UN solo anillo de 2px en
 * verde hoja (1px de borde + 1px de sombra, sin saltos de maquetación). El contorno transparente mantiene el
 * foco visible en modo de alto contraste. Error: borde rojo (sin fondos rojos); el icono y el texto lo acompañan.
 */
export const focusRing =
  'focus:border-carbon focus:bg-white focus:shadow-[0_0_0_1px_#151815] focus-visible:outline-2! focus-visible:outline-offset-0! focus-visible:outline-transparent!';

/** Caja base sin ancho ni display (la usan inputs y el botón de país). */
export const fieldBoxCls = `min-h-11 rounded-[10px] border border-piedra bg-[#f4f5f3] px-3 py-2 text-base text-carbon sm:text-sm transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-[#6b746e] hover:border-[#aeb5aa] aria-[invalid=true]:border-[#b3261e] aria-[invalid=true]:focus:border-carbon ${focusRing}`;

export const inputCls = `block w-full ${fieldBoxCls}`;

/** Card de formulario: blanca, borde fino, radio 16, sombra muy suave. Va sobre fondo menta/agua. */
export const cardCls = 'rounded-2xl border border-[#e3e6df] bg-white p-4 text-carbon shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-6';

export const labelCls = 'mb-1 block text-xs font-semibold text-carbon';
export const hintCls = 'mb-1 text-xs text-[#4a554e]';
export const errorTextCls = 'mt-1 flex items-start gap-1.5 text-xs font-medium text-[#b3261e]';
