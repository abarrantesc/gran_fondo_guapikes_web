import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, LoaderCircle, Pencil } from 'lucide-react';
import { rutas } from '../../content/rutas.js';
import { categoriaPorFecha, equipos } from '../../content/categorias.js';
import { RESIDENCIA_LABEL, generos, lateralidades, residencias, tiposSangre } from '../../content/participante.js';
import { tallas, tiendasRetiro } from '../../content/paquete.js';
import { SITE_NAME } from '../../content/site.js';
import { formatKm } from '../../lib/format.js';
import {
  EMPTY_REGISTRATION,
  ID_TYPES,
  ROUTE_IDS,
  STEP_FIELDS,
  STEP_SCHEMAS,
  toRegistrationPayload,
} from '../../lib/schemas/registration.js';
import { newIdempotencyKey, registrationService } from '../../lib/services/registrationService.js';
import { Button } from '../ui.jsx';
import { CheckboxField, ComboField, ReadOnlyField, Required, SelectField, TextAreaField, TextField } from './Field.jsx';
import Card from '../forms/Card.jsx';
import PhoneField from '../forms/PhoneField.jsx';
import { callingCode } from '../../lib/schemas/phone.js';
import ErrorSummary from './ErrorSummary.jsx';
import StepIndicator, { STEPS } from './StepIndicator.jsx';
import RouteSummary from './RouteSummary.jsx';
import PaymentPanel from './PaymentPanel.jsx';
import { ErrorNotice } from './Notices.jsx';

/**
 * Estados de la interfaz de inscripción. En este componente: idle, validating, submitting,
 * pending_payment y failed (error del servicio). paid/cancelled/expired se muestran en /pago/resultado
 * a partir del estado que devuelve el servicio (nunca del redirect).
 */
export const UI_STATES = ['idle', 'validating', 'submitting', 'pending_payment', 'paid', 'failed', 'cancelled', 'expired'];

const LABELS = {
  routeId: 'Ruta',
  birthDate: 'Fecha de nacimiento',
  categoryId: 'Categoría',
  team: 'Equipo',
  coupon: 'Cupón de descuento',
  firstName: 'Nombre',
  lastName1: 'Primer apellido',
  lastName2: 'Segundo apellido',
  gender: 'Género',
  bloodType: 'Tipo de sangre',
  laterality: 'Lateralidad',
  localResident: RESIDENCIA_LABEL,
  idType: 'Tipo de identificación',
  idNumber: 'Número de identificación',
  email: 'Correo electrónico',
  phoneCountry: 'Código de país de tu teléfono',
  phone: 'Teléfono',
  tshirtSize: 'Talla de camiseta',
  jerseySize: 'Talla de jersey',
  pickupStore: 'Tienda de retiro',
  medicalNotes: 'Consideraciones médicas',
  pickupIdType: 'Nacionalidad del contacto de retiro',
  pickupIdNumber: 'Identificación del contacto de retiro',
  pickupName: 'Nombre del contacto de retiro',
  pickupLastName: 'Apellido del contacto de retiro',
  pickupCountry: 'Código de país del contacto de retiro',
  pickupPhone: 'Teléfono del contacto de retiro',
  emergencyIdType: 'Nacionalidad del contacto de emergencia',
  emergencyIdNumber: 'Identificación del contacto de emergencia',
  emergencyName: 'Nombre del contacto de emergencia',
  emergencyLastName: 'Apellido del contacto de emergencia',
  emergencyCountry: 'Código de país del teléfono de emergencia',
  emergencyPhone: 'Teléfono del contacto de emergencia',
  acceptTerms: 'Términos y condiciones',
  acceptPrivacy: 'Política de privacidad',
};

const labelIdCls = 'mb-1 block text-xs font-semibold text-carbon';
const ID_TYPES_CORTO = [
  { value: 'cedula', label: 'Cédula' },
  { value: 'dimex', label: 'DIMEX' },
  { value: 'pasaporte', label: 'Pasaporte' },
];

const CUPON_AVISO = 'El cupón se valida al iniciar el pago.';

