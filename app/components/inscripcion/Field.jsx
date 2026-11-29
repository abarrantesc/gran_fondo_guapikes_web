import { CircleAlert } from 'lucide-react';
import { errorTextCls, hintCls, inputCls, labelCls } from '../forms/styles.js';

export { inputCls };

/** Id estable del control para enlaces del resumen de errores. */
export const fieldId = (name) => `campo-${name}`;
export const errorId = (name) => `${fieldId(name)}-error`;
export const hintId = (name) => `${fieldId(name)}-ayuda`;

export function describedBy(name, hint, error) {
  return [hint ? hintId(name) : null, error ? errorId(name) : null].filter(Boolean).join(' ') || undefined;
}

/** Mensaje de error: texto + icono (no depende solo del color). */
export function FieldError({ name, message }) {
  if (!message) return null;
  return (
    <p id={errorId(name)} className={errorTextCls}>
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

/**
 * Campo de texto con label persistente (el label NUNCA es el placeholder) y error asociado.
 * La ayuda (`hint`) se usa como placeholder y queda solo para lectores de pantalla,
 * salvo que se pase `showHint` para mostrarla también debajo del label.
 */
export function TextField({ name, label, hint, error, register, required = true, showHint = false, srLabel = false, className = '', ...inputProps }) {
  const id = fieldId(name);
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={srLabel ? 'sr-only' : labelCls}>
        {label}
        {!srLabel && (required ? <Required /> : <span className="font-normal text-[#4a554e]"> (opcional)</span>)}
      </label>
      {hint && <p id={hintId(name)} className={showHint ? hintCls : 'sr-only'}>{hint}</p>}
      <input
        id={id}
        placeholder={hint || undefined}
        className={`${inputCls} scroll-mt-28`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy(name, hint, error)}
        aria-required={required || undefined}
        {...register(name)}
        {...inputProps}
      />
      <FieldError name={name} message={error} />
    </div>
  );
}

export function SelectField({ name, label, hint, error, register, options, placeholder, required = true, srLabel = false, className = '' }) {
  const id = fieldId(name);
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={srLabel ? 'sr-only' : labelCls}>{label}{!srLabel && required && <Required />}</label>
      {hint && <p id={hintId(name)} className={hintCls}>{hint}</p>}
      <select
        id={id}
        className={`${inputCls} scroll-mt-28 appearance-auto`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy(name, hint, error)}
        aria-required="true"
        {...register(name)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <FieldError name={name} message={error} />
    </div>
  );
}

/** Casilla simple sobre blanco: label y control comparten un área táctil de al menos 44 px. */
export function CheckboxField({ name, label, error, register, required = true }) {
  const id = fieldId(name);
  return (
    <div>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 scroll-mt-28 rounded accent-carbon focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-hoja!"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId(name) : undefined}
          aria-required={required || undefined}
          {...register(name)}
        />
        <span className="min-w-0 text-carbon">{label}</span>
      </label>
      <FieldError name={name} message={error} />
    </div>
  );
}

/** Asterisco de campo obligatorio (el aviso general explica qué significa). */
export function Required() {
  return (
    <>
      <span aria-hidden="true" className="ml-0.5 font-bold text-[#b3261e]">*</span>
      <span className="sr-only"> (obligatorio)</span>
    </>
  );
}

/** Campo de solo lectura: muestra un dato que el servidor define (evento, precio). */
export function ReadOnlyField({ label, value, hint, className = '' }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <span className={labelCls}>{label}</span>
      <p className={`${inputCls} flex items-center text-[#4a554e]`}>{value}</p>
      {hint && <p className={hintCls}>{hint}</p>}
    </div>
  );
}

/** Campo con sugerencias (datalist): permite elegir de la lista o escribir otro valor. */
export function ComboField({ name, label, error, register, options = [], placeholder, hint, required = true, srLabel = false, className = '' }) {
  const id = fieldId(name);
  const listId = `${id}-opciones`;
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={srLabel ? 'sr-only' : labelCls}>{label}{!srLabel && required && <Required />}</label>
      <input
        id={id}
        list={listId}
        placeholder={placeholder}
        className={`${inputCls} scroll-mt-28`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy(name, hint, error)}
        aria-required={required || undefined}
        autoComplete="off"
        {...register(name)}
      />
      <datalist id={listId}>
        {options.map((o) => <option key={o} value={o} />)}
      </datalist>
      {hint && <p id={hintId(name)} className={hintCls}>{hint}</p>}
      <FieldError name={name} message={error} />
    </div>
  );
}

/** Área de texto con label persistente y error asociado. */
export function TextAreaField({ name, label, hint, error, register, required = true, rows = 4, className = '' }) {
  const id = fieldId(name);
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={labelCls}>
        {label}
        {required ? <Required /> : <span className="font-normal text-[#4a554e]"> (opcional)</span>}
      </label>
      {hint && <p id={hintId(name)} className="sr-only">{hint}</p>}
      <textarea
        id={id}
        rows={rows}
        placeholder={hint || undefined}
        className={`${inputCls} scroll-mt-28 resize-y`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy(name, hint, error)}
        aria-required={required || undefined}
        {...register(name)}
      />
      <FieldError name={name} message={error} />
    </div>
  );
}
