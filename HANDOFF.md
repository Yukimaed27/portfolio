# HANDOFF — contexto para continuar el portfolio

Última actualización: 2026-11-29 (identidad Yukastael, modo día renovado, hovers diagonales, hero a una pantalla). Lee primero `BRIEF.md` (decisiones de Yohaldo: lo "Decidido" no se discute; lo "Propuesta" se puede ajustar explicando por qué). Este archivo dice **qué está hecho, cómo está hecho y por dónde seguir**.

## Qué es
Portfolio personal de Yohaldo Vega, que usa la marca **Yukastael** (fullstack, 10.º ciclo de Ingeniería de Software). Sitio estático en **Vite + React + TypeScript**, en español, inglés y alemán, noche/día, con animaciones que se pueden apagar. Estilo sobrio y futurista tipo terminal, con la paleta del emblema (violeta + azul sobre negro) usada con mesura: líneas de 1 px, brillos sutiles, sin emojis como iconos. (El brief original pedía evitar degradados morados; Yohaldo cambió la paleta a violeta/azul al diseñar su marca, así que el violeta es ahora la identidad.)

Repositorio: https://github.com/Yukimaed27/portfolio.git · Usuario de GitHub: `Yukimaed27`.

## Reglas del proyecto (no romper)
- **pnpm siempre**, nunca npm/yarn. `pnpm-workspace.yaml` fija `minimumReleaseAge` de 7 días, `blockExoticSubdeps` y scripts de instalación bloqueados. Instalar con `pnpm add <paquete>` (elige la última versión con más de 7 días). CI/despliegue: `pnpm install --frozen-lockfile`.
- **Ningún texto dentro de componentes**: todo va en `src/i18n/{es,en,de}.ts`. Escribir primero en `es.ts`; `en.ts` y `de.ts` copian su forma (tipo `Resources`). Nombres propios (tecnologías, instituciones, títulos oficiales de certificados) no se traducen.
- **El correo jamás aparece como texto**: solo botón que llama `openMail()` (`src/config.ts`). La dirección vive en `.env.local` como `VITE_CONTACT_EMAIL_B64` (base64; el archivo está ignorado por git). Hay que crear la misma variable en el hosting. `.env.example` la lista vacía. El teléfono no se muestra.
- **Todo debe funcionar con animaciones apagadas y en móvil.** El interruptor pone `data-motion="off"` en `<html>`; `useMotionOn()` lo lee desde cualquier componente. El CSS global anula transiciones/animaciones en ese modo.
- Movimiento: curva `--ease-out: cubic-bezier(0.23,1,0.32,1)`; detalles 200–400 ms, entradas grandes 600–1000 ms. Hover solo con `@media (hover: hover) and (pointer: fine)`.
- Menú vertical en el borde izquierdo (decidido). Abajo: idioma (desplegable con banderas SVG), animaciones, tema.
- Banderas: España, EE. UU. (inglés), Alemania, dibujadas en SVG (`components/icons.tsx`).

## Comandos
```bash
pnpm install          # instalar
pnpm dev              # desarrollo (http://localhost:5173)
pnpm build            # tsc -b && vite build
pnpm preview --port 4173
pnpm lint             # oxlint (solo avisos: fast-refresh, y purity/immutability por Math.random/Date en memo; inofensivos)
```
**Estado de pruebas (2026-11-29): e2e 97/97 y seguridad 52/52.** Los tests con espera por tiempo (auto-ruptura del banner, pasos fijos de Experiencia) pueden fallar en máquinas lentas con WebGL por software: subir los `waitForTimeout`. **Pruebas end-to-end** (`tests/e2e.mjs`, 97 comprobaciones: banner, terminal emergente, idiomas, menú, tema, experiencia, skills, móvil) y de **seguridad** (`tests/security.mjs`): necesitan `playwright-core` y un Chromium. Se corrieron con `playwright-core` instalado fuera del proyecto y `CHROMIUM_PATH` apuntando al Chromium de `~/.cache/ms-playwright`. Con `pnpm build` y `pnpm preview --port 4173` levantado: `node tests/e2e.mjs` y `node tests/security.mjs` (enlazar `playwright-core` en `node_modules` temporalmente o instalarlo con `pnpm add -D playwright-core`). Para ver la página mientras se diseña se tomaron capturas con el mismo Chromium (noche, día, móvil 390 px).

