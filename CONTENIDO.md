# CONTENIDO.md — qué es real y qué es de ejemplo

El esqueleto del portfolio está completo. Esta lista delimita **todo lo que falta por rellenar o confirmar**. Lo marcado ⚠️ lo escribió Claude como ejemplo/relleno y se reemplaza con datos de Yohaldo. Los textos van siempre en los **tres idiomas** (`src/i18n/{es,en,de}.ts`).

## 1. Proyectos (`src/data/projects.ts` + `projects.items` en i18n)
| # | Estado | Qué hay | Qué hace falta |
|---|---|---|---|
| 01 | Real (basado en el CV) | Automatización de procesos con IA (Procetradi) | Confirmar texto; añadir captura/diagrama si se puede (empresa) |
| 02 | ⚠️ Ejemplo | "Videojuego en C#" | Nombre, descripción (es/en/de), tecnologías, repo/demo (https), captura `public/projects/<id>.webp` (16:10) |
| 03 | ⚠️ Ejemplo | "API REST con Spring Boot" (repo apunta al perfil de GitHub) | Igual que arriba |
- Añadir un proyecto = una entrada en `PROJECTS` + un objeto en `projects.items` (mismo orden) en es/en/de. Quitar `example: true` al poner datos reales.
- Sin imagen, la tarjeta dibuja una portada generada (iniciales + trazos). Con imagen: `image: true` y `public/projects/<id>.webp`.

## 2. Contacto (`contact.*` en i18n, `src/components/Contact.tsx`)
- ⚠️ `contact.lead` "¿Construimos algo juntos?", `contact.text` y `contact.footer` ("Hecho con React, TypeScript y mucho café.") son míos: confirmar o reescribir.
- `contact.status` "Abierto a nuevas oportunidades" (✔ coherente con el About me; confirmar que sigue siendo cierto).
- Correo: botón que usa `VITE_CONTACT_EMAIL_B64` (nunca texto). Teléfono: no se muestra (decidido).
- Opcional: añadir otras redes si Yohaldo quiere (LinkedIn y GitHub son lo decidido).

## 3. Skills (`src/data/tech.ts`, `src/config.ts`, `skills.*` en i18n)
- Repos de GitHub: hoy se muestran todos los públicos no-fork agrupados por lenguaje. Para elegir cuáles: `PINNED_REPOS` en `src/config.ts` (nombres de repo).
- Disposición: apilada (tecnologías → certificados → repos). Si Yohaldo prefiere pestañas o columnas, se cambia en `Skills.tsx`.
- Iconos de texto (C#, SQL, API, mobile): aceptados por ahora; se pueden dibujar propios.
- ⚠️ Descripciones de certificados (`skills.certs[].desc`) las redacté yo a partir de los títulos: revisar.

## 4. Experiencia (`experience.*`)
- ⚠️ Los 4 pasos de Procetradi (títulos y textos) y el 35 % salen del CV pero la redacción es mía: revisar.
- Logos Procetradi: noche/día ya cargados.

## 5. Identidad y portada
- Frase del banner "¿Construyamos algo?" ✔ (de Yohaldo). Líneas de arranque de la terminal emergente ("Cargando perfil", "Interfaz lista"…) ⚠️ son ambientación mía.
- Tagline "Ingeniero de software" (del ejemplo de Yohaldo) y roles "Backend / Fullstack".
- Foto, dragón, emblema, logos: ya cargados (`public/brand/`).

## 6. Traducciones
- es: base de Yohaldo. en/de: traducidas por Claude y revisadas una vez (coherencia, tono). El alemán conviene que lo lea un hablante nativo (sobre todo la sección de Experiencia, Skills y los certificados).

## 7. Despliegue (pendiente de decisión de Yohaldo)
1. Elegir hosting (Vercel o Netlify) y dominio.
2. Variables de entorno en el hosting: `VITE_CONTACT_EMAIL_B64` (correo en base64) y `VITE_SITE_URL` (URL pública sin barra final, para `og:image`).
3. Build: `pnpm install --frozen-lockfile` y `pnpm build` (ya configurado en `vercel.json` y `netlify.toml`); los encabezados de seguridad están en `vercel.json` y `public/_headers`.
4. Tras el despliegue: correr `node tests/security.mjs` contra la URL final y medir Lighthouse/LCP.

## 8. Alcance fuera de esta versión (ideas, no prometidas)
Blog/notas, formulario de contacto con backend, analytics. Cualquier servicio externo exige ampliar el CSP.
