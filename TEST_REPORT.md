# TEST_REPORT

Fecha de ejecución: 2026-11-27. Chromium (Playwright 1.65.1), locale es-CR, modo demo (sin `VITE_APP_MODE`), build local servido por `scripts/static-server.mjs` (build/client, index.html por carpeta, 404.html con status 404).

## Cómo correr
```bash
export PATH="$HOME/.nvm/versions/node/v22.22.3/bin:$PATH"
npx playwright test                          # build + servidor estático + todo
npx playwright test --project=m390 --project=d1440   # solo flujos funcionales
npx playwright test tests/screenshots.spec.js --project=m390 --project=d1440   # recapturar
```
Proyectos: m360, m390, t768, d1024, d1440. Los flujos funcionales, axe, sin-JS, 404 y capturas corren en m390 y d1440; en los otros tres solo corren los 14 tests de overflow horizontal (`@layout`).

## Resultado de la última ejecución completa
**199 pasan, 4 fallan, 1 saltado** (204 tests). Duración ~1,8 min.
- m360, t768, d1024: 14/14 pasan (overflow horizontal en las 14 rutas).
- m390: 79 pasan, 2 fallan. d1440: 78 pasan, 2 fallan, 1 saltado.
- Saltado: `menú móvil` en d1440 (`test.skip` por viewport >= 1024; el menú móvil solo existe bajo 1024). No es un fallo ni se esconde un bug.

### Pasan
- home -> rutas -> ruta larga -> inscripción.
- /inscripcion: validación vacía muestra `error-summary` con foco (paso 1 y paso 2); el enlace del resumen enfoca el campo.
- "Atrás" conserva datos; elegir ruta cambia el resumen lateral (larga/corta/sin elegir distintos).
- Doble clic en "Confirmar" y doble clic en botón demo: un solo panel de pago/un solo resultado, sin peticiones POST a la red.
- Botones demo aprobado / rechazado / pendiente: muestran estado correcto y etiqueta "Estado de prueba · demostración".
- Sin datos personales en URL, localStorage, sessionStorage ni cookies tras completar la inscripción demo (la URL lleva solo `?registro=<id opaco>`).
- Contacto: error de validación muestra resumen; éxito demo muestra "Demostración: este mensaje no se envía."
- Menú móvil (390): abre, bloquea scroll (`body overflow:hidden`), Escape cierra, foco vuelve al botón.
- Skip link: primer Tab, visible, Enter mueve el foco al contenido. Foco visible (outline/box-shadow) en el 2.º Tab.
- Galería: abrir visor, foco en "Cerrar visor", flechas siguiente/anterior (con envoltura), Escape cierra, foco vuelve a la miniatura.
- Marca "Gran Fondo Guápiles by Nitro Bikes CR" visible como texto en home.
- Sin overflow horizontal en 360/390/768/1024/1440 para las 14 rutas (incluye confirmacion y pago/resultado).
- URL directa + recarga de las 14 rutas (h1 visible, mismo título tras recargar) y 404 en ruta inexistente y en `/rutas/media` (status 404, h1 "Página no encontrada", noindex).
- axe (wcag2a, 2aa, 22aa; serias/críticas) en 12 rutas + recorrido de /inscripcion (errores, revisión, pago, resultado): 0 violaciones. Nota: una primera corrida dio un falso positivo de contraste en el paso "Revisión" porque se analizó durante la animación de entrada (opacidad parcial); con espera de 700 ms pasa.
- HTML sin JS (12 rutas prerenderizadas): status 200, un solo h1, un título, una meta description, contenido real en `<main>`, enlaces con href real, favicon, canonical <= 1; títulos únicos entre rutas.

### Fallan (bugs reales, dejados fallando; cada uno falla en m390 y d1440)
1. `Contacto > foco en el resumen de errores`: tras enviar vacío, el foco queda en `#contacto-name` (primer campo inválido, por el `shouldFocusError` por defecto de react-hook-form) y no en `#contacto-resumen`. `ContactForm.jsx` `onInvalid` intenta enfocar el resumen en un `requestAnimationFrame`, pero RHF enfoca el campo después. El resumen sí aparece. Severidad baja (el foco en el campo es aceptable, pero contradice la intención y /inscripcion).
2. `404: una sola meta robots y un solo title`: tras hidratar, `/ruta-inexistente` tiene 2 `<meta name="robots">` idénticas (`noindex, nofollow`). Una viene de `404.html` (copia de `__spa-fallback.html`, que `scripts/generate-seo.mjs` modifica para añadir noindex/título) y la otra de `pageMeta` en `not-found.jsx`. Verificado aparte con un probe: también hay 2 `<title>` idénticos ("Página no encontrada | Gran Fondo Guápiles"). El test falla en la meta robots antes de llegar a la aserción del title. Severidad baja.

