import { z } from 'zod';
import { rutas } from '../../content/rutas.js';
import { categorias } from '../../content/categorias.js';
import { generos, lateralidades, residencias, tiposSangre } from '../../content/participante.js';
import { tallas, tiendasRetiro } from '../../content/paquete.js';
import { COUNTRY_CODES, DEFAULT_COUNTRY, phoneDigits, phoneIssue, toE164 } from './phone.js';

/**
 * Esquemas de inscripción (mensajes es-CR). El backend debe repetir esta validación:
 * el cliente nunca es autoridad (ni del monto ni de la validez de los datos).
 * Sin talla de jersey (no está en el kit comunicado).
 * La fecha de nacimiento se pide a pedido del cliente, para calcular la categoría.
 */

export const ROUTE_IDS = rutas.map((r) => r.id);

export const ID_TYPES = [
  { value: 'cedula', label: 'Cédula de identidad (Costa Rica)', hint: '9 dígitos, por ejemplo 1-0000-0000.' },
  { value: 'dimex', label: 'DIMEX (persona extranjera residente)', hint: '11 o 12 dígitos, sin guiones.' },
  { value: 'pasaporte', label: 'Pasaporte (persona extranjera)', hint: 'Entre 5 y 20 letras o números.' },
];

export { DEFAULT_COUNTRY };

/** Valores iniciales: marketing SIN preseleccionar, aceptaciones en falso. */
export const CATEGORY_IDS = categorias.map((c) => c.value);

export const EMPTY_REGISTRATION = {
  routeId: '',
  birthDate: '',
  categoryId: '',
  team: '',
  coupon: '',
  firstName: '',
  lastName1: '',
  lastName2: '',
  gender: '',
  bloodType: '',
  laterality: '',
  localResident: '',
  idType: 'cedula',
  idNumber: '',
  email: '',
  phoneCountry: DEFAULT_COUNTRY,
  phone: '',
  emergencyIdType: 'cedula',
  emergencyIdNumber: '',
  emergencyName: '',
  emergencyLastName: '',
  emergencyCountry: DEFAULT_COUNTRY,
  emergencyPhone: '',
  tshirtSize: '',
  jerseySize: '',
  pickupStore: '',
  medicalNotes: '',
  pickupIdType: 'cedula',
  pickupIdNumber: '',
  pickupName: '',
  pickupLastName: '',
  pickupCountry: DEFAULT_COUNTRY,
  pickupPhone: '',
  acceptTerms: false,
  acceptPrivacy: false,
  marketing: false,
};

/** Datos claramente ficticios para probar en modo demostración. */
export const DEMO_SAMPLE = {
  firstName: 'Persona',
  lastName1: 'Ficticia',
  lastName2: 'de Prueba',
  gender: 'otro',
  bloodType: 'O+',
  laterality: 'diestra',
  localResident: 'no',
  idType: 'cedula',
  idNumber: '1-0000-0000',
  email: 'participante@ejemplo.test',
  phoneCountry: DEFAULT_COUNTRY,
  phone: '8000-0000',
  emergencyIdType: 'cedula',
  emergencyIdNumber: '2-0000-0000',
  emergencyName: 'Contacto',
  emergencyLastName: 'Ficticio',
  emergencyCountry: DEFAULT_COUNTRY,
  emergencyPhone: '8000-0001',
  tshirtSize: 'M',
  jerseySize: 'M',
  pickupStore: 'evento',
  medicalNotes: '',
  pickupIdType: 'cedula',
  pickupIdNumber: '3-0000-0000',
  pickupName: 'Retiro',
  pickupLastName: 'Ficticio',
  pickupCountry: DEFAULT_COUNTRY,
  pickupPhone: '8000-0002',
};

const digits = (v) => v.replace(/[\s-]/g, '');
const country = z.enum(COUNTRY_CODES, { error: 'Elegí el país del teléfono.' });
const GENDER_IDS = generos.map((g) => g.value);
const BLOOD_IDS = tiposSangre.map((t) => t.value);
const LATERALITY_IDS = lateralidades.map((l) => l.value);
const RESIDENCE_IDS = residencias.map((r) => r.value);
const nombre = (etiqueta, max = 60) =>
  z.string().trim().min(1, `Ingresá ${etiqueta}.`).max(max, `No puede superar ${max} caracteres.`);

