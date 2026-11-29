/**
 * Opciones del formulario del corredor.
 * PROVISIONALES: el organizador debe confirmar qué datos pide de verdad (género, tipo de sangre,
 * lateralidad y residencia local) y si son obligatorios. Ver CONTENT_TODO.md.
 */
export const generos = [
  { value: 'femenino', label: 'Femenino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'otro', label: 'Prefiero no indicarlo' },
];

export const tiposSangre = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((v) => ({ value: v, label: v }));

export const lateralidades = [
  { value: 'diestra', label: 'Diestra' },
  { value: 'zurda', label: 'Zurda' },
];

/** Pregunta local: residencia en la zona del evento. */
export const RESIDENCIA_LABEL = '¿Sos de Guápiles o Pococí?';
export const residencias = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
];
