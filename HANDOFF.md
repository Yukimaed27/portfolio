# HANDOFF — contexto para continuar el portfolio

Última actualización: 2026-11-29. Lee primero `BRIEF.md` (decisiones de Yohaldo: lo "Decidido" no se discute; lo "Propuesta" se puede ajustar explicando por qué). Este archivo dice **qué está hecho, cómo está hecho y por dónde seguir**.

## Qué es
Portfolio personal de Yohaldo Vega (fullstack, 10.º ciclo de Ingeniería de Software). Sitio estático en **Vite + React + TypeScript**, en español, inglés y alemán, noche/día, con animaciones que se pueden apagar. Estilo sobrio, minimalista y elegante, sin "look de IA" (sin degradados morados, sin emojis como iconos, líneas de 1 px, un solo acento por zona).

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
pnpm lint             # oxlint (quedan 5 avisos de "only-export-components", inofensivos)
```
**Pruebas end-to-end** (`tests/e2e.mjs`, 97 comprobaciones: banner, terminal emergente, idiomas, menú, tema, experiencia, skills, móvil) y de **seguridad** (`tests/security.mjs`): necesitan `playwright-core` y un Chromium. Se corrieron con `playwright-core` instalado fuera del proyecto y `CHROMIUM_PATH` apuntando al Chromium de `~/.cache/ms-playwright`. Con `pnpm build` y `pnpm preview --port 4173` levantado: `node tests/e2e.mjs` y `node tests/security.mjs` (enlazar `playwright-core` en `node_modules` temporalmente o instalarlo con `pnpm add -D playwright-core`). Para ver la página mientras se diseña se tomaron capturas con el mismo Chromium (noche, día, móvil 390 px).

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
    Skills.tsx · icons.tsx
public/cv/                # CV-Yohaldo-Vega-Quinto-{ES,EN,DE}.pdf (versión web: sin teléfono)
public/favicon.svg
Docs/                     # copias de los CV originales
Certificados/             # originales (PDF/PNG/JPG), fuera de git; los publicados están en public/certs/*.webp
Imagenes/                 # (vacía)
tests/{e2e,security}.mjs
vercel.json · public/_headers   # encabezados de seguridad
```
Tokens: noche `#0B0C0E` fondo / `#14161A` superficie / texto `#E8EAED`; día `#F5F5F3` / `#FFFFFF` / `#0E0F12`; azul `#3B7DDD`/`#2B63B8`, verde `#34C47C`/`#1F8F5B`, rojo `#E5484D`/`#C2353A` (rojo solo para cuenta regresiva y alertas). Tipografías fijas: **Geist** (texto/títulos) y **JetBrains Mono** (terminal y detalles).

