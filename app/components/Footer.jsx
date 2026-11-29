import { Link } from 'react-router';
import { BRAND_FULL, FOOTER_NAV, INSTAGRAM_URL, NAV, ORGANIZER, TAGLINE } from '../content/site.js';
import { Container } from './ui.jsx';

const linkCls = 'inline-block min-h-11 py-2 text-white/85 hover:text-lima';

export default function Footer() {
  return (
    <footer className="bg-carbon text-white">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link to="/" aria-label={`${BRAND_FULL}, inicio`} className="inline-flex flex-wrap items-center gap-x-4 gap-y-3">
            <img src="/brand/svg/logo-horizontal-oscuro.svg" alt="" width="1310" height="514" className="h-14 w-auto" loading="lazy" />
            <span aria-hidden="true" className="text-xs font-bold uppercase tracking-widest text-white/70">by</span>
            <span className="rounded-lg bg-white px-2.5 py-1.5"><img src="/brand/nitro/logo-nitro-bikes-cr.png" alt="" width="1365" height="705" className="h-12 w-auto" loading="lazy" /></span>
            <span className="sr-only">by {ORGANIZER}</span>
          </Link>
          <p className="mt-6 max-w-[40ch] text-lg font-bold">{TAGLINE}</p>
          <p className="mt-1 max-w-[46ch] text-sm text-white/75">Guápiles, Costa Rica. Evento organizado por {ORGANIZER}.</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block min-h-11 py-2 font-medium text-lima underline decoration-lima/60 decoration-2 underline-offset-4 hover:decoration-lima">
            Instagram @granfondoguapiles<span className="sr-only"> (abre en una pestaña nueva)</span>
          </a>
        </div>
        <nav aria-label="Secciones">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/60">Sitio</p>
          <ul className="grid gap-0.5">
            {[{ to: '/', label: 'Inicio' }, ...NAV, { to: '/inscripcion', label: 'Inscripción' }].map((n) => (
              <li key={n.to}><Link to={n.to} className={linkCls}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Pie de página">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/60">Más</p>
          <ul className="grid gap-0.5">
            {FOOTER_NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className={linkCls}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
      </Container>
      <div className="border-t border-white/15">
        <Container className="flex flex-col gap-1 py-5 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND_FULL}. Todos los derechos reservados.</p>
          <p>Desarrollado por Andrés Barrantes Chaves</p>
        </Container>
      </div>
    </footer>
  );
}
