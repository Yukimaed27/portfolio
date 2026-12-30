# Portfolio de Yohaldo Vega («Yukastael»)

Portfolio personal estático. Repo: https://github.com/Yukimaed27/portfolio (rama `main`). El usuario habla **español**; responde en español, claro y sin rodeos. Usa pronombres neutros si hace falta referirte a él/ella/elle.

Documentos que ya existen y mandan: `BRIEF.md` (requisitos; lo «Decidido» no se discute, lo «Propuesta» se puede ajustar explicando por qué), `HANDOFF.md` (bitácora por fecha: léela antes de tocar algo viejo), `CONTENIDO.md` (qué texto es real y cuál lo escribió Claude, marcado con ⚠️), `README.md`.

## Reglas del usuario (vigentes siempre)

1. **pnpm siempre** (`pnpm install`, `pnpm dev`, `pnpm build`, `pnpm preview`). Nunca npm ni yarn. `packageManager` fijado (pnpm 12.30.x); política `minimumReleaseAge` de 7 días y `blockExoticSubdeps`: no instalar paquetes de menos de 7 días ni saltarse esas políticas.
2. **El correo jamás aparece como texto en la web**: solo un botón que llama a `openMail()` con `VITE_CONTACT_EMAIL_B64` (base64, en `.env.local`, ignorado por git). **El teléfono nunca se muestra.** Redes decididas: LinkedIn, GitHub (`Yukimaed27`) y Discord (`Yukastael`, botón que copia el nick). No añadir Instagram, Telegram ni YouTube.
3. **Todo el contenido en es/en/de** y **ningún texto dentro de componentes**: todo en `src/i18n/{es,en,de}.ts` (es primero; en y de copian la forma `Resources = typeof es`, así que cada clave nueva va en los tres).
4. **Todo debe funcionar con animaciones apagadas y en móvil.** El interruptor pone `data-motion="off"` en `<html>`; también se respeta `prefers-reduced-motion`.
5. **Seguridad**: CSP estricto (`vercel.json` y `public/_headers` deben mantenerse **sincronizados**; `frame-src` solo admite `https://yurstore.vercel.app`), datos externos siempre saneados y validados, enlaces solo https con `target="_blank" rel="noopener noreferrer"` (`safeUrl()` en `src/data/projects.ts`; solo deja pasar caracteres simples: codifica `( ) ! ,` como %28 %29 %21 %2C).
6. **Antes de decir que algo está hecho, compruébalo contra el código o con capturas.** El usuario ya se molestó una vez porque se dio por hecho algo que no estaba. Pregunta cuando dudes: pide y agradece más información.
7. **Cambia solo lo que se pidió.** Si el usuario dice «solo el banner», no toques nada más.

## Flujo de trabajo y cierre de tanda

