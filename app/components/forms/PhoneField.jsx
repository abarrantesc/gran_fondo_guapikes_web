import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useController } from 'react-hook-form';
import { Check, ChevronDown, CircleAlert, Search } from 'lucide-react';
import { DEFAULT_COUNTRY, PRIORITY_COUNTRIES, callingCode, countryName, getCountryList, normalizeText } from '../../lib/schemas/phone.js';
import { flagUrl } from './flags.js';
import { errorTextCls, fieldBoxCls, focusRing, inputCls, labelCls } from './styles.js';
import { Required } from '../inscripcion/Field.jsx';

function Flag({ code, eager = false }) {
  const src = flagUrl(code);
  if (!src) return <span aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] bg-piedra" />;
  return (
    <img
      src={src}
      alt=""
      width={24}
      height={16}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="h-4 w-6 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(21,24,21,.12)]"
    />
  );
}

function filterCountries(list, query) {
  const q = normalizeText(query);
  if (!q) return list;
  const digits = q.replace(/^\+/, '');
  const byDial = /^\d+$/.test(digits);
  const matches = list.filter(
    (c) => c.search.includes(q) || c.code.toLowerCase() === q || (byDial && c.dial.slice(1).startsWith(digits)),
  );
  // Primero los que empiezan con lo escrito (o el código exacto); el orden base se conserva.
  const rank = (c) => (c.code.toLowerCase() === q || c.search.startsWith(q) || (byDial && c.dial.slice(1) === digits) ? 0 : 1);
  return matches.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([c]) => c);
}

const countLabel = (n) => (n === 1 ? '1 país' : `${n} países`);

/**
 * Teléfono con selector de país (bandera + código) y número nacional.
 * - Selector: botón que abre un combobox con búsqueda (patrón WAI-ARIA combobox + listbox):
 *   flechas/RePág/AvPág mueven, Enter elige, Escape cierra, escribir filtra; el foco vuelve al botón.
 * - Integración con React Hook Form: el país es un campo controlado (`countryField`) y el número usa `register`.
 * - Una sola etiqueta visible («Teléfono») para el número; el botón se nombra «Código de país: …».
 */
