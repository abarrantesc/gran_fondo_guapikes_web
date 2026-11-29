import { useEffect, useRef } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import './styles/app.css';

export function Layout({ children }) {
  return (
    <html lang="es-CR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#151815" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const first = useRef(true);

  // En cambios de ruta, el foco pasa al contenido principal (no en la carga inicial).
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-lima focus:px-4 focus:py-3 focus:text-carbon">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" ref={main} tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </MotionConfig>
  );
}

export function ErrorBoundary({ error }) {
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="mx-auto max-w-[1280px] px-5 py-20">
      <h1>{is404 ? 'Página no encontrada' : 'Algo salió mal'}</h1>
      <p className="mt-4"><a className="underline" href="/">Volver al inicio</a></p>
    </main>
  );
}
