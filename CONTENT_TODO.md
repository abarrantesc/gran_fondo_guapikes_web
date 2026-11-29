# Pendientes de contenido, legales y producción

Lista de lo que falta confirmar o construir antes de publicar. No se inventa nada: si un dato no está confirmado, el sitio no lo muestra como definitivo.

## Próxima edición

- [ ] Fecha de la próxima edición (hoy: «Próxima edición por anunciar», `event.nextEdition = null`).
- [ ] Estado de inscripción (`event.status`: `past` | `announced` | `open` | `closed`).
- [ ] Precios de la próxima edición. Los precios de la primera edición (regular ₡18.000/₡17.000, preventa ₡15.000/₡14.000) son históricos y **no** se usan como oferta actual.
- [ ] Cupos o límites de participantes, si existen. No mostrar cifras ni urgencia sin confirmación.
- [ ] Vigencia del kit para la próxima edición (botella, gel, snacks, pastillas de sal, cupón y regalías de patrocinadores).

## Organizador y contacto

- [ ] Confirmar el nombre de marca: «Gran Fondo Guápiles by Nitro Bikes CR» (texto, no logo). Confirmar nombre legal del organizador, si se va a mostrar.
- [ ] Canales de contacto verificados: correo, teléfono/WhatsApp y dirección. Hoy solo está confirmado el Instagram `@granfondoguapiles` (https://www.instagram.com/granfondoguapiles/); verificar que sea la cuenta oficial.
- [ ] Logo de Nitro Bikes CR: solo si se entrega el archivo y hay permiso. Mientras tanto no se usa.

## Fotos, galería y permisos

- [ ] Fotos propias de la primera edición con autorización escrita de uso (personas identificables incluidas).
- [ ] Hero real de la portada (fuente suministrada para generar AVIF/WebP con dimensiones explícitas).
- [ ] Confirmar que `public/brand/social/og-oscuro-1200x630.jpg` (y el claro) son los JPG finales de 1200x630.
- [ ] Sin imágenes generadas presentadas como fotos históricas.

## Rutas, mapas y GPX

- [ ] Racebook original: contrastar distancias antes de publicar. Anunciadas: larga 120 km, corta 90 km. Medición GPS citada: larga 118,7 km / 322 m+, corta 83,32 km / 282 m+. Confirmar si la cifra publicada es la anunciada o la medida.
- [ ] Afiche anterior (140 km / 95 km): descartado, no usar.
- [ ] Archivos GPX reales por ruta (`rutas.gpxUrl`). Sin archivo, no se muestra botón de descarga.
- [ ] Enlace externo verificable a mapa por ruta (`rutas.mapUrl`).
- [ ] Perfil de elevación, hidratación y requisitos por ruta: solo con datos confirmados.

## Guía del participante

- [ ] Horarios del día del evento (la primera edición salió de Hotel Suerre, Guápiles, 6:30 a. m.: confirmar que aplica a la próxima).
- [ ] Entrega de kit: lugar, horario y requisitos.
- [ ] Reglamento del evento (y PDF real si se entrega).
- [ ] Recomendaciones de seguridad y equipo: revisar con el organizador.

## Patrocinadores

- [ ] `app/content/sponsors.js` está vacío a propósito. Agregar solo patrocinadores confirmados, con permiso y logo entregado.

## Textos legales

- [ ] Privacidad y términos: son provisionales. Revisar con asesoría legal y el organizador; cubrir tratamiento de datos personales (Costa Rica, Ley 8968 de protección de la persona frente al tratamiento de sus datos personales, a validar).
- [ ] Al aprobarlos, quitar `noindex` si aplica y activar las rutas en el sitemap (ver comentario en `scripts/generate-seo.mjs`).

## Dominio y configuración de producción

- [ ] Dominio real confirmado y DNS apuntando a Vercel.
- [ ] `VITE_SITE_URL` con la URL `https` real en el entorno Production de Vercel. Hoy es el placeholder `https://example.invalid`: el build no genera sitemap y bloquea el rastreo.
- [ ] Verificar el comportamiento del hosting listado en `README.md` (sección «Pendiente de verificación»).
- [ ] Verificar el sitio en Google Search Console después de publicar (sin prometer posiciones).

## Backend (no implementado)

- [ ] Backend de contacto: endpoint, validación, anti-spam y registro de mensajes. Requiere servicio separado (con `ssr: false` no hay acciones de servidor).
- [ ] Backend de inscripción: registro de participantes, cupos y estado del evento.
- [ ] Integración de pagos ONVO: revisar documentación oficial y sandbox antes de diseñar. Producción nunca confirma pagos por redirección; la confirmación debe venir verificada desde la API.
- [ ] Página `/pago/resultado` y `/inscripcion/confirmacion`: definir cómo se verifica el estado y cómo se protege el comprobante (token o sesión, sin datos personales en la URL).
- [ ] Mientras no existan, `VITE_APP_MODE` debe quedar en `demo` y el sitio no debe presentar inscripción ni pagos reales.

## Patrocinadores (logos provisionales, 2026-11-27)

Se añadieron tres logos **provisionales**, bajados de fuentes públicas y pendientes de autorización:

- Nitro Cycling (`public/brand/sponsors/nitro-cycling.jpg`, 150×150, tomado del perfil de Instagram)
- Hotel Suerre (`public/brand/sponsors/hotel-suerre.png`, 206×148, de hotelsuerrecr.com)
- Impetsa (`public/brand/sponsors/impetsa.jpg`, 447×447, de una miniatura de Google Imágenes)

Pendiente antes de publicar: confirmar que cada empresa es patrocinadora de la próxima edición, obtener
permiso escrito, pedir el **logo oficial** (SVG o PNG con fondo transparente y mejor resolución), definir el
nivel (principal / oficial / apoyo) y el enlace al sitio. Luego quitar `placeholder: true` en
`app/content/sponsors.js` para que se muestren también en producción.

## Paso "Paquete y retiro" (provisional, 2026-11-27)

El formulario pide camiseta, jersey, lugar de retiro y un contacto autorizado para retirar el paquete.
**Nada de esto está confirmado**: el kit comunicado de la primera edición (botella, gel, snacks, pastillas
de sal, cupón y regalías) NO incluía prendas.

Pendiente de confirmar con el organizador:
- Si se entrega camiseta y/o jersey, y la tabla de tallas real (`app/content/paquete.js`).
- Los lugares y fechas de retiro reales (hoy hay tres opciones de ejemplo).
- Si se pide un contacto autorizado para el retiro y qué datos suyos se guardan.
- Si se piden consideraciones médicas: son datos de salud, así que la política de privacidad tiene que
  decir para qué se usan, quién los ve y cuánto se conservan.
- Categorías por edad, género, tipo de sangre y lateralidad (`app/content/categorias.js`,
  `app/content/participante.js`): también provisionales.
