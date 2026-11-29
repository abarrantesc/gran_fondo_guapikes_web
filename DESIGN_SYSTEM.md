# Sistema visual

Fuente de verdad: `app/styles/app.css` (tokens) y `app/components/ui.jsx` (botones y contenedores). Si este documento y el código no coinciden, manda el código y este archivo se corrige.

## Paleta

Valores del brief (`public/brand/source/paleta.json`). Se usan como colores de Tailwind (`bg-lima`, `text-carbon`, etc.) y como tokens semánticos.

| Nombre | Hex | Clase Tailwind | Rol |
| --- | --- | --- | --- |
| Lima | `#D7E321` | `lima` | Acento principal, CTA, foco en fondos oscuros |
| Carbón | `#151815` | `carbon` | Texto principal y fondos oscuros |
| Blanco cálido | `#F5F4EB` | `calido` | Fondo claro (página) y texto sobre oscuro |
| Bosque | `#234638` | `bosque` | Secciones verdes, hover de botón oscuro, foco |
| Piedra | `#D9DDD5` | `piedra` | Bordes, secciones neutras claras |

Tokens semánticos (`:root` en `app/styles/app.css`):

| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#f5f4eb` | Fondo de página |
| `--surface` | `#ffffff` | Tarjetas y campos |
| `--text` | `#151815` | Texto principal |
| `--muted` | `#3f4a43` | Texto secundario |
| `--accent` | `#d7e321` | Acento |
| `--border` | `#d9ddd5` | Bordes |
| `--focus` | `#234638` | Anillo de foco |
| `--error` | `#b3261e` | Mensajes de error |
| `--success` | `#1f6b3a` | Mensajes de éxito |

El brief no define un color de advertencia. Si hace falta, definirlo como token en `app/styles/app.css` y medir su contraste antes de usarlo.

## Contraste medido

Relación de contraste WCAG calculada con la fórmula de luminancia relativa. El objetivo es WCAG 2.2 AA: 4.5:1 para texto normal, 3:1 para texto grande y componentes de interfaz.

| Combinación | Ratio | Estado |
| --- | --- | --- |
| Lima sobre carbón | 12.70 | Válido |
| Carbón sobre lima (botón primario) | 12.70 | Válido |
| Blanco cálido sobre carbón | 16.21 | Válido |
| Piedra sobre carbón | 13.00 | Válido |
| Carbón sobre blanco cálido | 16.21 | Válido |
| Muted sobre blanco cálido | 8.37 | Válido |
| Muted sobre superficie blanca | 9.24 | Válido |
| Error sobre blanco cálido | 5.92 | Válido |
| Éxito sobre blanco cálido | 5.90 | Válido |
| Bosque / foco sobre blanco cálido | 9.49 | Válido |
| Blanco cálido sobre bosque | 9.49 | Válido |
| Piedra sobre bosque | 7.61 | Válido |
| Lima sobre bosque | 7.43 | Válido |
| Carbón sobre hover lima (`#c5d01a`) | 10.58 | Válido |
| **Lima sobre blanco cálido** | **1.28** | **Prohibido para texto** |

Reglas:

- **Nunca** texto lima sobre fondo claro. Lima solo sobre carbón o bosque, o como relleno de botón con texto carbón.
- Texto sobre lima siempre en carbón.
- Ningún texto sobre imagen sin overlay que garantice el contraste (medir la imagen real).
- Estados de foco visibles en todos los fondos.
- El contraste de texto placeholder no cuenta como label: los campos llevan label visible.

## Tipografía

- **Títulos:** Barlow Condensed, pesos 700 y 800 (`--font-display`). `h1` y `h2` usan 800, `line-height` 1.02.
- **Texto, formularios y navegación:** Inter, pesos 400, 500 y 600 (`--font-sans`).
- Fuentes cargadas con `@fontsource` en `app/styles/app.css`.
- Escala: `h1` `clamp(3rem, 2rem + 5vw, 7rem)`; `h2` `clamp(2rem, 1.4rem + 2.6vw, 4rem)`. Cuerpo 1rem, `line-height` 1.6.
- Texto de lectura: `max-w-[65ch]`.
- Eyebrow (etiqueta superior): 14px, 600, mayúsculas, `tracking-widest`, en lima sobre oscuro.
- Mayúsculas solo para títulos cortos y etiquetas; no para párrafos.

## Espaciado y layout

- Contenedor: `max-w-[1280px]`, centrado, ancho completo.
- Gutters laterales: **20 px** en móvil (`px-5`), **32 px** desde 640 px (`sm:px-8`), **64 px** desde 1024 px (`lg:px-16`).
- Secciones: `py-14` (56 px) en móvil y `sm:py-20` (80 px) en pantallas grandes.
- Alternar fondos entre `calido`, `piedra`, `bosque` y `carbon` para ritmo editorial.
- Componentes: `Container`, `Section` (tonos `calido`, `carbon`, `bosque`, `piedra`) y `PageHeader` en `app/components/ui.jsx`.
- Probar en 360, 390, 768, 1024 y 1440 px sin scroll horizontal. Ancho máximo del contenido 1280 px.

## Botones y enlaces

Definidos en `app/components/ui.jsx`. Todos tienen área táctil mínima de 44 px (`min-h-11`), padding `px-6 py-3`, radio `rounded-lg`, peso 600 y transición de color de 150 ms.

| Variante | Estilo | Uso |
| --- | --- | --- |
| `primary` | Fondo lima, texto carbón, hover `#c5d01a` | CTA principal (inscripción, contacto) |
| `dark` | Fondo carbón, texto blanco cálido, hover bosque | CTA sobre fondo claro |
| `outline` | Borde de 2 px del color actual, fondo transparente | Acciones secundarias |

- Deshabilitado: `disabled:opacity-60` y cursor no permitido.
- Enlaces de navegación: subrayado de 8 px de offset cuando la ruta está activa, color lima en el encabezado oscuro.
- Enlace de «Saltar al contenido» visible con foco.

## Foco y teclado

- Foco visible: `outline: 3px solid var(--focus)` con `outline-offset: 3px` (`:focus-visible`).
- Menú móvil: se cierra con Escape, mantiene el foco dentro del panel y lo devuelve al botón.
- Al cambiar de ruta el foco pasa a `#contenido` (no en la carga inicial).

## Animación

- Motion para React, moderada. `MotionConfig reducedMotion="user"` en la raíz.
- CSS: `prefers-reduced-motion: reduce` reduce duraciones a 0.01 ms y desactiva el scroll suave.
- No usar video automático ni animaciones de carga que bloqueen contenido.

## Estados de formularios

- Error: texto `--error` con mensaje útil junto al campo y `aria-describedby`. No depender solo del color.
- Éxito: texto `--success` con mensaje claro.
- Labels siempre visibles. No usar placeholder como label.
- Doble envío bloqueado mientras se procesa.
- En demo: aviso visible de que no registra ni cobra.

## Logos y assets

- Fuente: `logos/`, copiada a `public/brand/` (SVG, PNG, WebP, social). No redibujar ni deformar.
- Favicons en `public/` y `public/brand/icons/`.
- Imagen OG 1200x630 en `public/brand/social/`.
