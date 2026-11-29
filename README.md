# Gran Fondo Guápiles by Nitro Bikes CR: sitio web

Sitio público del evento. React Router 8 en Framework Mode con `ssr: false` y prerender de las páginas públicas, Vite, Tailwind CSS 4 y JavaScript/JSX.

**Estado actual:** andamiaje. La configuración, el sistema visual base, el shell (encabezado, pie, skip link, foco al cambiar de ruta) y el helper de metadatos existen. Las páginas siguen siendo placeholders ("Contenido pendiente de construir"). Ver `PLAN.md`.

## Requisitos

- Node.js **>= 22.12** (campo `engines` de `package.json`).
- npm (el repo incluye `package-lock.json`; usar `npm ci` para una instalación reproducible).

## Instalación

```bash
npm ci
cp .env.example .env   # opcional, para desarrollo local
```

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (`react-router dev`). |
| `npm run build` | `react-router build` y luego `node scripts/generate-seo.mjs` (sitemap, robots y 404 en `build/client`). |
| `npm run preview` | Sirve `build/client` con `vite preview`. |
| `npm run lint` | ESLint 9 (configuración plana en `eslint.config.js`). |
| `npm test` | Playwright (`playwright test`). **Todavía no hay pruebas en el repo.** Antes de ejecutarlas hay que instalar los navegadores (`npx playwright install`); no verificado en esta máquina. |

`build/` y `.react-router/` son salidas generadas y no se versionan.

## Variables de entorno

Archivo de referencia: `.env.example`. Todas las variables `VITE_*` son **públicas** (quedan en el JavaScript del navegador). **Nunca** poner secretos, tokens ni claves privadas en `VITE_*`.

| Variable | Valores | Uso |
| --- | --- | --- |
| `VITE_SITE_URL` | URL `https` del dominio real | Canonical, Open Graph y sitemap. El valor `https://example.invalid` es un placeholder: el build no genera sitemap con él. |
| `VITE_APP_MODE` | `demo` (por defecto) o `production` | Modo explícito de formularios y pagos. Ver siguiente sección. |

En Vercel, estas variables se definen en el proyecto (Settings > Environment Variables) para el entorno Production. Como el script SEO también lee `.env*` locales con el mismo orden de Vite, el sitemap y el HTML usan la misma URL.

## Modo demo vs. production

- **`demo`** (valor por defecto y explícito): los flujos de inscripción y contacto son demostrativos. Se muestra la leyenda «Demostración: no registra participantes ni cobra». No se envía nada a ningún servicio.
- **`production`**: los formularios solo pueden funcionar con un backend real. **Este repositorio todavía no tiene backend**, así que activar `production` hoy no habilita inscripción ni pagos. Pendiente: API de inscripción/contacto y la integración de pagos ONVO (requiere backend y documentación oficial; ver `CONTENT_TODO.md`).
- Las páginas de inscripción, confirmación y resultado de pago son `noindex`.

## SEO y archivos de salida

`scripts/generate-seo.mjs` se ejecuta después del build (sin dependencias):

- **Producción** (`VITE_SITE_URL` es una URL `https` real): genera `build/client/sitemap.xml` solo con las rutas indexables que tienen HTML prerenderizado y sin `noindex`, y `build/client/robots.txt` con `Allow: /`, `Disallow` de `/pago/`, `/inscripcion/confirmacion` y `/__spa-fallback.html`, y la línea `Sitemap`.
- **Staging** (sin variable, placeholder `example`, `localhost`, `http` o URL inválida): imprime una advertencia, **no** genera `sitemap.xml` (borra uno viejo) y escribe `robots.txt` con `Disallow: /`.
- Siempre genera `build/client/404.html` (ver limitación más abajo).

Rutas indexables actuales (`INDEXABLE_PATHS` en el script): `/`, `/evento`, `/rutas`, `/rutas/larga`, `/rutas/corta`, `/guia`, `/galeria`, `/preguntas-frecuentes`, `/contacto`. Excluidas: `/inscripcion`, `/inscripcion/confirmacion`, `/pago/resultado`, `/privacidad` y `/terminos` (las dos últimas, provisionales hasta la aprobación del organizador). Cómo activarlas está comentado en el propio script.

Notas:
- Prerender mejora el rastreo, pero no garantiza indexación ni posición en Google.
- Bloquear `/pago/` y `/inscripcion/confirmacion` en `robots.txt` impide que los rastreadores lean su `noindex`. Es lo pedido, pero hay que revisarlo en Search Console (pendiente de verificación).

## Hosting en Vercel

`vercel.json`:

- `buildCommand: npm run build` y `outputDirectory: build/client` (sitio estático).
- `cleanUrls: true`: `/evento` sirve `evento/index.html`.
- Caché `public, max-age=31536000, immutable` para `/assets/*` (archivos con hash).
- **No hay rewrite global** a `/index.html`. Un rewrite así devolvería 200 para URLs inexistentes.

Comportamiento esperado: Vercel sirve primero los archivos prerenderizados y, para rutas que no existen, responde con `404.html` del directorio de salida.

### Limitación de la 404 (importante)

La ruta `*` (`app/routes/not-found.jsx`) **no está prerenderizada**. Por eso `scripts/generate-seo.mjs` copia `build/client/__spa-fallback.html` a `404.html` (con `<title>` y `noindex` si faltan):

- El estatus HTTP de URLs inexistentes será 404 (si Vercel usa `404.html` como se espera).
- Pero el HTML inicial de esa respuesta es solo el shell de la app: el texto de la 404 aparece cuando carga el JavaScript. Para una 404 con HTML completo hay que prerenderizarla (por ejemplo, agregando una ruta a `prerender` y generando `build/client/404/index.html`; el script ya la toma si existe).

### Pendiente de verificación en el hosting (no probado en Vercel)

1. Que una URL inexistente responda **404** y no 200 (`curl -I https://DOMINIO/no-existe`).
2. Que `cleanUrls` no genere bucles ni redirecciones inesperadas con `404.html` (`/evento/`, `/evento.html`, `/404`).
3. Que el preset de framework detectado en Vercel no sobreescriba `buildCommand` / `outputDirectory`.
4. Que `Cache-Control` de `/assets/*` aparezca en la respuesta.
5. Que el build de Vercel use Node 22.12 o superior (campo `engines`).
6. Que `VITE_SITE_URL` esté definida en el entorno Production de Vercel antes de publicar.
7. Que `/__spa-fallback.html` siga siendo accesible (responde 200). Está bloqueado solo en `robots.txt`; si se quiere ocultar, debe hacerse en el hosting.

## Estructura

```
app/            rutas (app/routes.js), componentes, contenido (app/content), estilos (app/styles/app.css)
public/brand/   logos, íconos y OG copiados desde logos/ (no redibujar)
scripts/        generate-seo.mjs (post-build)
vercel.json     configuración de hosting
```

## Documentación del proyecto

- `CONTENT_TODO.md`: pendientes reales de contenido, legales, permisos y backend.
- `DECISIONS.md`: decisiones tomadas y su motivo.
- `DESIGN_SYSTEM.md`: paleta, tipografía, tokens, botones, espaciado y contraste.
- `PLAN.md`: orden de trabajo y estado.
- `TEST_REPORT.md`: lo escribe el equipo de pruebas; aún no existe.
