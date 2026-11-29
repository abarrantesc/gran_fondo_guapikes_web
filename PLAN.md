# Plan de implementación

Orden del brief (sección 11): datos → sistema visual → home y shell → páginas → formularios → SEO → pruebas → pulido.

Estado según revisión de archivos del 2026-11-27. «Parcial» significa que existe base pero falta contenido o verificación.

| # | Etapa | Estado | Qué hay | Qué falta |
| --- | --- | --- | --- | --- |
| 1 | Datos | Parcial | `app/content/event.js`, `rutas.js`, `faq.js`, `site.js`; `sponsors.js` vacío a propósito | Próxima edición, contacto verificado, GPX, mapas, racebook contrastado. Ver `CONTENT_TODO.md` |
| 2 | Sistema visual | Parcial | Tokens en `app/styles/app.css`, fuentes Barlow Condensed e Inter, `ui.jsx` (botones, contenedor, secciones), `DESIGN_SYSTEM.md` | Estados de formulario y componentes restantes (tarjetas, acordeón, galería) |
| 3 | Home y shell | Parcial | `root.jsx` (idioma es-CR, skip link, foco al cambiar de ruta, Motion), `Header.jsx` (menú móvil con Escape y foco), `Footer.jsx` | `routes/home.jsx` es un placeholder; hero real pendiente de foto |
| 4 | Páginas públicas | Pendiente | Rutas registradas en `app/routes.js`; cada página es un placeholder de 12 líneas | Evento, rutas (comparativa, larga, corta), guía, galería, preguntas frecuentes, contacto, legales |
| 5 | Formularios y adaptadores demo | Pendiente | Rutas `inscripcion`, `confirmacion`, `pago/resultado` existen como placeholder; `react-hook-form` y `zod` instalados | Pasos de inscripción, validación, persistencia sin datos personales en URL o storage, modo demo y estados |
| 6 | SEO y prerender | Parcial | `app/lib/seo.js` (`pageMeta` con canonical, OG y noindex), `react-router.config.js` con prerender, `scripts/generate-seo.mjs`, `vercel.json`, `README.md` | Verificar HTML prerenderizado por página (metadatos únicos y JSON-LD), 404 real en hosting, robots y sitemap con la URL real |
| 7 | Pruebas | Pendiente | `npm test` apunta a Playwright, sin pruebas en el repo. `TEST_REPORT.md` lo escribe el equipo de pruebas | Flujos críticos, responsive en 360/390/768/1024/1440, teclado, reduced motion, axe, HTML sin JS |
| 8 | Pulido | Pendiente | — | Rendimiento medido (LCP, CLS, INP), Lighthouse, contraste final, revisión visual móvil y desktop |

## Criterios de salida

- `npm run lint` y `npm run build` sin errores.
- Todas las rutas públicas responden directamente y tras recargar.
- Cada página tiene `<title>`, `description`, canonical y OG únicos en el HTML prerenderizado.
- Ninguna URL de demo, pago o confirmación aparece en el sitemap ni indexa.
- Sin overflow horizontal en 360 px.
- Pruebas ejecutadas y reportadas con resultados reales, incluidas las limitaciones.

## Bloqueos externos

- Dominio real y `VITE_SITE_URL` en Vercel.
- Confirmación del organizador sobre próxima edición, precios y contacto.
- Backend para inscripción, contacto y pagos ONVO (documentación oficial y sandbox).
