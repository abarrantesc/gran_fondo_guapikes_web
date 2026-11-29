# Decisiones del proyecto

Registro breve de decisiones tomadas, con su motivo. Si una decisión cambia, se actualiza aquí con la fecha.

## Proyecto y stack

- **Ruta del proyecto:** el sitio vive en `GFGP/Web`. El brief (`PROMPT_MAESTRO.md`, `SKILLS_CLAUDE_CODE.md`) está en `GFGP/Gran_Fondo_Guapiles/brief`.
- **React Router 8 en Framework Mode con `ssr: false` y prerender** de las páginas públicas (`react-router.config.js`). Motivo: sitio estático sin servidor en runtime, con HTML real por página para SEO. Las rutas se listan a mano en `PUBLIC_PATHS`.
- **JavaScript/JSX**, sin TypeScript. Motivo: lo fija el brief.
- **Tailwind CSS 4 + CSS propio** (`app/styles/app.css`) para tokens. **Motion** para animación. No se usa Next.js.
- **ESLint 9 (configuración plana):** decisión del equipo por compatibilidad con `eslint-plugin-jsx-a11y` 6.x.
- **Node >= 22.12** (campo `engines` de `package.json`, decisión del equipo).

## Marca y contenido

- **Marca visible:** «Gran Fondo Guápiles by Nitro Bikes CR» (`BRAND_FULL` en `app/content/site.js`). Se muestra en encabezado, portada, pie y metadatos de la portada. Decisión del equipo.
- **Sin logo de Nitro Bikes CR** hasta recibir el archivo y el permiso. Nitro Bikes CR figura como organizador, no como patrocinador.
- **Edición anterior cerrada.** La primera edición (22/11/2026) está en `event.status = 'past'` con `nextEdition = null`. Se muestra «Próxima edición por anunciar».
- **Demo explícito:** `VITE_APP_MODE` por defecto es `demo`. En demo, la leyenda dice que no registra participantes ni cobra. Producción sin backend no simula envíos ni confirma pagos.
- **Sin datos inventados:** no hay fotos históricas, patrocinadores, testimonios, fechas, cupos ni precios de la próxima edición. `sponsors.js` está vacío a propósito. Las distancias publicadas son las anunciadas (120/90 km); las mediciones GPS se muestran aparte y están marcadas para contrastar con el racebook.
- **Precios históricos** solo como dato histórico, nunca como oferta actual.

## SEO y hosting

- **Sitemap solo con URLs indexables.** Excluidas: `/inscripcion`, confirmación, resultado de pago, y legales provisionales (`/privacidad`, `/terminos`). Motivo: el brief pide noindex mientras la demo esté cerrada y legales no aprobados.
- **Staging seguro:** sin `VITE_SITE_URL` real, el build no genera sitemap y `robots.txt` bloquea todo (`Disallow: /`). Motivo: nunca publicar URLs falsas ni canonical a dominios de ejemplo.
- **`VITE_SITE_URL` también se lee de los `.env*` locales** (mismo orden que Vite), además de `process.env`. Motivo: el sitemap y el `canonical` del HTML deben usar la misma URL. Es una decisión del script, no del brief.
- **`robots.txt` con `Disallow` de `/pago/` y `/inscripcion/confirmacion`** (pedido en el brief). Riesgo conocido: un `Disallow` impide leer el `noindex`. Se deja como está y queda pendiente de revisión en Search Console.
- **Hosting en Vercel con `cleanUrls` y caché inmutable en `/assets/*`.** Sin rewrite global a `/index.html`: devolvería 200 a URLs inexistentes.
- **404 con `__spa-fallback.html` como respaldo.** La ruta `*` no está prerenderizada, así que `404.html` es el shell de la app. Motivo: 404 real sin inventar una página prerenderizada. Limitación documentada en `README.md`.
- **Sin dependencias en el script SEO** (`scripts/generate-seo.mjs`): Node ESM puro. Motivo: se ejecuta después del build y no debe sumar paquetes.

## Proceso

- **No se instala ni se compila en paralelo.** El build final lo ejecuta el coordinador para evitar conflictos entre agentes.
- **Pendientes reales** van en `CONTENT_TODO.md`. Decisiones en este archivo.
- **`TEST_REPORT.md`** lo escribe el equipo de pruebas con resultados reales. Los documentos de diseño no declaran pruebas no ejecutadas.