## Bugs y observaciones, priorizados
1. **(Media) `/inscripcion/confirmacion` y `/pago/resultado` no están prerenderizadas**: con un servidor estático responden **HTTP 404** (sirven `404.html`/shell), aunque la app hidrata y muestra la página correcta. En el test de rutas directas el h1 se ve y la recarga funciona, pero el status 404 en un flujo legítimo de retorno de pasarela puede afectar cache/monitoreo/CDN (y en Vercel se esperaría el mismo 404 + shell). Causa: `react-router.config.js` (lista `prerender`) no incluye esas dos rutas. Solución: prerenderizarlas o servir el SPA fallback con 200 solo para esas rutas.
2. **(Baja) Foco en resumen de contacto** (ver Falla 1): `app/components/contacto/ContactForm.jsx` `onInvalid`. Usar `shouldFocusError:false` en `useForm`.
3. **(Baja) Meta robots / title duplicados en 404 hidratada**: `scripts/generate-seo.mjs` + `app/routes/not-found.jsx`. El 404.html trae el noindex y React añade otro. Quitar uno.
4. **(Informativa) 404 sin contenido sin JS**: `404.html` es el shell; el texto "Página no encontrada" aparece solo tras cargar JS (ya documentado en README). Con el servidor propio el status es 404; no se probó el comportamiento real de Vercel.

## Defectos visuales (de las capturas revisadas)
Revisadas con Read: home (390, 1440), inscripcion-390, galeria-1440, rutas-larga-1440, contacto-390. No revisadas visualmente una por una: evento, rutas, guia, galeria-390, contacto-1440, inscripcion-1440, rutas-larga-390 (existen en `screenshots/`).
- **Galería 1440: hueco**: la cuadrícula deja una celda vacía a la derecha de la foto 5 (aprox. x 515-875, y 1260-1580 en la captura) y debajo de la foto vertical; el ritmo de la cuadrícula queda desequilibrado (6 fotos, `grid-flow-dense` con tiles de distinta altura). `GaleriaGrid.jsx` `tileClass`.
- **Home (390 y 1440): titular del hero con sangría rara**: "EL CARIBE" y "SE RUEDA" aparecen con la segunda línea desplazada a la derecha (alineación no coincide con el borde izquierdo). Puede ser intencional (editorial), pero parece un desalineado; revisar `Hero.jsx`.
- **Home 1440: sección "Dos distancias" aparece como bloque oscuro grande y vacío en una primera captura**: era artefacto de las animaciones de reveal (contenido con opacidad 0,001 hasta entrar en viewport); al hacer scroll normal el contenido aparece (verificado en viewport 390). Las capturas finales se hicieron con scroll lento y sí muestran el contenido. No es bug, pero un usuario que salta rápido con un ancla/End o un rastreo con captura full-page verá bloques vacíos hasta que la sección entra en pantalla.
- Sin texto cortado, sin imágenes deformadas y sin solapamientos visibles en las capturas revisadas. Contraste: axe no reportó fallos; "Por confirmar" y textos grises sobre fondos piedra lucen correctos a ojo. Foco visible: comprobado por estilo computado, no con captura.
- Eyebrow en contacto 390 ("GRAN FONDO GUÁPILES BY NITRO BIKES CR") se parte en dos líneas con "CR" huérfano; igual en el pie. Cosmético.

## Limitaciones (no probado)
- No se probó producción real (Vercel), ni `VITE_APP_MODE=production`, ni ONVO/pagos reales, ni backend.
- No se corrió Lighthouse ni medidas LCP/CLS/INP.
- Solo Chromium (no Firefox/WebKit/Safari iOS real); `hasTouch` en <768 pero sin dispositivos reales.
- No se probó zoom 200 %, reduced motion ni back/forward del navegador de forma automatizada.
- Foco en el visor de galería: no se probó el atrapado de Tab. Menú móvil: no se probó el atrapado de Tab.
- El servidor estático propio (`scripts/static-server.mjs`) no replica reglas de `vercel.json` (cleanUrls, caché).
- `vite preview` no se usó (se prefirió el servidor propio para tener 404 real); no se verificó su comportamiento con subrutas.

---

## Actualización tras correcciones (corrida completa: `npx playwright test`)

Resultado real: **203 pasan, 0 fallan, 1 saltado** (204 tests, ~1,9 min). El saltado es el menú móvil en 1440 px, que no existe sobre 1024 px.

Correcciones aplicadas tras la primera corrida (199/4/1):
1. `/inscripcion/confirmacion` y `/pago/resultado` ahora se prerenderizan (antes daban 404 en carga directa).
2. Contacto: `shouldFocusError: false` para que el foco quede en el resumen de errores.
3. `/404` se prerenderiza y `404.html` se genera desde esa página: ya no hay `<title>` ni `robots` duplicados.

Pendiente conocido (no es un fallo de prueba): la cuadrícula de la galería deja una celda vacía a 1440 px con 6 fotos (`tileClass` en `GaleriaGrid.jsx`); es cosmético.
