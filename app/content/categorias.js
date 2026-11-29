/**
 * Categorías y equipos del formulario de inscripción.
 * ATENCIÓN: las categorías son PROVISIONALES, puestas para maquetar el formulario.
 * El organizador debe confirmar los rangos de edad, los nombres y si la categoría se calcula
 * por fecha de nacimiento. Ver CONTENT_TODO.md.
 */
export const categorias = [
  { value: 'juvenil', label: 'Juvenil (menos de 18 años)', min: 0, max: 17 },
  { value: 'sub23', label: 'Sub-23 (18 a 22 años)', min: 18, max: 22 },
  { value: 'abierta', label: 'Abierta (23 a 29 años)', min: 23, max: 29 },
  { value: 'master-a', label: 'Máster A (30 a 39 años)', min: 30, max: 39 },
  { value: 'master-b', label: 'Máster B (40 a 49 años)', min: 40, max: 49 },
  { value: 'master-c', label: 'Máster C (50 a 59 años)', min: 50, max: 59 },
  { value: 'master-d', label: 'Máster D (60 años o más)', min: 60, max: 200 },
];

/** Edad cumplida a la fecha indicada (por defecto hoy). */
export function edadDesde(fechaISO, hoy = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO || '')) return null;
  const [a, m, d] = fechaISO.split('-').map(Number);
  let edad = hoy.getFullYear() - a;
  const cumplio = hoy.getMonth() + 1 > m || (hoy.getMonth() + 1 === m && hoy.getDate() >= d);
  if (!cumplio) edad -= 1;
  return edad >= 0 && edad < 120 ? edad : null;
}

/** Categoría que corresponde a una fecha de nacimiento, o null si la fecha no sirve. */
export function categoriaPorFecha(fechaISO) {
  const edad = edadDesde(fechaISO);
  if (edad === null) return null;
  return categorias.find((c) => edad >= c.min && edad <= c.max) || null;
}

/** Equipos sugeridos. La lista real la define el organizador; el campo admite escribir otro nombre. */
export const equipos = ['Independiente'];
export const EQUIPO_DEFAULT = 'Independiente';
