import { Link } from 'react-router';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';
const variants = {
  primary: 'bg-carbon text-white hover:bg-[#2b2f2b]', // CTA oscuro
  lima: 'bg-lima text-carbon hover:bg-[#c8d31c]', // CTA lima SOLO sobre fondos oscuros/foto, texto carbón
  light: 'bg-white text-carbon hover:bg-[#f4f5f3]',
  dark: 'bg-carbon text-calido hover:bg-bosque',
  outline: 'border border-carbon/30 bg-white text-carbon hover:border-carbon',
  'outline-light': 'border border-white/70 bg-transparent text-white hover:bg-white/10', // sobre foto/oscuro
};

export function ButtonLink({ to, variant = 'primary', className = '', children, ...rest }) {
  return <Link to={to} className={`${base} ${variants[variant]} ${className}`} {...rest}>{children}</Link>;
}
export function Button({ variant = 'primary', className = '', children, ...rest }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...rest}>{children}</button>;
}
/** Contenedor de ancho máximo 1280 con gutters 20/32/64. */
export function Container({ as: Tag = 'div', className = '', children, ...rest }) {
  return <Tag className={`mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-16 ${className}`} {...rest}>{children}</Tag>;
}
/** Bloque de sección con fondo: 'white' (por defecto) | 'calido' | 'lima' | 'piedra' | 'bosque' | 'carbon'. */
const tones = {
  white: 'bg-white text-carbon',
  // Tonos neutros: el verde quedó descartado. menta/agua se conservan como alias de gris claro.
  menta: 'bg-[#f4f5f3] text-carbon',
  agua: 'bg-[#f4f5f3] text-carbon',
  hoja: 'bg-carbon text-white',
  selva: 'bg-carbon text-white',
  calido: 'bg-calido text-carbon',
  lima: 'bg-lima text-carbon',
  piedra: 'bg-piedra text-carbon',
  // Oscuros: usar con muchísima moderación (solo franjas pequeñas); el sitio es claro por defecto.
  bosque: 'bg-bosque text-white',
  carbon: 'bg-carbon text-calido',
};
export function Section({ tone = 'white', className = '', children, ...rest }) {
  return <section className={`${tones[tone]} py-7 sm:py-10 ${className}`} {...rest}><Container>{children}</Container></section>;
}
export function PageHeader({ eyebrow, title, intro }) {
  return (
    <Section tone="white" className="!pb-6 sm:!pb-8">
      {eyebrow && <p className="mb-3 inline-block rounded-full bg-[#eceee9] px-3 py-1 text-xs font-bold tracking-wide text-carbon">{eyebrow}</p>}
      <h1 className="max-w-[22ch]">{title}</h1>
      {intro && <p className="mt-5 max-w-[65ch] text-lg text-[var(--muted)]">{intro}</p>}
    </Section>
  );
}