## Estado por fase (brief)
| Fase | Estado | Notas |
|---|---|---|
| 1 Base | Hecha | Vite/React/TS, tokens, i18n (es/en/de, detección del navegador, otro idioma → inglés, se recuerda), tema, animaciones, menú. |
| 2 Inicio + terminal emergente | Hecha | **Flujo (decidido por Yohaldo):** banner/muro → se rompe → aparece SOLA una terminal como ventana emergente (`IntroTerminal.tsx`) → al terminar su secuencia se cierra y recién entonces aparece la página (`.page.is-hidden` + `inert` mientras tanto). La terminal tiene barra de título con controles, pestañas, arranque con `[ OK ]`, "último acceso" con fecha localizada, `whoami` / `cat sobre-mi.txt` / `./contacto`, línea final "Abriendo portfolio…", barra de estado con progreso %, cursor con brillo, barrido de luz y esquinas. Se salta con el botón o Esc. Se repite en cada visita (con el banner solo 1 vez/semana) pero **no se repite al recargar en la misma pestaña** (`sessionStorage.introDone`; `?banner` lo fuerza). Con animaciones apagadas no hay ventana. La terminal "About me" de la página (`Terminal.tsx`, prop `instant`) queda ya escrita, con `./contacto` como botón. Detalle previo: | Terminal que se escribe sola **carácter por carácter** con cursor parpadeante, botón "saltar terminal", texto completo para lectores de pantalla, `./contacto` pasa a botón al terminar; rol que rota Backend/Fullstack; botones LinkedIn/GitHub/Correo/CV con relleno diagonal al hover. Toque futurista: marco con esquinas, cuadrícula tenue, barrido de luz, punto de estado `tty/01`. Al cambiar de idioma se muestra el texto completo sin reescribir. |
| 3 Banner | Hecha | Pared 3D de fragmentos con púas (Three.js + R3F, `Shatter.tsx`, carga diferida). Se rompe desde el punto del clic con click/scroll/toque/tecla; a los 8 s sin reacción sale "¿Estás ahí?" y cuenta 5 s en rojo y se rompe solo. Una vez por semana (`localStorage.bannerBrokenAt`). `?banner` en la URL lo fuerza. Con animaciones apagadas no hay banner. Móvil: versión ligera CSS (dos mitades), sin 3D. Al romperse (`onBreak` → `broken`) se monta `IntroTerminal`. |
| 4 Experiencia | Hecha | Procetradi destacado en sección fija (sticky) con 4 pasos según scroll y cifra 35 % que cuenta; otros dos trabajos, educación y 3 descargas de CV. En móvil/animaciones apagadas es lista normal. |
| 5 Skills | Construida, faltan datos | Tecnologías por grupo con icono (siglas de texto cuando no hay icono libre: C#, SQL Server, API…), 6 certificados con visor `<dialog>`, repos de GitHub agrupados por lenguaje. |
| 6 Pulido de movimiento | Parcial | Hecho: hover diagonal de botones, revelado de titulares por líneas, Lenis. **Falta**: cursor de terminal en todo el portfolio (se omite en móvil), distorsión de tarjetas estilo Lusion (solo Proyectos/certificados). |
| 7 Móvil, accesibilidad, rendimiento | Parcial | Hecho: diseño móvil, teclado en menú/desplegables, `inert`, etiquetas ARIA, contraste revisado. **Falta**: medir LCP (<2,5 s en móvil), fondo 3D discreto estático/ligero en móvil, revisión con Impeccable del "look de IA", Lighthouse. |
| 8 Proyectos y despliegue | Pendiente | Proyectos y Contacto son esqueleto ("En construcción"). Despliegue en Vercel o Netlify con `pnpm install --frozen-lockfile` y la variable `VITE_CONTACT_EMAIL_B64`. |

## Seguridad (hecho y probado)
`node tests/security.mjs` (52 comprobaciones, todas OK): análisis estático (sin sourcemaps, sin secretos, sin `innerHTML`/`eval`, `.env.local` fuera de git, lockfile sin git/tarballs y con hashes, `pnpm audit` limpio), **XSS con datos hostiles** de la API de GitHub y con la caché de `sessionStorage` envenenada, manipulación de `localStorage`/query/hash, enlaces `noopener noreferrer`, sin handlers inline/iframes/forms/cookies, **CSP estricto con 0 violaciones** en un recorrido completo, clickjacking bloqueado, solo se contacta al propio sitio y a `api.github.com`, y 150 acciones rápidas (fuzz) sin errores.
Fallos reales que se encontraron y corrigieron: (1) `useRepos` usaba `html_url` sin validar → ahora `sanitizeRepos()` solo admite `https://github.com/usuario/repo`, limita longitudes y valida la caché; (2) `bannerBrokenAt` con fecha futura dejaba el banner desactivado → se exige `0 < fecha ≤ ahora`; (3) `openMail` valida el correo decodificado y no rompe con base64 mal formado; (4) las fuentes se inlineaban como `data:` y el CSP las bloqueaba → `build.assetsInlineLimit: 0`.
Encabezados en `vercel.json` y `public/_headers` (Netlify) — **mantener sincronizados**; `vite.config.ts` lee `vercel.json` para servirlos en `pnpm preview`. CSP: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'` (necesario por `style=` de React), `connect-src` solo `api.github.com`, `frame-ancestors 'none'`, además HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP. Si se añade un servicio externo (fuentes, analytics…) hay que ampliar el CSP y volver a correr las pruebas.

## Pendientes y decisiones abiertas (preguntar a Yohaldo)
1. ~~Imágenes de certificados~~ **Resuelto (2026-11-28)**: los 6 originales de `Certificados/` se convirtieron a `public/certs/<id>.webp` (PDF → 1.ª página a 110 dpi; PNG/JPG → 1600 px, calidad 82) con ids `sql-uni`, `python-312`, `icpna-intermedio`, `utp-top`, `claude-day`, `todocode-algoritmos`. Pendiente solo comprobar el visor en navegador y repetir e2e/seguridad.
2. **Disposición de Skills**: hoy apilado (tecnologías, certificados, repos). El brief dice "uno junto a otro": ¿pestañas, tres columnas o apilado?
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
