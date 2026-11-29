import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactSchema, contactDefaults, CONTACT_LIMITS } from '../../lib/schemas/contact.js';
import { submitContact } from '../../lib/services/contactService.js';
import { IS_DEMO } from '../../content/site.js';
import { Button } from '../ui.jsx';
import { errorTextCls, inputCls, labelCls } from '../forms/styles.js';

const FIELDS = [
  { name: 'name', label: 'Nombre', type: 'text', autoComplete: 'name', max: CONTACT_LIMITS.name },
  { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email', inputMode: 'email', max: CONTACT_LIMITS.email },
  { name: 'subject', label: 'Asunto', type: 'text', autoComplete: 'off', max: CONTACT_LIMITS.subject },
];

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className={errorTextCls}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="currentColor">
        <path d="M10 1.5 19 18H1L10 1.5Zm-1 6v5h2v-5H9Zm0 6.5v2h2v-2H9Z" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

export default function ContactForm() {
  const {
    register, handleSubmit, reset, formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(contactSchema), defaultValues: contactDefaults, mode: 'onSubmit', reValidateMode: 'onChange', shouldFocusError: false });
  const [result, setResult] = useState(null);

  const errorList = Object.entries(errors).filter(([k]) => k !== 'website');

  const onInvalid = () => {
    setResult(null);
    // Esperar al render del resumen y enviar el foco ahí.
    requestAnimationFrame(() => document.getElementById('contacto-resumen')?.focus());
  };

  const onValid = async (values) => {
    setResult(null);
    // Honeypot lleno: se descarta sin red y sin pistas para el bot.
    if (values.website) { setResult({ status: 'demo', message: 'Recibido.' }); return; }
    const res = await submitContact(values);
    setResult(res);
    if (res.status === 'sent' || res.status === 'demo') reset(contactDefaults);
    requestAnimationFrame(() => document.getElementById('contacto-resultado')?.focus());
  };

  const ok = result && (result.status === 'sent' || result.status === 'demo');
  const failed = result?.status === 'error';

  return (
    <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} aria-describedby="contacto-aviso" className="relative space-y-5">
      <p id="contacto-aviso" className="text-sm text-[#4a554e]">
        {IS_DEMO
          ? 'Demostración: este mensaje no se envía. Es una prueba del formulario sin conexión a ningún servicio.'
          : 'Todos los campos son obligatorios.'}
      </p>

      {errorList.length > 0 && (
        <div id="contacto-resumen" tabIndex={-1} role="alert" aria-labelledby="resumen-titulo" className="rounded-xl border border-[var(--error)] bg-white p-4 outline-none">
          <h2 id="resumen-titulo" className="!font-sans !text-base !font-semibold">
            Revisá {errorList.length === 1 ? 'este campo' : `estos ${errorList.length} campos`} antes de enviar
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {errorList.map(([name, err]) => (
              <li key={name}>
                <a
                  href={`#contacto-${name}`}
                  className="inline-flex min-h-11 items-center font-medium text-[var(--error)] underline"
                  onClick={(e) => { e.preventDefault(); document.getElementById(`contacto-${name}`)?.focus(); }}
                >
                  {err.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {FIELDS.map((f) => {
        const id = `contacto-${f.name}`;
        const err = errors[f.name]?.message;
        return (
          <div key={f.name}>
            <label htmlFor={id} className={labelCls}>{f.label}</label>
            <input
              id={id}
              type={f.type}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              maxLength={f.max + 50}
              aria-required="true"
              aria-invalid={err ? 'true' : 'false'}
              aria-describedby={err ? `${id}-error` : undefined}
              className={inputCls}
              {...register(f.name)}
            />
            <FieldError id={`${id}-error`}>{err}</FieldError>
          </div>
        );
      })}

      <div>
        <label htmlFor="contacto-message" className={labelCls}>Mensaje</label>
        <textarea
          id="contacto-message"
          rows={7}
          aria-required="true"
          aria-invalid={errors.message ? 'true' : 'false'}
          aria-describedby={errors.message ? 'contacto-message-error' : undefined}
          className={`${inputCls} resize-y`}
          {...register('message')}
        />
        <FieldError id="contacto-message-error">{errors.message?.message}</FieldError>
      </div>

      {/* Honeypot: fuera de pantalla, fuera del árbol de accesibilidad y del orden de tabulación. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contacto-website">No completar este campo</label>
        <input id="contacto-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div>
        <Button type="submit" disabled={isSubmitting} aria-disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : IS_DEMO ? 'Probar envío' : 'Enviar mensaje'}
        </Button>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {isSubmitting && <p className="sr-only">Enviando mensaje.</p>}
        {ok && (
          <div id="contacto-resultado" tabIndex={-1} className="rounded-xl border border-carbon bg-[#f6f8f6] p-4 outline-none">
            <p className="font-semibold text-carbon">
              {result.status === 'demo' ? 'Demostración: este mensaje no se envía.' : result.message}
            </p>
            {result.status === 'demo' && <p className="mt-1 text-sm">No se envió ningún correo ni se guardó ningún dato.</p>}
          </div>
        )}
      </div>
      <div role="alert">
        {failed && (
          <div id="contacto-resultado" tabIndex={-1} className="rounded-xl border border-[var(--error)] bg-white p-4 outline-none">
            <p className="font-semibold text-[var(--error)]">{result.message}</p>
            {result.code !== 'unavailable' && <p className="mt-1 text-sm">Tus datos siguen en el formulario. Podés intentar de nuevo.</p>}
          </div>
        )}
      </div>
    </form>
  );
}