- Commit con autor `Yohaldo Vega` vía `git -c user.name="Yohaldo Vega" -c user.email=<correo del usuario> commit`, y el mensaje termina con la línea `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. El correo del usuario es **privado**: no lo pongas en documentos del repo ni lo envíes a servicios externos.
- Al terminar cada tanda: **commit + push a `origin/main`**, y **apagar todo** (puertos 5173 dev y 4173 preview libres, sin Chrome de pruebas, quitar el enlace temporal `node_modules/playwright-core`). Cierra solo lo que tú arrancaste, por su PID; no uses `pkill -f` con patrones que coincidan con tu propio comando (ya mató la shell dos veces): usa `fuser -k PUERTO/tcp` o `kill PID`.
- Antes de `git push`: `git pull --rebase origin main` (antes lo tocaba un robot de noticias; ya no existe, pero el hábito evita rechazos). Si el push se cuelga, mátalo y reintenta con `timeout 100 git push`.
- Pruebas (el usuario las espera en verde antes de subir): `pnpm build`, luego con `pnpm preview --port 4173` en marcha: `node tests/e2e.mjs` (≈148 comprobaciones), `node tests/security.mjs` (52) y `pnpm audit`. `playwright-core` no es dependencia del repo: crea un symlink temporal en `node_modules/playwright-core` desde una instalación que lo tenga (por ejemplo la de otro proyecto del usuario en `~/Documentos/Yurstore/Web Page/yurstore-web/node_modules/.pnpm/playwright-core@*/node_modules/playwright-core`) y bórralo al terminar. Chromium está en `~/.cache/ms-playwright/chromium-1243`. Sin GPU, el WebGL/canvas va por software: los FPS medidos son pesimistas y algunas pruebas de tiempo fallan de forma intermitente (sube las esperas antes de «arreglar» código).
- `tests/perf.mjs` mide rendimiento por fase con la CPU frenada (`node tests/perf.mjs 4`).

## Stack

Vite 8 + React 19 + TypeScript, i18next, Lenis (scroll suave; una única instancia registrada en `src/lib/scroll.ts` con `setLenis`), simple-icons (logos a color), fuentes Michroma (marca), Geist y JetBrains Mono. Sin Three.js (se eliminó: el muro 3D del banner era invisible y causaba lag). Lint con oxlint.

## Mapa del código

- `src/App.tsx`: orden de secciones (`SECTIONS` en `SideNav.tsx`: **home, projects, experience, skills, daily, contact**), banner, terminal de arranque y `data-covered` (la página no se pinta mientras el banner la tapa).
- `src/main.tsx`: **URL estricta**: solo `/` o `/index.html`, y como mucho `?banner` sin valor; cualquier otra ruta o query → `NotFound.tsx` (404 del dragón dormido, `noindex`, sin reflejar la ruta). `#hash` no se valida. `vite.config.ts` copia `dist/index.html` a `dist/404.html`.
- Navegación sin `#` en la URL: `scrollToSection(id)` / `scrollToTop()` (`src/lib/scroll.ts`, con `history.replaceState`). El dragón del menú lateral lleva al inicio.
- **Banner** (`Banner.tsx` + `CircuitField.tsx`): fondo `#05070d`; el logo aparece a los 2 s y «¿Construimos algo?» a los 2,9 s; placa de circuito oculta (pistas horizontales, verticales y de 45° sobre cuadrícula, nodos de varias formas); el cursor/dedo es una linterna que dibuja las pistas cercanas, por las que viajan cargas con estela que hacen destellar los nodos; el clic lanza una onda y rompe el banner («¡HAGÁMOSLO!» torcido letra a letra) que se desvanece por CSS. Paleta de la web (violeta, azul, índigo, cian suave, lavanda); `GLOW` regula la intensidad. Móvil: mitades CSS (`.banner--lite`) más el mismo canvas. Reloj de inactividad (8 s + cuenta de 5 s). Con animaciones apagadas no hay banner.
- **Una vez por semana y por visitante** (`src/lib/weekly.ts`): el banner (`localStorage.bannerBrokenAt`) y la terminal de arranque (`IntroTerminal.tsx`, `localStorage.introDoneAt`, anotada al empezar). `?banner` fuerza ambos para probar. Las claves nuevas de `localStorage` hay que añadirlas a la lista permitida de `tests/security.mjs`.
- `Home.tsx` (nombre, rol rotatorio, terminal grande, foto + botones LinkedIn y GitHub), `Projects.tsx` + `ProjectWindow.tsx` (subventana `<dialog>` con iframe `sandbox`; Yurstore en vivo; Vokal con `external: true` → botón que abre `https://vokal.yolonewg.workers.dev` en pestaña nueva porque su servidor prohíbe iframes; el Portfolio con `self: true` solo sube al inicio), `Experience.tsx` (escena fijada centrada con Procetradi + pasos + otros trabajos + educación + CV; solo calcula el scroll si está cerca), `Skills.tsx` (tecnologías con logo de color y enlace a su documentación, certificados, repos de GitHub por lenguaje vía API con validación), `Daily.tsx` («Del día»: 22 curiosidades de lenguajes, bases de datos e historia, en orden fijo pseudoaleatorio por día; sin noticias automáticas), `Contact.tsx`, `Wave.tsx` (ondas SMIL sin filtro; se pausan fuera de pantalla).
- Datos: `src/data/{projects,tech,docs,icons,daily}.ts`, `src/config.ts`; certificados y logos en `public/`; CVs en `public/cv/` (copias de `Docs/`).
- Modo día: fondo `#D9DBEE` (periwinkle); terminales lavanda; dragón de día `public/brand/dragon-day.webp`.

## Decisiones ya tomadas (no reabrir sin que el usuario lo pida)

- Banner: negro, sin muro 3D; solo se rehace el efecto si el usuario lo pide. El texto es «¿Construimos algo?» → «¡HAGÁMOSLO!» (en: «LET'S DO IT!», de: «MACHEN WIR'S!»).
- Del día = curiosidades (sin trucos prácticos, sin noticias). Proyectos va arriba y Del día abajo.
- Hovers: relleno diagonal de la esquina inferior derecha a la superior izquierda, lento y sin retardo.
- 404: dragón dormido, sin mostrar la ruta.
- Perfil: **bachiller** en Ingeniería de Software (UTP, oct 2021 – dic 2026); no «estudiante», sin «10.º ciclo / Décimo Superior»; «con interés en videojuegos y aplicaciones móviles»; Go y Rust como «intermedio».
- Despliegue preparado (`vercel.json`, `netlify.toml`, `.env` con `VITE_SITE_URL=`, `robots.txt`); falta elegir hosting y dominio (recomendación: empezar con el dominio gratis de Vercel o Netlify).

## Pendientes (dependen del usuario)

Elegir hosting y dominio y poner `VITE_CONTACT_EMAIL_B64` y `VITE_SITE_URL` allí; revisar los textos escritos por Claude (⚠️ en `CONTENIDO.md`: Contacto, certificados, pasos de Procetradi, 22 curiosidades) y que un nativo lea el alemán; los PDF de `public/cv/` llevan correo y teléfono en la cabecera (el usuario decidió publicarlos; avisarle si cambia de idea); repos de Vokal y Yurstore privados, sin botón «Código»; verificación visual humana en móvil y con GPU real; Lighthouse/LCP y revisión final del «look de IA».