export default function PhoneField({
  name,
  countryField,
  label = 'Teléfono',
  countryLabel = 'Código de país',
  hint,
  error,
  countryError,
  register,
  control,
  trigger,
  idPrefix = 'campo-',
  autoComplete = 'tel-national',
  className = '',
}) {
  const uid = useId();
  const inputId = `${idPrefix}${name}`;
  const triggerId = `${idPrefix}${countryField}`;
  const hintId = `${inputId}-ayuda`;
  const errorId = `${inputId}-error`;
  const countryErrorId = `${triggerId}-error`;
  const popupId = `${uid}-paises`;
  const listId = `${uid}-lista`;
  const searchId = `${uid}-buscar`;
  const optionId = (code) => `${uid}-pais-${code}`;

  const { field } = useController({ name: countryField, control });
  const value = field.value || DEFAULT_COUNTRY;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [announce, setAnnounce] = useState('');

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const numberRef = useRef(null);

  const list = useMemo(() => (open ? getCountryList() : []), [open]);
  const filtered = useMemo(() => filterCountries(list, query), [list, query]);
  const activeItem = filtered[active];

  const { ref: numberRegisterRef, ...numberField } = register(name);

  // Al abrir: foco en la búsqueda. Al mover la opción activa: mantenerla visible dentro del scroll.
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open || !activeItem) return;
    document.getElementById(optionId(activeItem.code))?.scrollIntoView({ block: 'nearest' });
    // optionId depende solo de uid (estable).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeItem]);

  // Clic o toque fuera del componente: cerrar sin cambiar la selección.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  });

  function openList(initialQuery = '') {
    const all = getCountryList();
    const base = filterCountries(all, initialQuery);
    const idx = initialQuery ? 0 : Math.max(0, base.findIndex((c) => c.code === value));
    setQuery(initialQuery);
    setActive(idx);
    setOpen(true);
    setAnnounce(initialQuery ? countLabel(base.length) : `Lista de países abierta. ${countLabel(base.length)}. Escribí para filtrar.`);
  }

  function close(returnFocus = true) {
    setOpen(false);
    setQuery('');
    if (returnFocus) triggerRef.current?.focus();
  }

  function select(code) {
    field.onChange(code);
    setAnnounce(`${countryLabel}: ${countryName(code)}, ${callingCode(code)}.`);
    close(true);
    // Revalidar el número con las reglas del nuevo país si ya se mostraba un error.
    if (error) trigger?.(name);
  }

  function onTriggerKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openList();
    } else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openList(e.key);
    }
  }

  function onSearchChange(e) {
    const q = e.target.value;
    setQuery(q);
    setActive(0);
    const n = filterCountries(list, q).length;
    setAnnounce(n ? countLabel(n) : `Ningún país coincide con «${q}».`);
  }

  function onSearchKeyDown(e) {
    const last = filtered.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
        break;
      case 'PageDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 8, last));
        break;
      case 'PageUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 8, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeItem) select(activeItem.code);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        close(true);
        break;
      case 'Tab':
        // Cerrar sin cambiar el país y seguir el orden natural: adelante al número, atrás al selector.
        e.preventDefault();
        close(false);
        (e.shiftKey ? triggerRef.current : numberRef.current)?.focus();
        break;
      default:
    }
  }

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`min-w-0 ${className}`} ref={rootRef}>
      <label htmlFor={inputId} className={labelCls}>{label}<Required /></label>
      {/* La ayuda va como placeholder del número: así el campo queda a la misma altura que los de al lado. */}
      {hint && <p id={hintId} className="sr-only">{hint}</p>}

      <div className="relative flex gap-2">
        <button
          type="button"
          id={triggerId}
          ref={(el) => {
            triggerRef.current = el;
            field.ref(el);
          }}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          aria-label={`${countryLabel}: ${countryName(value)}, ${callingCode(value)}`}
          aria-describedby={countryError ? countryErrorId : undefined}
          onClick={() => (open ? close(true) : openList())}
          onKeyDown={onTriggerKeyDown}
          onBlur={field.onBlur}
          data-testid={`${name}-country`}
          className={`${fieldBoxCls} inline-flex shrink-0 scroll-mt-28 cursor-pointer items-center gap-2 px-3 ${open ? 'border-carbon bg-white shadow-[0_0_0_1px_#151815]' : ''}`}
        >
          <Flag code={value} eager />
          <span className="tabular-nums">{callingCode(value)}</span>
          <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-[#4a554e] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        </button>

        <input
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          maxLength={20}
          className={`${inputCls} min-w-0 flex-1 scroll-mt-28`}
          placeholder={hint || undefined}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          aria-required="true"
          {...numberField}
          ref={(el) => {
            numberRef.current = el;
            numberRegisterRef(el);
          }}
        />

        {open && (
          <div
            id={popupId}
            className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-piedra bg-white shadow-[0_10px_28px_rgba(21,24,21,.12)]"
          >
            <div className="relative border-b border-[#e3e6df] p-2">
              <label htmlFor={searchId} className="sr-only">Buscar país por nombre o código</label>
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-[#4a554e]" />
              <input
                ref={searchRef}
                id={searchId}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeItem ? optionId(activeItem.code) : undefined}
                autoComplete="off"
                spellCheck={false}
                placeholder="Buscar país o código"
                value={query}
                onChange={onSearchChange}
                onKeyDown={onSearchKeyDown}
                className={`block min-h-11 w-full rounded-[10px] border border-piedra bg-[#f4f5f3] py-2 pr-3 pl-9 text-base text-carbon placeholder:text-[#6b746e] ${focusRing}`}
              />
            </div>
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Países"
              className="max-h-[min(18rem,50vh)] overflow-y-auto overscroll-contain py-1"
            >
              {filtered.map((c, i) => {
                const selected = c.code === value;
                const isActive = i === active;
                const endOfPriority = !query && i === PRIORITY_COUNTRIES.length - 1;
                return (
                  // Teclado gestionado por el combobox (aria-activedescendant); el clic es para puntero.
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                  <li
                    key={c.code}
                    id={optionId(c.code)}
                    role="option"
                    aria-selected={selected}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => select(c.code)}
                    onPointerMove={() => !isActive && setActive(i)}
                    className={`flex min-h-11 cursor-pointer items-center gap-3 px-3 text-carbon ${isActive ? 'bg-[#f4f5f3]' : ''} ${endOfPriority ? 'mb-1 border-b border-[#e3e6df]' : ''}`}
                  >
                    <Flag code={c.code} />
                    <span className={`min-w-0 flex-1 truncate ${selected ? 'font-semibold' : ''}`}>{c.name}</span>
                    <span className="shrink-0 tabular-nums text-sm text-[#4a554e]">{c.dial}</span>
                    <Check aria-hidden="true" className={`size-4 shrink-0 text-carbon ${selected ? '' : 'invisible'}`} />
                  </li>
                );
              })}
            </ul>
            {filtered.length === 0 && (
              <p className="px-3 py-3 text-sm text-[#4a554e]">Ningún país coincide. Probá con otro nombre o con el código, por ejemplo 506.</p>
            )}
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">{announce}</p>
      {countryError && (
        <p id={countryErrorId} className={errorTextCls}>
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{countryError}</span>
        </p>
      )}
      {error && (
        <p id={errorId} className={errorTextCls}>
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