function checkId(ctx, tipo, valor, path) {
  const id = digits(valor ?? '');
  if (!id) return;
  if (tipo === 'cedula' && !/^\d{9}$/.test(id)) {
    ctx.addIssue({ code: 'custom', path: [path], message: 'La cédula debe tener 9 dígitos, por ejemplo 1-0000-0000.' });
  } else if (tipo === 'dimex' && !/^\d{11,12}$/.test(id)) {
    ctx.addIssue({ code: 'custom', path: [path], message: 'El DIMEX debe tener 11 o 12 dígitos.' });
  } else if (tipo === 'pasaporte' && !/^[A-Za-z0-9]{5,20}$/.test(id)) {
    ctx.addIssue({ code: 'custom', path: [path], message: 'El pasaporte debe tener entre 5 y 20 letras o números.' });
  }
}

function checkPhone(ctx, countryCode, num, path) {
  const message = phoneIssue(countryCode, num);
  if (message) ctx.addIssue({ code: 'custom', path: [path], message });
}

const HOY = () => new Date().toISOString().slice(0, 10);

export const routeStepSchema = z.object({
  routeId: z.enum(ROUTE_IDS, { error: 'Elegí una distancia para continuar.' }),
  birthDate: z
    .string()
    .trim()
    .min(1, 'Ingresá tu fecha de nacimiento.')
    .refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v), 'Usá el formato día/mes/año.')
    .refine((v) => v <= HOY(), 'La fecha no puede ser futura.')
    .refine((v) => Number(v.slice(0, 4)) >= 1900, 'Revisá el año de nacimiento.'),
  categoryId: z.enum(CATEGORY_IDS, { error: 'Elegí una categoría.' }),
  team: z.string().trim().min(1, 'Indicá tu equipo o escribí Independiente.').max(60, 'Máximo 60 caracteres.'),
  // Opcional: el backend valida el cupón al crear el cobro; el cliente nunca decide el descuento.
  coupon: z.string().trim().max(40, 'Máximo 40 caracteres.').optional().or(z.literal('')),
});

export const participantStepSchema = z
  .object({
    firstName: nombre('tu nombre'),
    lastName1: nombre('tu primer apellido'),
    lastName2: nombre('tu segundo apellido'),
    gender: z.enum(GENDER_IDS, { error: 'Elegí una opción.' }),
    bloodType: z.enum(BLOOD_IDS, { error: 'Elegí tu tipo de sangre.' }),
    laterality: z.enum(LATERALITY_IDS, { error: 'Elegí una opción.' }),
    localResident: z.enum(RESIDENCE_IDS, { error: 'Elegí una opción.' }),
    idType: z.enum(ID_TYPES.map((t) => t.value), { error: 'Elegí el tipo de identificación.' }),
    idNumber: z.string().trim().min(1, 'Ingresá el número de identificación.'),
    email: z.string().trim().min(1, 'Ingresá tu correo electrónico.').pipe(z.email('Revisá el correo: debe tener el formato nombre@dominio.com.')),
    phoneCountry: country,
    phone: z.string().trim().min(1, 'Ingresá el número de teléfono.'),
    emergencyIdType: z.enum(ID_TYPES.map((t) => t.value), { error: 'Elegí la nacionalidad del contacto.' }),
    emergencyIdNumber: z.string().trim().min(1, 'Ingresá la identificación del contacto.'),
    emergencyName: nombre('el nombre del contacto'),
    emergencyLastName: nombre('el apellido del contacto'),
    emergencyCountry: country,
    emergencyPhone: z.string().trim().min(1, 'Ingresá el teléfono del contacto de emergencia.'),
  })
  .superRefine((v, ctx) => {
    checkId(ctx, v.idType, v.idNumber, 'idNumber');
    checkId(ctx, v.emergencyIdType, v.emergencyIdNumber, 'emergencyIdNumber');
    checkPhone(ctx, v.phoneCountry, v.phone ?? '', 'phone');
    checkPhone(ctx, v.emergencyCountry, v.emergencyPhone ?? '', 'emergencyPhone');
    if (v.emergencyPhone && v.phone && phoneDigits(v.emergencyPhone) === phoneDigits(v.phone) && v.emergencyCountry === v.phoneCountry) {
      ctx.addIssue({ code: 'custom', path: ['emergencyPhone'], message: 'Usá un teléfono distinto al tuyo para el contacto de emergencia.' });
    }
  });

const TALLA_IDS = tallas.map((t) => t.value);
const TIENDA_IDS = tiendasRetiro.map((t) => t.value);