export default function RegistrationWizard() {
  const [params] = useSearchParams();
  const initialRoute = ROUTE_IDS.includes(params.get('ruta')) ? params.get('ruta') : '';

  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [errorItems, setErrorItems] = useState([]);
  const [registration, setRegistration] = useState(null); // { id, status, expiresAt, snapshot }
  const [serviceError, setServiceError] = useState(null);
  const [live, setLive] = useState('');
  const [focusReq, setFocusReq] = useState({ target: null, n: 0 });

  const stepRef = useRef(0);
  const lock = useRef(false);
  const idem = useRef({ snapshot: null, key: null });
  const leaving = useRef(false);
  const summaryRef = useRef(null);
  const headingRef = useRef(null);

  // Cada paso valida solo su esquema; los valores de otros pasos se conservan en memoria.
  const resolver = useCallback((values, ctx, opts) => zodResolver(STEP_SCHEMAS[stepRef.current])(values, ctx, opts), []);
  const form = useForm({
    defaultValues: { ...EMPTY_REGISTRATION, routeId: initialRoute },
    resolver,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: false,
  });
  const { register, control, formState, getValues, getFieldState, setValue, setError, trigger } = form;
  const phoneCountry = useWatch({ control, name: 'phoneCountry' });
  const emergencyCountry = useWatch({ control, name: 'emergencyCountry' });
  const phoneHint = (c) => (c === 'CR' ? 'Sin el código de país. Ej.: 8000-0000' : 'Sin el código de país.');
  const errors = formState.errors;
  const isDirty = formState.isDirty;
  const routeId = useWatch({ control, name: 'routeId' });
  const idType = useWatch({ control, name: 'idType' });
  const birthDate = useWatch({ control, name: 'birthDate' });
  const emergencyIdType = useWatch({ control, name: 'emergencyIdType' });
  const pickupIdType = useWatch({ control, name: 'pickupIdType' });
  const pickupCountry = useWatch({ control, name: 'pickupCountry' });
  const ruta = rutas.find((r) => r.id === routeId);

  useEffect(() => {
    if (focusReq.target === 'summary') summaryRef.current?.focus();
    if (focusReq.target === 'heading') headingRef.current?.focus();
  }, [focusReq]);

  // Aviso antes de abandonar la página con datos sin enviar (los datos solo viven en memoria).
  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (e) => {
      if (leaving.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  function goTo(n) {
    stepRef.current = n;
    setStep(n);
    setErrorItems([]);
    setServiceError(null);
    setLive(`Paso ${n + 1} de ${STEPS.length}: ${STEPS[n].label}`);
    setFocusReq((f) => ({ target: 'heading', n: f.n + 1 }));
  }

  function showErrors(fields) {
    const items = fields
      .map((name) => ({ name, label: LABELS[name] ?? name, message: getFieldState(name).error?.message }))
      .filter((it) => it.message);
    setErrorItems(items);
    setLive(`Hay ${items.length} ${items.length === 1 ? 'campo' : 'campos'} por revisar.`);
    setFocusReq((f) => ({ target: 'summary', n: f.n + 1 }));
  }

  async function submitRegistration() {
    const payload = toRegistrationPayload(getValues());
    const snapshot = JSON.stringify(payload);
    if (registration?.snapshot === snapshot && registration.status === 'pending_payment') {
      setPhase('pending_payment');
      goTo(4);
      return;
    }
    // Misma clave para los mismos datos: reintentos seguros sin duplicar el registro.
    if (idem.current.snapshot !== snapshot) idem.current = { snapshot, key: newIdempotencyKey() };
    lock.current = true;
    setPhase('submitting');
    setServiceError(null);
    setLive('Enviando inscripción…');
    try {
      const res = await registrationService.create(payload, { idempotencyKey: idem.current.key });
      setRegistration({ ...res, snapshot });
      setPhase('pending_payment');
      goTo(4);
    } catch (err) {
      setPhase('failed');
      if (err?.fieldErrors && typeof err.fieldErrors === 'object') {
        const names = Object.keys(err.fieldErrors).filter((n) => n in LABELS);
        const target = STEP_FIELDS.findIndex((fs) => fs.some((n) => names.includes(n)));
        if (target >= 0) {
          goTo(target);
          names.forEach((n) => setError(n, { type: 'server', message: String(err.fieldErrors[n]) }));
          showErrors(STEP_FIELDS[target]);
          return;
        }
      }
      setServiceError(err?.message || 'No se pudo enviar la inscripción. Intentá de nuevo.');
      setLive('No se pudo enviar la inscripción.');
    } finally {
      lock.current = false;
    }
  }

  async function onNext(e) {
    e.preventDefault();
    if (lock.current || step > 3) return;
    setPhase('validating');
    const ok = await trigger(STEP_FIELDS[step]);
    if (!ok) {
      setPhase('idle');
      showErrors(STEP_FIELDS[step]);
      return;
    }
    if (step < 3) {
      setPhase('idle');
      goTo(step + 1);
    } else {
      await submitRegistration();
    }
  }

  function onBack() {
    if (lock.current || step === 0) return;
    setPhase(step === 4 ? 'pending_payment' : 'idle');
    goTo(step - 1);
  }

  // Las categorías disponibles salen de la fecha de nacimiento. Sin fecha válida, el campo queda vacío.
  const categoriasDisponibles = useMemo(() => {
    const cat = categoriaPorFecha(birthDate);
    return cat ? [cat] : [];
  }, [birthDate]);

  // Si cambia la fecha y la categoría elegida ya no corresponde, se limpia.
  useEffect(() => {
    const actual = getValues('categoryId');
    if (actual && !categoriasDisponibles.some((c) => c.value === actual)) {
      setValue('categoryId', '', { shouldValidate: false });
    }
  }, [birthDate, categoriasDisponibles, getValues, setValue]);

  const submitting = phase === 'submitting';
  const err = (n) => errors[n]?.message;

  return (
    <div data-testid="registration-wizard" data-state={phase} className="grid gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <aside className="min-w-0 lg:sticky lg:top-24">
        <StepIndicator current={step} />
      </aside>
      <p className="sr-only" role="status" aria-live="polite" data-testid="live-status">{live}</p>

      <div className="min-w-0">
        <RouteSummary ruta={ruta} className="mb-6" />
        <form noValidate method="post" onSubmit={onNext} aria-busy={submitting || undefined}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <h2 ref={headingRef} tabIndex={-1} className="mb-5 scroll-mt-28 !text-base !font-bold !tracking-wide focus-visible:outline-none" data-testid="step-heading">
              {['Información de inscripción', 'Datos del corredor', 'Paquete y retiro', 'Revisión', 'Pago'][step]}
            </h2>
            <p className="mb-6 rounded-xl border border-[#e3e6df] bg-[#f6f8f6] px-4 py-3 text-sm text-[#4a554e]">
              Los campos marcados con <span aria-hidden="true" className="font-bold text-[#b3261e]">*</span>
              <span className="sr-only">asterisco</span> son obligatorios.
            </p>

            <ErrorSummary ref={summaryRef} items={errorItems} />
            {serviceError && (
              <div className="mb-8">
                <ErrorNotice title="No se pudo enviar la inscripción" testId="service-error">
                  <p>{serviceError}</p>
                  <p className="mt-1 text-sm">Tus datos siguen en esta página: podés intentar de nuevo sin volver a escribirlos.</p>
                </ErrorNotice>
              </div>
            )}

            {step === 0 && (
              <Card>
                <fieldset className="grid gap-4 sm:grid-cols-2">
                  <legend className="sr-only">Información de inscripción</legend>

                  <ReadOnlyField label="Evento" value={SITE_NAME} />

                  <div className="min-w-0">
                    <TextField
                      name="birthDate"
                      type="date"
                      label="Fecha de nacimiento"
                      error={err('birthDate')}
                      register={register}
                      autoComplete="bday"
                    />
                    <p className="mt-2 text-xs text-[#4a554e]">
                      <span className="font-semibold text-carbon">Asignar categorías:</span> se cargan según tu fecha de nacimiento.
                    </p>
                  </div>

                  <SelectField
                    name="routeId"
                    label="Distancia"
                    placeholder="Seleccione una distancia"
                    error={err('routeId')}
                    register={register}
                    options={rutas.map((r) => ({ value: r.id, label: `${r.name} · ${formatKm(r.announcedKm)}` }))}
                  />

                  <SelectField
                    name="categoryId"
                    label="Categoría"
                    placeholder={categoriasDisponibles.length ? 'Seleccione una categoría' : 'Ingresá tu fecha de nacimiento'}
                    error={err('categoryId')}
                    register={register}
                    options={categoriasDisponibles}
                  />

                  <div className="sm:col-span-2">
                    <div className="flex flex-wrap items-end gap-3">
                      <TextField
                        className="min-w-[14rem] flex-1"
                        name="coupon"
                        label="Cupón de descuento"
                        required={false}
                        hint="Ingresá el código del cupón"
                        error={err('coupon')}
                        register={register}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                      />
                      <Button type="button" variant="primary" onClick={() => setLive(CUPON_AVISO)} className="!min-h-11 shrink-0">
                        Aplicar
                      </Button>
                    </div>
                    <p className="mt-2 text-xs text-[#4a554e]">{CUPON_AVISO}</p>
                  </div>

                  <ReadOnlyField
                    label="Precio de inscripción"
                    value="Por confirmar"
                    hint="El monto lo calcula el servidor al iniciar el pago."
                  />

                  <ComboField
                    name="team"
                    label="Equipo"
                    placeholder="Buscar equipo"
                    options={equipos}
                    hint="Si no tenés equipo, escribí Independiente."
                    error={err('team')}
                    register={register}
                  />
                </fieldset>
              </Card>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <Card>
                  <fieldset className="grid gap-4 sm:grid-cols-2">
                    <legend className="sr-only">Corredor principal</legend>

                    <div className="min-w-0 sm:col-span-2">
                      <span className={labelIdCls}>Nacionalidad e identificación<Required /></span>
                      <div className="flex gap-2">
                        <SelectField
                          name="idType"
                          label="Nacionalidad"
                          srLabel
                          required={false}
                          error={err('idType')}
                          register={register}
                          options={ID_TYPES_CORTO}
                          className="w-40 shrink-0"
                        />
                        <TextField
                          name="idNumber"
                          label="Número de identificación"
                          srLabel
                          required={false}
                          hint={ID_TYPES.find((t) => t.value === idType)?.hint}
                          error={err('idNumber')}
                          register={register}
                          className="flex-1"
                          autoComplete="off"
                          spellCheck={false}
                          autoCapitalize="characters"
                          inputMode={idType === 'pasaporte' ? 'text' : 'numeric'}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
                      <TextField name="firstName" label="Nombre" error={err('firstName')} register={register} autoComplete="given-name" />
                      <TextField name="lastName1" label="Primer apellido" error={err('lastName1')} register={register} autoComplete="family-name" />
                      <TextField name="lastName2" label="Segundo apellido" error={err('lastName2')} register={register} autoComplete="off" />
                    </div>

                    <PhoneField
                      name="phone"
                      countryField="phoneCountry"
                      label="Teléfono"
                      hint={phoneHint(phoneCountry)}
                      error={err('phone')}
                      countryError={err('phoneCountry')}
                      register={register}
                      control={control}
                      trigger={trigger}
                      autoComplete="tel-national"
                    />
                    <TextField name="email" label="Correo electrónico" type="email" error={err('email')} register={register} autoComplete="email" spellCheck={false} autoCapitalize="none" inputMode="email" />

                    <p className="rounded-xl border border-[#e3e6df] bg-[#f6f8f6] px-4 py-3 text-sm sm:col-span-2">
                      <span className="font-semibold">Fecha de nacimiento:</span> {birthDate || 'sin indicar'}
                    </p>

                    <SelectField name="gender" label="Género" placeholder="Seleccione" error={err('gender')} register={register} options={generos} />
                    <SelectField name="bloodType" label="Tipo de sangre" placeholder="Seleccione" error={err('bloodType')} register={register} options={tiposSangre} />
                    <SelectField name="laterality" label="Lateralidad" placeholder="Seleccione" error={err('laterality')} register={register} options={lateralidades} />
                    <SelectField name="localResident" label={RESIDENCIA_LABEL} placeholder="Seleccione" error={err('localResident')} register={register} options={residencias} />
                  </fieldset>
                </Card>

                <Card>
                  <fieldset>
                    <legend className="mb-1 text-base font-bold text-carbon">Contacto de emergencia</legend>
                    <p className="mb-3 text-xs text-[#4a554e]">Una persona que no participe en el evento y a quien podamos llamar si algo pasa.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <SelectField
                        name="emergencyIdType"
                        label="Nacionalidad"
                        error={err('emergencyIdType')}
                        register={register}
                        options={ID_TYPES_CORTO}
                      />
                      <TextField
                        name="emergencyIdNumber"
                        label={ID_TYPES_CORTO.find((t) => t.value === emergencyIdType)?.label || 'Identificación'}
                        hint={ID_TYPES.find((t) => t.value === emergencyIdType)?.hint}
                        error={err('emergencyIdNumber')}
                        register={register}
                        autoComplete="off"
                        spellCheck={false}
                        autoCapitalize="characters"
                        inputMode={emergencyIdType === 'pasaporte' ? 'text' : 'numeric'}
                      />
                      <TextField name="emergencyName" label="Nombre" error={err('emergencyName')} register={register} autoComplete="off" />
                      <TextField name="emergencyLastName" label="Apellido" error={err('emergencyLastName')} register={register} autoComplete="off" />
                      <PhoneField
                        name="emergencyPhone"
                        countryField="emergencyCountry"
                        label="Teléfono"
                        countryLabel="Código de país del contacto"
                        hint={emergencyCountry === 'CR' ? undefined : phoneHint(emergencyCountry)}
                        error={err('emergencyPhone')}
                        countryError={err('emergencyCountry')}
                        register={register}
                        control={control}
                        trigger={trigger}
                        autoComplete="off"
                        className="sm:col-span-2"
                      />
                    </div>
                  </fieldset>
                </Card>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <Card>
                  <fieldset className="grid gap-4 sm:grid-cols-2">
                    <legend className="sr-only">Paquete y retiro</legend>
                    <SelectField name="tshirtSize" label="Camiseta" placeholder="Seleccione" error={err('tshirtSize')} register={register} options={tallas} />
                    <SelectField name="jerseySize" label="Jersey" placeholder="Seleccione" error={err('jerseySize')} register={register} options={tallas} />
                    <SelectField
                      name="pickupStore"
                      label="Lugar de retiro"
                      placeholder="Seleccione un lugar"
                      error={err('pickupStore')}
                      register={register}
                      options={tiendasRetiro}
                      className="sm:col-span-2"
                    />
                    <TextAreaField
                      name="medicalNotes"
                      label="Consideraciones médicas"
                      required={false}
                      hint="Alergias, medicamentos o condiciones que la organización deba conocer."
                      error={err('medicalNotes')}
                      register={register}
                      className="sm:col-span-2"
                    />
                  </fieldset>
                </Card>

                <Card>
                  <fieldset>
                    <legend className="mb-1 text-base font-bold text-carbon">Contacto autorizado para retirar el paquete</legend>
                    <p className="mb-3 text-xs text-[#4a554e]">Tiene que ser una persona distinta al corredor.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <SelectField name="pickupIdType" label="Nacionalidad" error={err('pickupIdType')} register={register} options={ID_TYPES_CORTO} />
                      <TextField
                        name="pickupIdNumber"
                        label={ID_TYPES_CORTO.find((t) => t.value === pickupIdType)?.label || 'Identificación'}
                        hint={ID_TYPES.find((t) => t.value === pickupIdType)?.hint}
                        error={err('pickupIdNumber')}
                        register={register}
                        autoComplete="off"
                        spellCheck={false}
                        autoCapitalize="characters"
                        inputMode={pickupIdType === 'pasaporte' ? 'text' : 'numeric'}
                      />
                      <TextField name="pickupName" label="Nombre" error={err('pickupName')} register={register} autoComplete="off" />
                      <TextField name="pickupLastName" label="Apellido" error={err('pickupLastName')} register={register} autoComplete="off" />
                      <PhoneField
                        name="pickupPhone"
                        countryField="pickupCountry"
                        label="Teléfono"
                        countryLabel="Código de país del contacto de retiro"
                        hint={pickupCountry === 'CR' ? undefined : phoneHint(pickupCountry)}
                        error={err('pickupPhone')}
                        countryError={err('pickupCountry')}
                        register={register}
                        control={control}
                        trigger={trigger}
                        autoComplete="off"
                        className="sm:col-span-2"
                      />
                    </div>
                  </fieldset>
                </Card>
              </div>
            )}

            {step === 3 && <ReviewStep values={getValues()} ruta={ruta} onEdit={goTo} register={register} err={err} />}

            {step === 4 && registration && (
              <Card className="space-y-6">
                <PaymentPanel registrationId={registration.id} onBeforeRedirect={() => { leaving.current = true; }} />
              </Card>
            )}
          </motion.div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <Button type="button" variant="outline" onClick={onBack} disabled={submitting} data-testid="step-back">
                <ArrowLeft aria-hidden="true" className="size-5" /> Atrás
              </Button>
            ) : (
              <span aria-hidden="true" />
            )}
            {step < 4 && (
              <Button type="submit" disabled={submitting} aria-busy={submitting || undefined} data-testid="step-next">
                {submitting && <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />}
                {submitting
                  ? 'Enviando…'
                  : step === 3
                    ? 'Confirmar y continuar al pago'
                    : 'Continuar'}
                {!submitting && <ArrowRight aria-hidden="true" className="size-5" />}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm font-medium text-[#4a554e]">{label}</dt>
      <dd className="min-w-0 break-words text-carbon">{children}</dd>
    </div>
  );
}

function EditButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-carbon underline underline-offset-4 hover:bg-[#f4f5f3]"
    >
      <Pencil aria-hidden="true" className="size-4" /> {children}
    </button>
  );
}

function ReviewStep({ values: v, ruta, onEdit, register, err }) {
  const idLabel = ID_TYPES.find((t) => t.value === v.idType)?.label;
  return (
    <div className="space-y-4">
      <Card as="section" aria-labelledby="rev-ruta">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="rev-ruta">Ruta</h3>
          <EditButton onClick={() => onEdit(0)}>Cambiar ruta</EditButton>
        </div>
        <dl className="mt-2 divide-y divide-[#e3e6df] border-t border-[#e3e6df]">
          <Row label="Ruta elegida">{ruta?.name}</Row>
          <Row label="Precio">Por confirmar. El monto lo calcula el servidor al iniciar el pago.</Row>
        </dl>
      </Card>

      <Card as="section" aria-labelledby="rev-datos">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="rev-datos">Tus datos</h3>
          <EditButton onClick={() => onEdit(1)}>Editar datos</EditButton>
        </div>
        <dl className="mt-2 divide-y divide-[#e3e6df] border-t border-[#e3e6df]" data-testid="review-data">
          <Row label="Nombre completo">{[v.firstName, v.lastName1, v.lastName2].filter(Boolean).join(' ')}</Row>
          <Row label="Identificación">{idLabel}: {v.idNumber}</Row>
          <Row label="Correo">{v.email}</Row>
          <Row label="Teléfono">{callingCode(v.phoneCountry)} {v.phone}</Row>
          <Row label="Contacto de emergencia">{[v.emergencyName, v.emergencyLastName].filter(Boolean).join(' ')}, {callingCode(v.emergencyCountry)} {v.emergencyPhone}</Row>
        </dl>
      </Card>

      <Card><fieldset className="space-y-4">
        <legend className="mb-2 text-lg font-bold text-carbon">Aceptaciones</legend>
        <CheckboxField
          name="acceptTerms"
          register={register}
          error={err('acceptTerms')}
          label={
            <>
              Acepto los{' '}
              <Link to="/terminos" target="_blank" rel="noopener" className="font-semibold underline underline-offset-4">
                términos y condiciones
              </Link>{' '}
              <span className="text-sm text-[#4a554e]">(se abre en otra pestaña)</span>.
            </>
          }
        />
        <CheckboxField
          name="acceptPrivacy"
          register={register}
          error={err('acceptPrivacy')}
          label={
            <>
              Acepto la{' '}
              <Link to="/privacidad" target="_blank" rel="noopener" className="font-semibold underline underline-offset-4">
                política de privacidad
              </Link>{' '}
              <span className="text-sm text-[#4a554e]">(se abre en otra pestaña)</span>.
            </>
          }
        />
        <CheckboxField
          name="marketing"
          register={register}
          required={false}
          label={<>Quiero recibir noticias de próximas ediciones por correo <span className="text-sm text-[#4a554e]">(opcional)</span>.</>}
        />
      </fieldset></Card>
    </div>
  );
}