## Estructura
```
src/
  App.tsx                 # ensambla todo; estado del banner; useSmoothScroll
  config.ts               # LINKS, GITHUB_USER, openMail()
  index.css               # tokens (colores, tipografía, easing) y todos los estilos
  main.tsx                # fuentes, initPrefs() ANTES de pintar, i18n
  i18n/{index,es,en,de}.ts
  data/tech.ts            # grupos de tecnologías con iconos (simple-icons) e ids de certificados
  hooks/usePrefs.ts       # tema, animaciones (useMotionOn), initPrefs
  hooks/useSmoothScroll.ts# Lenis (solo ratón + animaciones activas)
  hooks/useRepos.ts       # API pública de GitHub, caché 1 h en sessionStorage
  components/
    SideNav.tsx           # barra vertical + botón de 3 rayas + panel con palabras horizontales + LangMenu
    Home.tsx · Terminal.tsx (About me estático) · IntroTerminal.tsx (ventana emergente) · RoleRotator.tsx
    Banner.tsx · Shatter.tsx  # banner y 3D (Shatter se carga con lazy)
    Experience.tsx · Counter.tsx · RevealTitle.tsx
    Skills.tsx · icons.tsx (banderas, controles e iconos de botones) · Wave.tsx (onda SMIL del Home)
public/cv/                # CV-Yohaldo-Vega-Quinto-{ES,EN,DE}.pdf (versión web: sin teléfono)
public/brand/             # emblem.png (noche), emblem-day.png, dragon.webp (Home), yo.webp (retrato violeta), og.jpg (tarjeta social), procetradi/logo-{night,day}.webp
public/certs/             # 6 certificados .webp
public/favicon.{svg,png}
Docs/                     # copias de los CV originales
Certificados/             # originales (PDF/PNG/JPG), fuera de git; los publicados están en public/certs/*.webp
Imagenes/                 # originales de marca: Tematica/ (Ejemplo.png = mock a seguir), Imagenes pedidas/, Yo/Foto.jpeg, extra/ (logos Procetradi)
tests/{e2e,security}.mjs
vercel.json · public/_headers   # encabezados de seguridad
```
Tokens: noche `#08080D` fondo / `#101018` superficie / texto `#E8EAED`; día `#D9DBEE` (periwinkle) / `#E8EAF7` / `#16132C`; acento violeta `#9A86FF`/`#5B3FD6`, acento 2 azul `#4D8DFF`/`#2457C5`, rojo `#E5484D`/`#C2353A` (solo cuenta regresiva y alertas). Tipografías: **Michroma** (marca/título), **Geist** (texto) y **JetBrains Mono** (terminal y detalles).

