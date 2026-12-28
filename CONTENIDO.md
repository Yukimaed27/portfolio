# CONTENIDO.md — qué es real y qué es de ejemplo

El esqueleto del portfolio está completo. Esta lista delimita **todo lo que falta por rellenar o confirmar**. Lo marcado ⚠️ lo escribió Claude como ejemplo/relleno y se reemplaza con datos de Yohaldo. Los textos van siempre en los **tres idiomas** (`src/i18n/{es,en,de}.ts`).

## 1. Proyectos (`src/data/projects.ts` + `projects.*` en i18n)
Cada tarjeta abre una **subventana** (`ProjectWindow.tsx`): si el proyecto tiene `embed` (URL https desplegada) la página se ejecuta dentro (iframe con `sandbox`, barra con host, botón de pestaña nueva y vista móvil/escritorio); si no, muestra el estado "pendiente de despliegue".
| # | Proyecto | Estado | Falta |
|---|---|---|---|
| 01 | **Yurstore** (tienda de defensa personal y perfumería) | En vivo en `yurstore.vercel.app` (se ejecuta en la subventana) | Repo si es público, captura de portada. Barra de lenguajes (HTML 50,2 % · TypeScript 37,3 % · CSS 9,5 % · JavaScript 2,6 % · otros 0,4 %, de GitHub) en la tarjeta; tecnologías ya cargadas desde su README (Next.js, TypeScript, Express, Prisma, Supabase, pnpm). Su página lanza un aviso de hidratación de React (#418) |
| 02 | **Vokal** (app para aprender alemán desde cero) | En vivo en https://vokal.yolonewg.workers.dev (Cloudflare Workers); su servidor prohíbe iframes, así que la tarjeta la abre en pestaña nueva (`external: true`). Los 5 puntos técnicos (JS puro con módulos ES, sin dependencias, HTML/CSS a mano, rutas por #hash, catálogo de 12 000 palabras) siguen en i18n pero ya no se muestran | Repo privado (sin botón de código por decisión de Yohaldo). ⚠️ El texto que pegó Yohaldo se cortó ("…se"): confirmar el final y si hay más datos |
| 03 | **Portfolio Yukastael** (este sitio) | Tarjeta marcada "En vivo"; **no abre subventana** (evita el bucle): al pulsarla sube al inicio de la página, igual que el dragón del menú | Nada |
- **Poner un proyecto en vivo**: en `PROJECTS`, añadir `embed: 'https://…'` **y** añadir ese origen a `frame-src` del CSP en `vercel.json` y `public/_headers` (hoy solo `https://yurstore.vercel.app`). Comprobar antes que el sitio permita ser incrustado (sin `X-Frame-Options: DENY` ni `frame-ancestors` restrictivo).
- Añadir un proyecto = una entrada en `PROJECTS` + un objeto en `projects.items` (mismo orden) en es/en/de.
- Portada: sin imagen se dibuja una generada; con imagen `image: true` y `public/projects/<id>.webp` (16:10) — originales en `Imagenes/Proyectos/`.

## 2. Contacto (`contact.*` en i18n, `src/components/Contact.tsx`)
- ⚠️ `contact.lead` "¿Construimos algo juntos?", `contact.text` y `contact.footer` ("Hecho con React, TypeScript y mucho café.") son míos: confirmar o reescribir.
- `contact.status` "Abierto a nuevas oportunidades" (✔ coherente con el About me; confirmar que sigue siendo cierto).
- Correo: botón que usa `VITE_CONTACT_EMAIL_B64` (nunca texto). Teléfono: no se muestra (decidido).
- Botones de Contacto: correo (sin mostrar la dirección), LinkedIn, GitHub y **Discord (`Yukastael`)**. Discord no tiene URL por nombre, así que el botón **copia el nick** al portapapeles y muestra "¡Usuario copiado!" (`DISCORD_NICK` en `src/config.ts`). Si Yohaldo quiere enlace directo, hace falta su ID numérico de Discord o un enlace de invitación. El CV se descarga desde Inicio y Experiencia (se quitó de Contacto).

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

## 9. Barras de lenguajes de Proyectos (`langs` en `src/data/projects.ts`)
- Yurstore: porcentajes de GitHub que dio Yohaldo (HTML 50,2 · TypeScript 37,3 · CSS 9,5 · JavaScript 2,6 · otros 0,4).
- Portfolio: API pública de GitHub (TypeScript 56,9 · CSS 25,4 · JavaScript 17,2 · HTML 0,5). **Cambia con cada push**; actualizar de vez en cuando.
- Vokal: calculado a partir de sus archivos locales (repo privado) **sin contar los módulos de datos del vocabulario** (≈4,2 MB). Reparto real de lo que queda: JavaScript 90,2 · CSS 3,9 · Python 3,4 · PLpgSQL 1,8 · HTML 0,6 (incluye scripts de Python y SQL de Supabase, lo que lo hace más equilibrado de forma honesta). Con los datos incluidos sería JavaScript 98,8 %.
- Portadas: `public/projects/{yurstore,vokal,portfolio}.webp` (1200 px). ⚠️ Los archivos originales en `Imagenes/Proyectos/` tienen los nombres cruzados: `Vokal.png` es la imagen de **Yurstore** (perfume rojo) y `Aprendizaje de alemán en Berlín-2.png` es la de **Vokal**; se asignaron por contenido.
- Repos: Vokal `https://github.com/Yukimaed27/Vokal` devuelve 404 para visitantes (privado, o el nombre/visibilidad es otro). Si es privado no se enlaza; si debe ser público, hay que cambiar su visibilidad en GitHub y entonces añado `repo:` en `projects.ts`. Yurstore: privado, sin botón de código.

## 10. Tecnologías con documentación y logos a color
- `src/data/docs.ts`: nombre → URL de documentación oficial (https). Se usa en Skills y en las etiquetas de Proyectos (`TechTag`); al añadir una tecnología nueva, agregarla también aquí y en `src/data/icons.ts` (logo + color de marca).
- Los colores muy oscuros (modo noche) o muy claros (modo día) cambian al color del texto para que se lean (`toneOf` en `icons.ts`).

## 11. Sección "Del día" (`src/data/daily.ts` + `daily.*` en i18n)
- Una entrada corta de programación que cambia cada día (calendario local del visitante): 18 entradas en un orden fijo pseudoaleatorio, sin repetir hasta agotarlas, igual para todos ese día. Botón "Ver otra" para recorrer más y "Volver a la de hoy".
- ⚠️ **Los 18 textos los escribí yo** (es/en/de) con datos que conozco de memoria (Git, búsqueda binaria, bug de Harvard 1947, año 2038, ley de Conway, WCAG 4,5:1, etc.): conviene que Yohaldo los revise o los cambie por los suyos.
- Añadir una: agregar al final de `DAILY` (id, categoría, código opcional, enlace https) y su `{title, body}` en es/en/de, en el mismo orden. Cuerpo con `código` entre acentos graves. Con más entradas el ciclo se alarga (con 18, se repite cada 18 días).
- Es estático y sin servidor: no consulta noticias en vivo. Si Yohaldo quiere "actualidad" real (novedades de lenguajes), haría falta una API externa (hay que ampliar el CSP) o actualizar la lista a mano.
## 12. Favicon
- `Imagenes/Tematica/favicon.png` (Y con dragón) → `public/favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`. Sustituyó a la "Y" provisional.
- **Noticias automáticas (hecho):** `scripts/fetch-daily.mjs` (sin dependencias) mezcla Hacker News (≥150 puntos), DEV.to (top semanal) y releases recientes de GitHub (TypeScript, React, Node, Vite, Python, pnpm, Docker CLI, Spring Boot, Next.js, Deno) en `public/daily-feed.json`; la GitHub Action `.github/workflows/daily-feed.yml` lo regenera cada día a las 05:17 UTC y lo sube al repo (el hosting conectado al repo vuelve a desplegar). La página lo lee del mismo origen (el CSP no cambia) y lo **valida** (`src/data/feed.ts`: tipos, longitudes, fuentes conocidas, solo https, texto plano; si el archivo tiene >10 días o es inválido se usan solo las 18 entradas propias). Hoy toca una noticia: `día % nº de noticias`; "Ver otra" recorre noticias y luego las propias.
  - Las noticias vienen en **inglés** (etiqueta "Noticia automática · EN" y `lang="en"`). Solo se muestra título, resumen corto, fuente y enlace; no se copian artículos.
  - Para activarlo en GitHub: el repo debe tener Actions habilitado (Settings → Actions → Workflow permissions: lectura y escritura). Se puede lanzar a mano desde la pestaña Actions ("Run workflow") o con `node scripts/fetch-daily.mjs`.
- Inicio (2026-12-02): la terminal es más grande (hasta ~850 px de ancho, letra hasta 1,05 rem); a su derecha van la foto y, debajo, solo LinkedIn y GitHub. Correo y Discord están en Contacto; el CV, en Experiencia (3 idiomas). En modo claro las terminales (Inicio y arranque) usan el aspecto lavanda de la tarjeta de "Del día".
- Skills › repositorios: GitHub no da descripción al repo de perfil `Yukimaed27` (su README es el perfil). Se muestra una descripción propia, basada en ese README (`skills.repoDesc.Yukimaed27` en es/en/de). Para otros repos sin descripción, añadir su nombre en `skills.repoDesc` o ponerles descripción en GitHub (lo más simple).
