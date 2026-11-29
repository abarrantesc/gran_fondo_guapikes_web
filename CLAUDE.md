# Gran Fondo Guápiles

Leé brief/PROMPT_MAESTRO.md antes de implementar y brief/SKILLS_CLAUDE_CODE.md para las skills. Este archivo fija decisiones del proyecto; no es una skill instalable.

- Sitio deportivo editorial, moderno, local y legible. Idioma es-CR.
- React + Vite + React Router Framework Mode con prerender; JavaScript/JSX; Tailwind CSS + CSS propio; Motion para React. No Next.js.
- Tipografía (actualizada 2026-11-27 por pedido del usuario: el sitio se veía "muy IA"): Inter 400/500/600/700/800 para títulos (peso 800, caja de oración, tamaños moderados) y textos; Barlow Condensed 700/800 SOLO para cifras grandes (distancias).
- Diseño: claro por defecto (fondos blancos), fotos con degradado y texto encima, lima como acento, pocos oscuros. Lema: "Pedaleá Guápiles". Marca visible: "Gran Fondo Guápiles by Nitro Bikes CR" (el "by" pegado al logo).
- Paleta ampliada (2026-11-27, el lima/beige se veía "muy IA"): selva #163528 (header/footer oscuros), hoja #1B7F4B (CTA, texto blanco), hoja-viva #2FA866, menta #E3F2E9, turquesa #0E7C86, agua #DDF1F2, sol #F29A2E (solo relleno). Lima solo como acento mínimo y sobre oscuro. Tokens en app/styles/app.css. Header y footer oscuros (selva). Más secciones con verde/menta/agua, menos beige/blanco.
- Animación (actualizada por pedido: antes era demasiado rápida): reveal ~800-900 ms, desplazamiento ~40 px, easing suave, stagger hasta ~450 ms; hero/parallax/contadores permitidos; sigue respetando reduced motion y visible sin JS.
- Footer: "© 2026 Gran Fondo Guápiles by Nitro Bikes CR. Todos los derechos reservados." y "Creado por Andrés Barrantes Chaves". Sin "Foto: Nitro Bikes CR" visible en las páginas.
- Patrocinadores: solo reales; los de `placeholder:true` en sponsors.js son ficticios, solo modo demo.
- Paleta: #D7E321 #151815 #F5F4EB #234638 #D9DDD5. Usá logos/ como fuente, copialos a public/brand. No redibujar ni deformar.
- Usá las skills instaladas frontend-design, vercel-react-best-practices y web-design-guidelines solo donde sean aplicables. No cambiar tipografías o stack por una preferencia de la skill.
- Inscripción y contacto son páginas propias. No hacer todo como anclas ni modales.
- Edición anterior cerrada; próxima fecha/precios no confirmados. No inventar patrocinadores, testimonios, fechas, rutas o fotos históricas.
- Modo demo siempre explícito; producción nunca confirma pagos por redirect ni simula envíos sin backend. ONVO necesita backend y documentación oficial.
- No secretos en VITE_* ni datos personales en URLs, logs o localStorage.
- Mantener contenido SEO en HTML prerenderizado, rutas directas funcionales y metadatos por página. Noindex para demo/pagos/confirmación. No prometer ranking Google.
- Animación moderada, reduced motion, accesibilidad por teclado, móvil primero y buen rendimiento.
- Inspeccionar proyecto antes de modificar. Registrar pendientes reales en CONTENT_TODO.md y decisiones en DECISIONS.md.
- Antes de finalizar: lint, build, pruebas de flujos críticos, captura/revisión móvil y desktop, HTML sin JS. Informar exactamente lo probado y las limitaciones.
-REFERENCIA DE SITIOS:https://fondozonasur.com/,https://granfondoguanacaste.com/,https://volcano100cr.com/
-Obligatorio 100% reponsive compatibles con todos los dispostivos y tamaños de pantalla