export const packageStepSchema = z
  .object({
    tshirtSize: z.enum(TALLA_IDS, { error: 'Elegí la talla de la camiseta.' }),
    jerseySize: z.enum(TALLA_IDS, { error: 'Elegí la talla del jersey.' }),
    pickupStore: z.enum(TIENDA_IDS, { error: 'Elegí dónde retirás el paquete.' }),
    medicalNotes: z.string().trim().max(500, 'Máximo 500 caracteres.').optional().or(z.literal('')),
    pickupIdType: z.enum(ID_TYPES.map((t) => t.value), { error: 'Elegí la nacionalidad del contacto.' }),
    pickupIdNumber: z.string().trim().min(1, 'Ingresá la identificación del contacto.'),
    pickupName: nombre('el nombre del contacto'),
    pickupLastName: nombre('el apellido del contacto'),
    pickupCountry: country,
    pickupPhone: z.string().trim().min(1, 'Ingresá el teléfono del contacto.'),
  })
  .superRefine((v, ctx) => {
    checkId(ctx, v.pickupIdType, v.pickupIdNumber, 'pickupIdNumber');
    checkPhone(ctx, v.pickupCountry, v.pickupPhone ?? '', 'pickupPhone');
  });

export const reviewStepSchema = z.object({
  acceptTerms: z.literal(true, { error: 'Aceptá los términos y condiciones para continuar.' }),
  acceptPrivacy: z.literal(true, { error: 'Aceptá la política de privacidad para continuar.' }),
  marketing: z.boolean().optional(),
});

/** Esquemas por paso (índice 0..2). El paso 3 (pago) no tiene campos. */
export const STEP_SCHEMAS = [routeStepSchema, participantStepSchema, packageStepSchema, reviewStepSchema];

/** Campos de cada paso, en orden visual (usado para el resumen de errores y el foco). */
export const STEP_FIELDS = [
  ['routeId', 'birthDate', 'categoryId', 'team', 'coupon'],
  [
    'idType',
    'idNumber',
    'firstName',
    'lastName1',
    'lastName2',
    'phoneCountry',
    'phone',
    'email',
    'gender',
    'bloodType',
    'laterality',
    'localResident',
    'emergencyIdType',
    'emergencyIdNumber',
    'emergencyName',
    'emergencyLastName',
    'emergencyCountry',
    'emergencyPhone',
  ],
  [
    'tshirtSize',
    'jerseySize',
    'pickupStore',
    'medicalNotes',
    'pickupIdType',
    'pickupIdNumber',
    'pickupName',
    'pickupLastName',
    'pickupCountry',
    'pickupPhone',
  ],
  ['acceptTerms', 'acceptPrivacy', 'marketing'],
];

/**
 * Carga útil que el cliente envía al backend: routeId + datos, nunca montos.
 * Normaliza espacios y guiones de identificación; teléfonos en formato E.164 (+50680000000).
 */
export function toRegistrationPayload(v) {
  return {
    routeId: v.routeId,
    birthDate: v.birthDate,
    categoryId: v.categoryId,
    team: v.team.trim().replace(/\s+/g, ' '),
    coupon: v.coupon?.trim() || null,
    participant: {
      firstName: v.firstName.trim().replace(/\s+/g, ' '),
      lastName1: v.lastName1.trim().replace(/\s+/g, ' '),
      lastName2: v.lastName2.trim().replace(/\s+/g, ' '),
      fullName: [v.firstName, v.lastName1, v.lastName2].map((x) => x.trim()).filter(Boolean).join(' ').replace(/\s+/g, ' '),
      gender: v.gender,
      bloodType: v.bloodType,
      laterality: v.laterality,
      localResident: v.localResident === 'si',
      idType: v.idType,
      idNumber: digits(v.idNumber).toUpperCase(),
      email: v.email.trim().toLowerCase(),
      phone: toE164(v.phoneCountry, v.phone),
    },
    emergencyContact: {
      idType: v.emergencyIdType,
      idNumber: digits(v.emergencyIdNumber).toUpperCase(),
      firstName: v.emergencyName.trim().replace(/\s+/g, ' '),
      lastName: v.emergencyLastName.trim().replace(/\s+/g, ' '),
      name: `${v.emergencyName.trim()} ${v.emergencyLastName.trim()}`.replace(/\s+/g, ' '),
      phone: toE164(v.emergencyCountry, v.emergencyPhone),
    },
    package: {
      tshirtSize: v.tshirtSize,
      jerseySize: v.jerseySize,
      pickupStore: v.pickupStore,
      medicalNotes: v.medicalNotes?.trim() || null,
      pickupContact: {
        idType: v.pickupIdType,
        idNumber: digits(v.pickupIdNumber).toUpperCase(),
        firstName: v.pickupName.trim().replace(/\s+/g, ' '),
        lastName: v.pickupLastName.trim().replace(/\s+/g, ' '),
        phone: toE164(v.pickupCountry, v.pickupPhone),
      },
    },
    consents: { terms: v.acceptTerms === true, privacy: v.acceptPrivacy === true, marketing: v.marketing === true },
  };
}