## Estado por fase (brief)
| Fase | Estado | Notas |
|---|---|---|
| 1 Base | Hecha | Vite/React/TS, tokens, i18n (es/en/de, detección del navegador, otro idioma → inglés, se recuerda), tema, animaciones, menú. |
| 2 Inicio + terminal emergente | Hecha | **Flujo (decidido por Yohaldo):** banner/muro → se rompe → aparece SOLA una terminal como ventana emergente (`IntroTerminal.tsx`) → al terminar su secuencia se cierra y recién entonces aparece la página (`.page.is-hidden` + `inert` mientras tanto). La terminal tiene barra de título con controles, pestañas, arranque con `[ OK ]`, "último acceso" con fecha localizada, `whoami` / `cat sobre-mi.txt` / `./contacto`, línea final "Abriendo portfolio…", barra de estado con progreso %, cursor con brillo, barrido de luz y esquinas. Se salta con el botón o Esc. Se repite en cada visita (con el banner solo 1 vez/semana) pero **no se repite al recargar en la misma pestaña** (`sessionStorage.introDone`; `?banner` lo fuerza). Con animaciones apagadas no hay ventana. La terminal "About me" de la página (`Terminal.tsx`, prop `instant`) queda ya escrita, con `./contacto` como botón. Detalle previo: | Terminal que se escribe sola **carácter por carácter** con cursor parpadeante, botón "saltar terminal", texto completo para lectores de pantalla, `./contacto` pasa a botón al terminar; rol que rota Backend/Fullstack; botones LinkedIn/GitHub/Correo/CV (con icono) con relleno diagonal al hover; Home ajustado a una pantalla (100 svh). Toque futurista: marco con esquinas, cuadrícula tenue, barrido de luz, punto de estado `tty/01`. Al cambiar de idioma se muestra el texto completo sin reescribir. |
| 3 Banner | Hecha | Pared 3D de fragmentos con púas (Three.js + R3F, `Shatter.tsx`, carga diferida). Se rompe desde el punto del clic con click/scroll/toque/tecla; a los 8 s sin reacción sale "¿Estás ahí?" y cuenta 5 s en rojo y se rompe solo. Una vez por semana (`localStorage.bannerBrokenAt`). `?banner` en la URL lo fuerza. Con animaciones apagadas no hay banner. Móvil: versión ligera CSS (dos mitades), sin 3D. Al romperse (`onBreak` → `broken`) se monta `IntroTerminal`. |
| 4 Experiencia | Hecha | Procetradi destacado en sección fija (sticky) con 4 pasos según scroll y cifra 35 % que cuenta; otros dos trabajos, educación y 3 descargas de CV. En móvil/animaciones apagadas es lista normal. |
| 5 Skills | Construida (certificados ya cargados) | Tecnologías por grupo con icono (siglas de texto cuando no hay icono libre: C#, SQL Server, API…), 6 certificados con visor `<dialog>`, repos de GitHub agrupados por lenguaje. |
| 6 Pulido de movimiento | Hecha | Hecho: hovers diagonales (esquina inferior derecha → superior izquierda, ~800 ms), revelado de titulares por líneas, Lenis, halos con motas, ondas animadas, entrada escalonada del hero. Cursor de terminal (`TerminalCursor.tsx`: bloque parpadeante que se vuelve marco sobre elementos interactivos; solo puntero fino y animaciones activas; usa el nativo dentro de `<dialog>`) y tarjetas estilo Lusion (`useCardFx`: inclinación 3D, brillo que sigue al puntero y distorsión `feDisplacementMap` de la portada en Proyectos; inclinación en certificados). |
| 7 Móvil, accesibilidad, rendimiento | Parcial | Hecho: diseño móvil, teclado en menú/desplegables, `inert`, etiquetas ARIA, contraste revisado. **Falta**: medir LCP (<2,5 s en móvil), fondo 3D discreto estático/ligero en móvil, revisión con Impeccable del "look de IA", Lighthouse. |
| 8 Proyectos y despliegue | Esqueleto completo | Proyectos (3 tarjetas, 2 de ejemplo) y Contacto construidos; `vercel.json` y `netlify.toml` listos. Pendiente: datos reales (ver `CONTENIDO.md`) y elegir hosting/dominio. |

## Seguridad (hecho y probado)
`node tests/security.mjs` (52 comprobaciones, todas OK): análisis estático (sin sourcemaps, sin secretos, sin `innerHTML`/`eval`, `.env.local` fuera de git, lockfile sin git/tarballs y con hashes, `pnpm audit` limpio), **XSS con datos hostiles** de la API de GitHub y con la caché de `sessionStorage` envenenada, manipulación de `localStorage`/query/hash, enlaces `noopener noreferrer`, sin handlers inline/iframes/forms/cookies, **CSP estricto con 0 violaciones** en un recorrido completo, clickjacking bloqueado, solo se contacta al propio sitio y a `api.github.com`, y 150 acciones rápidas (fuzz) sin errores.
Fallos reales que se encontraron y corrigieron: (1) `useRepos` usaba `html_url` sin validar → ahora `sanitizeRepos()` solo admite `https://github.com/usuario/repo`, limita longitudes y valida la caché; (2) `bannerBrokenAt` con fecha futura dejaba el banner desactivado → se exige `0 < fecha ≤ ahora`; (3) `openMail` valida el correo decodificado y no rompe con base64 mal formado; (4) las fuentes se inlineaban como `data:` y el CSP las bloqueaba → `build.assetsInlineLimit: 0`.
Encabezados en `vercel.json` y `public/_headers` (Netlify) — **mantener sincronizados**; `vite.config.ts` lee `vercel.json` para servirlos en `pnpm preview`. CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'` (necesario por `style=` de React), `connect-src` solo `api.github.com`, `frame-ancestors 'none'`, además HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP. Si se añade un servicio externo (fuentes, analytics…) hay que ampliar el CSP y volver a correr las pruebas.

## Pendientes y decisiones abiertas (preguntar a Yohaldo)
1. ~~Imágenes de certificados~~ **Resuelto (2026-11-28)**: los 6 originales de `Certificados/` se convirtieron a `public/certs/<id>.webp` (PDF → 1.ª página a 110 dpi; PNG/JPG → 1600 px, calidad 82) con ids `sql-uni`, `python-312`, `icpna-intermedio`, `utp-top`, `claude-day`, `todocode-algoritmos`. Pendiente solo comprobar el visor en navegador y repetir e2e/seguridad.
2. Revisar en navegador real (GPU) el rendimiento de halos/ondas y el modo día de Experiencia/Skills. **Disposición de Skills**: hoy apilado (tecnologías, certificados, repos). El brief dice "uno junto a otro": ¿pestañas, tres columnas o apilado?
3. **Repos**: hoy se muestran todos los públicos no-fork. ¿Elegir cuáles?
4. **Iconos** con sigla de texto: ¿aceptables o dibujar propios?
5. **Proyectos**: elegir repos y descripciones. **Contacto**: construir (correo solo como botón, LinkedIn, GitHub).
6. Revisar traducciones al inglés y alemán de **todo** el contenido (el alemán del CV está sin revisar). Textos escritos por Claude: certificados (descripciones), pasos de Procetradi, etiquetas de UI.
7. Validar la tipografía (Geist + JetBrains Mono) y elegir portfolios favoritos de las reseñas de TodoCode.
8. Experiencia inmersiva: la propuesta actual (sticky con 4 pasos + contador) está implementada; Yohaldo debe validarla.

## Notas técnicas útiles
- Estado del banner en `App.tsx`: `bannerOn`/`broken`; el árbol principal va dentro de `<div inert={bannerOn}>`.
- `Terminal` recibe `active`; `lines` viene de `t('home.terminal', { returnObjects: true })` con tipo `TermLine {k:'cmd'|'out'|'cta'; t}`.
- `RevealTitle` mide las líneas con `offsetTop` y retrasa cada línea; en modo sin animaciones se muestra directo.
- GitHub API sin token: límite 60/h por IP; hay caché y mensaje de error amable.
- Three.js emite un aviso de `THREE.Clock` obsoleto (de R3F); no afecta.
- Si Vite no encuentra una dependencia recién instalada, reiniciar `pnpm dev`.
- No usar `pkill -f` con patrones que coincidan con el propio comando de shell.
- Herramientas de diseño usadas: skill `emil-design-eng` (curvas, popovers, feedback al pulsar). Pendiente aplicar `impeccable` en la revisión final.

## Identidad Yukastael y muro de diamante (2026-11-29)
- **Marca**: la identidad pública es **Yukastael** (H1, título, banner, terminal, menú). "Yohaldo Vega" solo en lo formal: salida de `whoami`/About me, CV (`/cv/CV-Yohaldo-Vega-Quinto-*.pdf`) y descripción meta.
- **Fuente de marca**: Michroma (`--font-brand`, `@fontsource/michroma`); cuerpo Geist, terminal JetBrains Mono.
- **Paleta** (tomada del emblema, sobria): `--accent` violeta (#9a86ff noche / #5b3fd6 día) y `--accent-2` azul (#4d8dff / #2457c5); fondo noche #08080d. Antes eran `--green`/`--blue`.
- **Emblema**: `Imagenes/Emblema neón de Yukastael-2.png` (original, 2172x724). Recorte del dragón con alfa en `public/brand/emblem.png` (usado en el menú y el banner).
- **Banner**: frase `¿Construyamos algo?` → al romper cambia a `¡Construyamos algo!` (claves `banner.hint` / `banner.go`, es/en/de). Muro = facetas de diamante oscuras con aristas finas violeta y chispas (`Sparks` en `Shatter.tsx`: 16 puntos con estela que caminan por el grafo de aristas, se ocultan al romper). Móvil: mitades CSS con un destello diagonal.
- **Botones**: radio 12 px; hover = relleno diagonal desde la esquina inferior derecha (`clip-path` en `.btn::before`; el resto de elementos usa `linear-gradient(to top left)` + `background-position`).
- Tests actualizados (H1/título esperan "Yukastael"): e2e 97/97.
- **Pendiente**: más imágenes tuyas (solo había un emblema), revisar el emblema en modo día, ajustar sutileza del muro si hace falta.

### Imágenes (verificado 2026-11-29)
- `Imagenes/Tematica/`: 7 PNG de marca. **`Ejemplo.png` es el mock de diseño a seguir** (Home con logo lockup, línea luminosa bajo el título, "INGENIERO DE SOFTWARE / DESARROLLADOR", dragón grande a la derecha, ondas abajo, rail con burger/banderas/play/luna). Se aplicó en versión sutil: wordmark Michroma inclinado con la Y violeta, línea luminosa, tagline en mayúsculas espaciadas (`home.tagline`) y dragón de fondo (`public/brand/dragon.webp`, recortado del mock, oculto en modo día y <720 px).
- `Imagenes/Yo/Foto.jpeg`: retrato con luz roja (tiene un cuadrito en la esquina inferior derecha, recortado). Versión lista: `public/brand/yo.webp`, **aún sin ubicar en la página** (pendiente decidir dónde: About me).
- Pendiente: ondas inferiores del mock, tarjeta de código tenue, revisar `Ejemplo.png` para Proyectos/Contacto.
- Foto virada a violeta (duotono, `public/brand/yo.webp`) y ubicada junto a la terminal del Home (`.home__row`), pie 'Yohaldo Vega'. Pendiente: revisión del usuario.
- Onda sinusoidal violeta/azul al pie del Home (`.home__wave`, SVG, deriva lenta; sin animación con motion off).

### Imágenes pedidas integradas (2026-11-29)
Origen: `Imagenes/Imagenes pedidas/` → `public/brand/`: `dragon.webp` (Home, arriba a la derecha, alfa por luminancia), `emblem.png` (noche) y `emblem-day.png` (día, rail), `yo.webp` (retrato violeta ya listo), `og.jpg` (1200x629, tarjeta social; las meta og usan ruta relativa: poner URL absoluta al desplegar) y `public/favicon.png`.
Onda: ahora es `Wave.tsx`, 3 ribbons con relleno suave + resplandor y morphing SMIL (`<animate d>`), solo con animaciones activas; colores por `var(--accent)`.

### Ajustes del Home (2026-11-29, ronda 3)
- Revertida la fila de iconos bajo `whoami` (vuelve el texto "Yohaldo Vega · …"; se quitó `HERO_TECH` y `icons` de `TermLine`).
- Los botones LinkedIn / GitHub / Correo / Descargar CV llevan icono (`icons.tsx`: `IconLinkedin`, `IconGithub` con `siGithub`, `IconMail`, `IconDownload`; simple-icons ya no trae LinkedIn).
- Hero ajustado a 100 svh: título ≈4.4vw/7.4svh máx 4rem, terminal y fotos escalan con svh. Verificado 1920x1080, 1440x900, 1366x768, 1280x720, 1100x800 (todo el Home cabe sin scroll).
- Ondas: solo dos (misma forma, distinto grosor/desfase).
- Vida: aurora lenta (`.page::before`), motas flotantes (`.page::after`) y entrada escalonada del hero; solo con animaciones activas.
- Halos: dos halos grandes (::before/::after de .page) con sus motas dentro recorren toda la pantalla a la derecha del menú lateral (47 s y 59 s, solo con animaciones activas). Sustituyen aurora+motas anteriores.
- Hovers: todos rellenan en diagonal desde la esquina inferior derecha hacia la superior izquierda (corrige versión vertical anterior; .btn con clip-path polygon desde (100% 100%), el resto con linear-gradient(to top left) y background-position) (botones .btn con ::before translateY; .term__cta, .ctl, opciones de idioma, .cert y enlaces de repos con background-size 0→100% desde abajo). Los antiguos hovers diagonales (clip-path) ya no existen.
- Experiencia: logo Procetradi (logo-night blanco / logo-day azul según tema) con destello periódico, halo detrás, punto luminoso en la barra de progreso y filas de 'otros trabajos/educación' con relleno de abajo hacia arriba. Originales en Imagenes/extra.
- Hover más lento: .btn 800 ms .
- Modo día con carácter (2026-11-29): fondo lavanda con luces fijas, terminal oscura también de día, tarjetas/chips/botones con sombra suave, dragón de fondo visible (filtro violeta profundo), halos y ondas más saturados, título con degradado. Bloque al final de index.css marcado '===== Modo día con carácter'.


## Resumen de la sesión 2026-11-29 (para quien continúe)
Hecho: identidad Yukastael (marca, fuente, paleta, emblema, favicon, OG), banner con frase y muro de diamante con chispas, terminal emergente, Home guiado por `Imagenes/Tematica/Ejemplo.png` (dragón, foto violeta, ondas, halos), Experiencia con logo Procetradi día/noche, modo día con carácter, hovers diagonales y más lentos, iconos en botones, README/HANDOFF/BRIEF actualizados.
Sigue: (1) Contacto, (2) Proyectos (pedir a Yohaldo cuáles + capturas), (3) fase 6–7 restante (cursor de terminal, distorsión de tarjetas, LCP/Lighthouse, revisión "look de IA"), (4) despliegue (poner URL absoluta en las meta `og:image` de `index.html`), (5) revisar traducciones en/de.
- Modo día menos brillante: fondo #DEDAEC con luces #C6B8EF/#B9CDF0, superficies #EBE8F5, texto #16132C; chips/botones semitransparentes (no blanco puro).
- (2026-11-29) El dragón del menú lateral (`.rail__brand`) es un enlace: al hacer clic sube al inicio con scroll suave (instantáneo con animaciones apagadas); clave i18n `nav.top`. Modo día: fondo `#D9DBEE` (periwinkle, menos blanco/rosado), luces `#B9B4EE`/`#AEC6F0`; el dragón grande del Home en día es `dragon-day.webp`.
- Dragón del día definitivo: public/brand/dragon-day.webp (de 'Cabeza de Dragón Índigo con Cresta Violeta.png', fondo blanco quitado por floodfill desde las esquinas para conservar el ojo). Los dragones del Home se desvanecen por los bordes derecho/inferior con máscara compuesta.
- (2026-11-29) Banner = **placa de circuito detallada** guiada por `Imagenes/extra/Ejemplo.jpg` y `ejemplo2.jpg` (PCB vertical: chip pequeño al centro, haces de pistas paralelas con giros a 45°, componentes y serigrafía, y rayos eléctricos dentados que corren por las pistas). Generador procedural en `src/lib/pcb.ts` (`generatePCB(cw, ch)`: haces desde el chip en 8 direcciones + ramas + pistas sueltas + ~170 componentes + chip con rejilla de contactos + viñeta; devuelve canvas y las pistas). Escritorio (`Shatter.tsx`): el canvas 2048 px es la textura (`MeshBasicMaterial`, sin luces) de una rejilla de baldosas planas 14×N que se rompen; `Bolts` dibuja 14 rayos (LineSegments + Points aditivos, parpadeo cada ~60 ms) a lo largo de las pistas. Móvil/vertical 9:16 (`Banner.tsx`): la misma placa en canvas 780×1688 → blob URL como fondo de las dos mitades (`--board`), más 12 rayos SVG animados con `stroke-dasharray` (`.bolt`). Ajustes de sutileza: alfas y conteos en `pcb.ts` (ramas 38, sueltas 40, componentes 170). El reloj de inactividad (8 s) arranca cuando el muro está listo (`ready`). Los ejemplos originales son material de referencia de Yohaldo; no se publican (solo se usó el estilo).
- Hover (corrección): sin retraso; relleno ~950 ms (`.btn::before`) y 900 ms (resto) con curva `cubic-bezier(0.4,0.1,0.3,1)` que arranca de inmediato; el color del texto cambia en 500 ms sin delay.
- (2026-11-29) Retoque final del banner: el **logo es el procesador** (no hay chip dibujado: solo un encapsulado tenue —contorno y patas— alrededor del emblema, `generatePCB(cw, ch, chipPx)` con chipPx 170 en escritorio y 150 en móvil para igualar el tamaño del emblema; el emblema queda exactamente en el centro y el texto cuelga debajo con posición absoluta). Placa más sutil y menos centrada: haces principales más finos (4–11 pistas), 26 ramas, 70 pistas sueltas repartidas por toda la pantalla, 100 componentes, alfas bajos (0.26 base).
- (2026-11-29) Más complejidad en la placa (`pcb.ts`), sin subir el brillo: planos de cobre biselados con relieve (sombra oscura + borde claro), sombra bajo cada pista, 8 haces principales de 6–16 pistas, 64 ramas, 130 pistas sueltas, 300 componentes (QFP con patas en 4 lados, CI, filas SMD, conectores con agujeros, condensadores, resistencias, puntos de prueba) con designadores tenues (R12, C7…) y vías de cosido a lo largo de algunas pistas.
- (2026-11-29) **Banner = pantalla negra** (decisión final de Yohaldo): ya no se dibuja la placa; las pistas (`generatePCB(cw, ch, chipPx, draw=false)`) son trayectorias invisibles y solo se ven 44 pequeños parpadeos (escritorio, `Bolts` en `Shatter.tsx`) o 34 polilíneas SVG cortas con parpadeo (móvil, `.bolt`). Fondo y baldosas `#040407`. **Secuencia de entrada**: 0–0,7 s oscuridad total; parpadeos aparecen con fundido; a los 2 s aparece el logo (reveal-logo) y a los 2,9 s el texto "¿Construyamos algo?" (reveal-text). Logo y texto vuelven a ir juntos y centrados (el logo ya no se alinea con ningún chip). Con animaciones apagadas no hay banner.


## Esqueleto completo (2026-11-29)
Secciones: Inicio, Experiencia, Skills, **Proyectos** (`Projects.tsx`, datos en `src/data/projects.ts`), **Contacto** (`Contact.tsx`, con pie de página). Bandera de español = **Perú** (`FlagES` en `icons.tsx`). `PINNED_REPOS` en `config.ts` para elegir repos. Despliegue: `vercel.json`/`netlify.toml`, `.env` (`VITE_SITE_URL`), `public/robots.txt`. **Lee `CONTENIDO.md`: lista exacta de lo que es ejemplo (⚠️) y lo que Yohaldo debe aportar.**

## Cómo retomar (cierre del 2026-11-29)
Estado (2026-11-30): todo comiteado y subido (`main` = `origin/main`), árbol limpio, **e2e 117/117 y seguridad 52/52**, ningún proceso en segundo plano al cerrar (dev/preview detenidos).
1. `cd` al proyecto y `pnpm install` (solo si cambian dependencias; pnpm aplica la política de antigüedad de 7 días).
2. `pnpm dev` → http://localhost:5173 (usa `?banner` para ver el banner y la terminal emergente; el banner sale una vez por semana y la terminal una vez por pestaña).
3. Para probar: `pnpm build && pnpm preview --port 4173` y luego `node tests/e2e.mjs` / `node tests/security.mjs` (necesitan `playwright-core` y un Chromium: `CHROMIUM_PATH=...`; enlazar `playwright-core` en `node_modules` temporalmente y quitarlo después). Los tests con esperas por tiempo pueden fallar en máquinas lentas con WebGL por software.
4. Al terminar, parar servidores con `fuser -k 5173/tcp 4173/tcp` (no usar `pkill -f` con patrones que aparezcan en el propio comando).
5. **Siguiente trabajo:** rellenar contenido real con Yohaldo siguiendo `CONTENIDO.md` (proyectos con capturas, textos ⚠️ de Contacto/certificados/Procetradi, repos de `PINNED_REPOS`, revisión del alemán) → elegir hosting/dominio y desplegar (`VITE_CONTACT_EMAIL_B64`, `VITE_SITE_URL`) → Lighthouse/LCP y revisión final del "look de IA".
6. Pendiente de verificar visualmente: Proyectos/Contacto en móvil y en modo día (solo hay comprobaciones automáticas), rendimiento real con GPU de banner/halos/ondas.

## Subventana de proyectos (2026-11-30)
`Projects.tsx` + `ProjectWindow.tsx` (`<dialog>` modal con `data-lenis-prevent`; iframe con `sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"`, `referrerPolicy="no-referrer"`, aviso a los 12 s). Proyectos reales de Yohaldo: Yurstore (embed), Vokal y Portfolio (sin desplegar). CSP ampliado con `frame-src https://yurstore.vercel.app` (vercel.json y public/_headers). Tests e2e: 111/111; seguridad 52/52 (el error React #418 de Yurstore se filtra del test: es del sitio incrustado). El navegador debe poder llegar a yurstore.vercel.app para ver la ventana en vivo.
- (2026-11-30) Tarjeta del Portfolio: `self: true` → no abre subventana, llama a `scrollToTop()` (`src/lib/scroll.ts`, compartido con el dragón del menú). Vokal: tecnologías y 5 puntos técnicos desde lo que pegó Yohaldo (`projects.items[].points`, mostrados en la ventana de estado); Yurstore: stack desde su README.
- (2026-11-30) Yurstore: barra de lenguajes (`langs` en projects.ts, estilo GitHub) con los porcentajes que dio Yohaldo. Estado final: e2e 113/113, seguridad 52/52.
- (2026-11-30) Portadas de proyectos en public/projects/*.webp; Vokal con reparto equilibrado de lenguajes. La prueba 'Portfolio sube al inicio' falló una vez por tiempo (scroll suave lento con WebGL por software): espera subida a 3,5 s.
- (2026-11-30) Banner al romper: la frase pasa a **¡CONSTRUYAMOS ALGO!** (decisión final de Yohaldo; en: LET'S BUILD SOMETHING!, de: LASS UNS ETWAS BAUEN!; clave `banner.go`), en mayúsculas, centrada **sobre el logo**, con cada letra torcida al azar (rotación/desplazamiento/escala distintos en cada clic, calculados en `Banner.tsx` al romper) y animación de golpe (`slam-in`, `letter-hit`, `logo-hit` en index.css); el contenido se desvanece a ~1,05 s. La versión móvil espera 1,5 s antes de cerrar.
- Puertos: el servidor de desarrollo de Vite usa 5173 y, si está ocupado, salta al siguiente (5174, 5175…): pasaba porque había varios `pnpm dev` abiertos a la vez. Vista previa: 4173 (con `--strictPort` falla en vez de cambiar). Arrancar con `pnpm exec vite --port 5173 --strictPort` para no tener sorpresas.
- Vokal: https://github.com/Yukimaed27/Vokal responde 404 (repo privado o con otro nombre) → no se enlaza el botón "Código". Yurstore: repo privado. 
- (2026-11-30) Tecnologías clicables: `src/data/docs.ts` (URLs oficiales), `src/data/icons.ts` (logos con color de marca + `toneOf`), `components/Logo.tsx` y `TechTag.tsx`; usadas en Skills (chips) y Proyectos (tarjetas y subventana de estado). i18n `skills.docsOf`.

## Resumen de la sesión 2026-11-30
Hecho: subventana de proyectos (Yurstore en vivo; Vokal con estado y puntos técnicos; Portfolio que solo sube al inicio), portadas, barras de lenguajes, tecnologías clicables a su documentación y con logos a color, banner con frase **¡CONSTRUYAMOS ALGO!** torcida letra a letra sobre el logo, puertos fijos (5173 dev / 4173 preview).
Pendiente (ver `CONTENIDO.md`): repos (Vokal 404 = privado; Yurstore privado), textos ⚠️ escritos por Claude, revisión del alemán, hosting/dominio y variables (`VITE_CONTACT_EMAIL_B64`, `VITE_SITE_URL`), Lighthouse/LCP, revisión final del "look de IA", Proyectos/Contacto en móvil y modo día con ojos humanos.
- (2026-12-01) Contacto: el botón de CV se reemplazó por **Discord · Yukastael** (copia el nick con aviso accesible `aria-live`; `DISCORD_NICK` en config). Texto de Contacto actualizado en es/en/de para mencionar Discord. Tests: contacto sigue con 4 botones (correo, LinkedIn, GitHub, Discord) y sin enlaces de descarga.

## Cambios 2026-12-01
- **Menú sin `#`**: los enlaces del menú llaman `scrollToSection(id)` (`src/lib/scroll.ts`), que usa la instancia de Lenis (registrada con `setLenis` desde `useSmoothScroll`) para un solo scroll suave; la URL queda limpia (`history.replaceState`). Ctrl/Cmd/Shift/clic medio mantienen el comportamiento normal. Se quitó `anchors: true` de Lenis. Dragón del menú y tarjeta del Portfolio usan lo mismo.
- **404 (dragón dormido)**: `NotFound.tsx` se renderiza desde `main.tsx` para cualquier ruta distinta de `/` e `/index.html`; no refleja ruta ni consulta; `noindex`; imagen `public/brand/dragon-sleep.webp` (de `Imagenes/Imagenes pedidas/Dragón neón dormido en espiral.png`), siempre en oscuro, con respiración y "z" flotantes (quietas con animaciones apagadas). `vite.config.ts` copia `dist/index.html` → `dist/404.html` para que Vercel/Netlify respondan **estado 404 real**; `vite preview`/dev responden 200 (fallback SPA) pero muestran la misma página.
- **Rendimiento (medido con Chromium por software, solo valores relativos)**: lo que más pesa en el Inicio son los dos halos animados (~3–12 fps según la corrida; mucho ruido); ondas SVG ≈ 2 fps, cursor ≈ 0. Se redujo el tamaño de los halos (46vw×48vh), `contain: strict`, se quitó el `filter` del modo día y se detuvo la animación flotante del dragón. Si en una GPU real aún se siente pesado: bajar a un solo halo o apagarlos con el interruptor de animaciones.
- **Experiencia (2026-12-01, versión final)**: diseño original (Procetradi a la izquierda, pasos a la derecha, debajo otros trabajos / educación / CV) pero **todo dentro de la escena fija**, que ahora mide lo que mide su contenido (~710 px) en vez de una pantalla vacía, y se centra en la ventana; recorrido de scroll = 30 svh por paso (`STEP` en `Experience.tsx`; altura de pista medida con JS). La sección pasó de ~3780 px a ~1850 px y no queda espacio vacío bajo la escena. Móvil/animaciones apagadas: lista normal sin fijar.
- **404 rediseñado**: barra tipo terminal, rejilla tenue, dragón con anillos que giran, etiqueta `ERR_ROUTE_NOT_FOUND` + insignia 404 pequeña, título en Michroma, mini terminal (`notfound.term` en i18n), botón y pista; encuadra sin scroll en 1440×900, 1280×720 y 390×780.
- (2026-12-01) Nueva sección **Del día** (`Daily.tsx`, `data/daily.ts`; 6.ª sección del menú, entre Inicio y Experiencia; ver CONTENIDO.md §11) y **favicon** nuevo (Y con dragón). Tests e2e: bloque [Del día] y menú con 6 enlaces.
- (2026-12-01) **Encuadre**: Del día y Proyectos miden ≥100 svh con el contenido centrado (mismo aire arriba y abajo al llegar desde el menú); tarjetas de proyecto más bajas (portada 2,2:1, menos espacio bajo el título). Inicio: más separación entre el nombre y la terminal (`.home__row` margin-top clamp(1.8rem, 6.5svh, 3.6rem)); sigue cabiendo en 1 pantalla.
- (2026-12-01) **Noticias automáticas** en Del día: ver CONTENIDO.md §11. Archivos: `scripts/fetch-daily.mjs`, `.github/workflows/daily-feed.yml`, `public/daily-feed.json`, `src/data/feed.ts` (validación), `Daily.tsx`. Tests: noticia del día, "Ver otra", archivo hostil (javascript:/data:/HTML) sin ejecución, archivo viejo → respaldo.
- (2026-12-01) **URL estricta**: `main.tsx` solo abre el portfolio con ruta `/` o `/index.html` y, como mucho, el parámetro `?banner` sin valor; cualquier otra consulta (`/?loquesea`, `?banner=x`, `?a=1`) muestra el 404. Si se necesita otro parámetro en el futuro, añadirlo a `ALLOWED_QUERY`. El `#hash` no se valida (nunca llega al servidor).
- (2026-12-01) **Experiencia: fijado centrado**: antes la escena se fijaba a 24 px del borde superior (`Math.min(24, …)`), así que a media pantalla seguía subiendo y luego saltaba; ahora `top = max(16, (alto de ventana − alto de escena)/2)`. Espacios verticales compactados: escena de ~600 px (antes ~807), cabe en 720/768/900 px de alto. Test que mide el punto de fijado y que la escena cabe.
- (2026-12-02) **Inicio**: se quitó la fila de 4 botones; `Home.tsx` ahora tiene `.home__side` (foto + `.home__links` con LinkedIn y GitHub). Terminal más grande (`.home__row` max 1200 px, columna 1fr, letra `clamp(0.8rem, min(1.45vw, 2.15svh), 1.05rem)`), cabe en 1 pantalla (verificado 1280×720, 1366×768, 1440×900, 1920×1080). **Modo claro**: se eliminó la terminal oscura; `.term` e `.intro__win` usan el fondo lavanda (`--surface` + transparencia) como `.daily__card`. Tests actualizados (el CV ya no está en Inicio).
- (2026-12-02) **Inicio, ajuste fino**: bloque (título + terminal) más a la izquierda (`.home` padding-left clamp(20px, 3.4vw, 56px)); más aire título↔terminal y terminal↔foto; foto y enlaces con más campo (`.home__side` hasta 340 px); terminal más alta (`min-height: min(62svh, 600px)`, texto arriba —no centrado— para que al escribirse no salte; interlineado/márgenes menores si la ventana mide ≤840 px). Verificado que el Inicio cabe en 1280×720, 1280×800, 1366×768, 1440×900 y 1920×1080.
- (2026-12-02) **El robot de noticias ya funciona en GitHub**: la Action `daily-feed` corrió sola y subió el commit `chore: noticias del día` (autor `daily-feed[bot]`, actualiza `public/daily-feed.json`). Consecuencia práctica: **antes de hacer `git push`, hacer `git pull --rebase origin main`** (el remoto puede tener un commit nuevo del robot).

## 2026-12-28 — Vokal en línea
Vokal ya está desplegada en https://vokal.yolonewg.workers.dev: `embed`+`demo` en `projects.ts`, origen añadido a `frame-src` (vercel.json y public/_headers), pruebas e2e actualizadas (3 tarjetas en vivo). **PENDIENTE EN VOKAL (Yohaldo):** su Worker responde `X-Frame-Options: DENY` y `frame-ancestors 'none'`, por lo que la subventana sale en blanco. Hay que quitar `X-Frame-Options` y poner `frame-ancestors 'self' https://<dominio del portfolio> http://localhost:5173`. Repo de Vokal privado: sin botón de código.
(2026-12-28) `packageManager` subido a pnpm@12.30.1: `pnpm audit` avisó de un fallo crítico en pnpm >=12.0 <12.10 (GHSA-jg5c-8mvg-5wph). Pruebas: e2e 144/144, seguridad 52/52.
(2026-12-28, 2) Banner: frase `¿Construimos algo?` → `¡HAGÁMOSLO!` (en: LET'S DO IT!, de: MACHEN WIR'S!) — sustituye a "Construyamos algo" por petición expresa de Yohaldo. Estela cibernética del mouse (`Trail` en `Shatter.tsx`): sigue el puntero ajustado a rejilla, en ángulos rectos, con nodos brillantes, se apaga en 2,2 s (solo escritorio; en táctil no hay estela). Secciones: `SECTIONS` = home, projects, experience, skills, daily, contact (Del día pasó al final, Proyectos arriba). Vokal: `external: true` → la tarjeta abre su URL en pestaña nueva (su servidor prohíbe iframes); se revirtió el `frame-src` de Vokal. Revisión móvil 320/360/390/768/740×360: sin desbordes horizontales.
(2026-12-28, 3) **Del día = curiosidades** (lenguajes, bases de datos, historia): 22 entradas en `src/data/daily.ts` + `daily.items` (es/en/de), categorías `language|database|history`. Se **eliminó el robot de noticias** (feed.ts, scripts/fetch-daily.mjs, workflow daily-feed, public/daily-feed.json): por decisión de Yohaldo ya no hay noticias automáticas. Los enlaces pasan por `safeUrl` (solo https y caracteres simples: codificar `(`, `)`, `!`, `,` como %28 %29 %21 %2C). e2e 144/144.
(2026-12-28, 4) **Banner: efectos rehechos** (petición de Yohaldo: lo anterior —parpadeos automáticos y estela— "feo"; se conservan texto, logo y el muro de baldosas que se rompe). Nuevo `src/components/CircuitField.tsx` (canvas 2D, constantes de radio/densidad/velocidad/colores al inicio): placa oculta con pistas H/V/45° sobre cuadrícula y nodos (círculo, cuadrado, hexágono, chip con pines); el mouse/dedo es una linterna: las pistas cercanas se dibujan desde el cursor y se apagan poco a poco; por ellas viajan cargas con estela; al llegar a un nodo destella; el clic lanza una onda que enciende todo lo que toca (la lanza `Banner` vía la prop `impact`). Colores neón (cian, magenta, violeta, lima, ámbar) con mezcla aditiva sobre `#05070d`. Dos canvas: placa en reposo (pintada una vez) y efectos (se salta el fotograma si no hay nada activo). `prefers-reduced-motion`: solo placa fija. Funciona en la versión ligera de móvil (sustituyó a los rayos SVG). Se eliminaron `Bolts`/`Trail` de `Shatter.tsx`, `src/lib/pcb.ts` y el CSS `.bolt`. Medido: ~2,5–6 ms de JS por fotograma; los FPS bajos en las pruebas son del rasterizado por CPU sin GPU. e2e 147/147, seguridad 52/52.
(2026-12-28, 5) **Banner más sutil y ligero**: paleta de la web (violeta `#9a86ff`, azul `#4d8dff`, índigo, cian suave, lavanda), intensidad general `GLOW` en `CircuitField.tsx`, menos pistas/cargas y onda con recorte por caja. **Se eliminó el muro 3D** (`Shatter.tsx`, Three.js y @react-three/fiber): sus baldosas eran del mismo color que el fondo (invisibles) y solo gastaban GPU al romper (el lag que notó Yohaldo). Ahora al romper: onda + texto "¡HAGÁMOSLO!" y el banner se desvanece por CSS (`banner-out`, 1,5 s); el bucle del canvas se detiene a los 1,8 s. La etiqueta "Three.js" del Portfolio pasó a "Canvas". Las menciones antiguas de Three.js/R3F en este archivo (fases 3 y avisos) son históricas.
