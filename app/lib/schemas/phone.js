import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from 'libphonenumber-js/min';

/**
 * Países y validación de teléfonos (libphonenumber-js, metadatos "min": valida longitud y patrón
 * nacional por país). El backend debe repetir la validación.
 */

export const DEFAULT_COUNTRY = 'CR';
/** Costa Rica primero y luego los países más frecuentes entre participantes; el resto va alfabético. */
export const PRIORITY_COUNTRIES = ['CR', 'NI', 'PA', 'US', 'CO', 'MX', 'ES'];
export const COUNTRY_CODES = getCountries();

let displayNames;
/** Nombre del país en español (Intl.DisplayNames). Si el entorno no lo soporta, devuelve el código. */
export function countryName(code) {
  if (displayNames === undefined) {
    try {
      displayNames = new Intl.DisplayNames(['es-CR', 'es'], { type: 'region' });
    } catch {
      displayNames = null;
    }
  }
  try {
    return displayNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

export const callingCode = (code) => `+${getCountryCallingCode(code)}`;

/** Minúsculas y sin tildes, para buscar «panama» o «méxico» indistintamente. */
export const normalizeText = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

let countryList;
/** Lista ordenada: prioritarios y luego alfabético en español. Se calcula una vez. */
export function getCountryList() {
  if (countryList) return countryList;
  const toItem = (code) => {
    const name = countryName(code);
    const dial = callingCode(code);
    return { code, name, dial, search: normalizeText(name) };
  };
  const rest = COUNTRY_CODES.filter((c) => !PRIORITY_COUNTRIES.includes(c))
    .map(toItem)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  countryList = [...PRIORITY_COUNTRIES.map(toItem), ...rest];
  return countryList;
}

/** Quita separadores habituales del número nacional (espacios, guiones, puntos, paréntesis). */
export const phoneDigits = (v = '') => v.replace(/[\s\-().]/g, '');

/** Devuelve un mensaje de error (es-CR) o null si el número es válido para el país. */
export function phoneIssue(country, raw) {
  const n = phoneDigits(raw);
  if (!n) return null;
  if (n.startsWith('+')) return 'Escribí el número sin el código de país: el código se elige en el selector.';
  if (!/^\d+$/.test(n)) return 'Usá solo números (podés incluir espacios o guiones).';
  if (!COUNTRY_CODES.includes(country)) return 'Elegí el país del teléfono.';
  if (country === 'CR' && n.length !== 8) return 'Los teléfonos de Costa Rica tienen 8 dígitos, por ejemplo 8000-0000.';
  if (isValidPhoneNumber(n, country)) return null;
  const name = countryName(country);
  const length = validatePhoneNumberLength(n, country);
  if (length === 'TOO_SHORT') return `El número es demasiado corto para un teléfono de ${name}.`;
  if (length === 'TOO_LONG') return `El número es demasiado largo para un teléfono de ${name}.`;
  return `Revisá el número: no corresponde a un teléfono de ${name}.`;
}

/** Formato internacional E.164 (+50680000000) para enviar al backend. */
export function toE164(country, raw) {
  const n = phoneDigits(raw);
  return parsePhoneNumberFromString(n, country)?.number ?? `${callingCode(country)}${n}`;
}
