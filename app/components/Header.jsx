import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { BRAND_FULL, NAV, ORGANIZER } from '../content/site.js';
import { ButtonLink, Container } from './ui.jsx';

// Enlace del navbar: raya lima que crece de izquierda a derecha en hover/foco; en la ruta activa queda fija.
const linkCls = ({ isActive }) =>
  [
    'relative rounded px-1 py-2 text-lg font-medium tracking-wide hover:text-lima',
    'after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:origin-left after:bg-lima',
    'after:transition-transform after:duration-300 after:ease-out motion-reduce:after:transition-none',
    isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100 focus-visible:after:scale-x-100',
  ].join(' ');

export default function Header() {
  const { pathname } = useLocation();
  // El menú se cierra solo al cambiar de ruta: el estado guarda la ruta en la que se abrió.
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const setOpen = (v) => setOpenAt((cur) => ((typeof v === 'function' ? v(cur === pathname) : v) ? pathname : null));
  const btnRef = useRef(null);
  const panelRef = useRef(null);

  // Scroll del fondo bloqueado, Escape cierra, foco gestionado (entra al panel, vuelve al botón).
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = panelRef.current?.querySelector('a');
    first?.focus();
    const btn = btnRef.current;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenAt(null);
      if (e.key === 'Tab' && panelRef.current) {
        const items = [btn, ...panelRef.current.querySelectorAll('a')];
        const idx = items.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); items.at(-1).focus(); }
        else if (!e.shiftKey && idx === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      btn?.focus();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-carbon text-white">
      <Container className="flex h-[4.25rem] items-center justify-between">
        <Link to="/" aria-label={`${BRAND_FULL}, inicio`} className="flex items-center gap-2 sm:gap-3">
          <img src="/brand/svg/logo-horizontal-oscuro.svg" alt="" width="1310" height="514" className="h-10 w-auto sm:h-11" />
          <span aria-hidden="true" className="text-[0.7rem] font-semibold uppercase tracking-wider text-white/70">by</span>
          <span className="rounded-md bg-white px-1.5 py-1"><img src="/brand/nitro/logo-nitro-bikes-cr.png" alt="" width="1365" height="705" className="h-6 w-auto sm:h-7" /></span>
          <span className="sr-only">by {ORGANIZER}</span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-9 xl:gap-11 lg:flex">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} className={linkCls}>{n.label}</NavLink>)}
          <ButtonLink to="/inscripcion" variant="lima" className="!min-h-10 !py-2">Inscripción</ButtonLink>
        </nav>
        <button
          ref={btnRef}
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </Container>
      {open && (
        <div id="menu-movil" ref={panelRef} className="fixed inset-x-0 top-[4.25rem] bottom-0 overflow-y-auto bg-carbon lg:hidden">
          <nav aria-label="Principal móvil" className="flex flex-col gap-1 px-5 py-6 sm:px-8">
            {[{ to: '/', label: 'Inicio' }, ...NAV].map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `rounded-lg px-3 py-4 text-2xl font-extrabold ${isActive ? 'bg-white/10 text-lima' : ''}`}>{n.label}</NavLink>
            ))}
            <ButtonLink to="/inscripcion" variant="lima" className="mt-4">Inscripción</ButtonLink>
          </nav>
        </div>
      )}
    </header>
  );
}
