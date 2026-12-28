# Brief de desarrollo: portfolio de Yohaldo Vega (para Claude Code)

26 nov 2026 · Yohaldo Edmundo Vega Quinto

## Resumen y objetivo

Portfolio personal de Yohaldo Vega, desarrollador fullstack, bachiller en Ingeniería de Software, pensado para impresionar a reclutadores y equipos técnicos en los primeros segundos y demostrar su versatilidad. Este documento no contiene código: es la guía completa para construirlo con Claude Code. Lo marcado como "Decidido" lo definió Yohaldo; lo marcado como "Propuesta" se puede ajustar.

- **Identidad:** Fullstack con perfil versátil (web, backend, videojuegos y móvil).
- **Impresión buscada:** sobrio, minimalista, delicado y elegante, con espíritu Apple sin copiarlo, y sin el aspecto genérico de una página hecha por IA.
- **Referencias:** lusion.co/about para el movimiento y los efectos de cursor, y un portfolio de terminal que se escribe solo, visto en las reseñas de TodoCode.
- **Idiomas y dispositivos:** español, inglés y alemán; computadora y móvil (versión simplificada).

## Stack y arquitectura (aprobado)

Sitio estático en Vite, React y TypeScript, con efectos 3D cargados solo cuando hacen falta. Yohaldo ya maneja React, así que puede mantenerlo él mismo.

| Necesidad | Propuesta | Por qué |
|---|---|---|
| Base | Vite + React + TypeScript | Rápido, conocido y fácil de desplegar como sitio estático |
| Estilos | CSS moderno con variables de diseño (tokens) | Control total del look, sin kits de componentes genéricos |
| Animación | GSAP con ScrollTrigger y Lenis | Scroll suave, revelado de titulares, curvas finas |
| 3D y ruptura del banner | Canvas 2D (antes Three.js; se eliminó por no verse y pesar) | Fragmentos con púas, fondo 3D discreto y distorsión en tarjetas |
| Idiomas | i18next | Español, inglés y alemán, con detección del navegador |
| GitHub | API pública de GitHub, usuario Yukimaed27 | Lista de repositorios públicos siempre al día |
| Despliegue | Vercel o Netlify, repo en GitHub | Gratis, con vista previa por rama |

- **Alternativa:** Astro con islas de React si luego se prioriza el SEO sobre la interactividad.
- **Rendimiento:** el 3D y los efectos pesados se cargan después del primer pintado y se omiten o se reducen en móvil. Meta: LCP menor a 2,5 s en móvil.
- **Datos:** textos, tecnologías, certificados y experiencia viven en archivos de datos por idioma, no escritos dentro de los componentes.

## Recorrido de la experiencia

El portfolio abre con un banner a pantalla completa que se rompe y deja paso a la terminal; solo después aparece el resto del contenido.

Quien ya vio la ruptura esa semana entra directo a la terminal. Sin reacción, a los 8 segundos aparece "¿Estás ahí?" y una cuenta de 5 segundos rompe el banner solo; con un click, scroll o toque se rompe al instante.

## Secciones y navegación

**Decidido:** el menú va en vertical, en el borde izquierdo, a diferencia de casi todas las webs, que lo ponen arriba. Abajo del todo, juntos, van el selector de idioma con banderas, el interruptor de animaciones y el modo noche/día.

| Sección | Contenido | Estado |
|---|---|---|
| Inicio | Terminal que se escribe sola ("About me"), nombre, rol que rota entre Backend y Fullstack, botones a LinkedIn, GitHub, correo y CV | Listo para construir |
| Experiencia | CV inmersivo: Procetradi destacado y los otros dos trabajos en pequeño; botón para descargar el PDF en español, inglés y alemán | Diseño de la inmersión por definir |
| Skills | Una sola sección con tecnologías, certificados y repos de GitHub, uno junto a otro y agrupados por tipo | Contenido listo |
| Proyectos | Tarjetas con distorsión del cursor | Faltan los proyectos |
| Contacto | Correo solo como botón, LinkedIn y GitHub | Listo para construir |

- **Redes:** solo LinkedIn y GitHub. El teléfono no se muestra y el correo nunca aparece como texto, solo como botón.

## Comportamientos globales

Todo lo siguiente está decidido por Yohaldo, salvo lo marcado como propuesta.

- **Cursor:** estilo terminal en todo el portfolio; se omite en móvil. En las tarjetas el cursor de terminal se mantiene y la distorsión aparece como efecto sobre la tarjeta, no como reemplazo.
- **Idioma:** por defecto el del navegador (español, inglés o alemán; otro idioma cae en inglés, propuesta). Un selector con banderas permite cambiarlo y se recuerda la elección.
- **Tema:** noche y día; por defecto sigue el del dispositivo y se puede cambiar a mano.
- **Animaciones:** un interruptor las activa o desactiva, para quien anda apurado o no las quiere. Con el interruptor apagado, o si el dispositivo pide menos movimiento, todo queda estático.
- **Ruptura del banner:** ocurre una vez por semana por visitante (propuesta técnica: guardar la fecha de la última ruptura en el navegador y comparar contra 7 días). En visitas repetidas esa semana se entra directo a la terminal, que se puede saltar.
- **Inactividad:** a los 8 segundos sin reacción aparece "¿Estás ahí?" con una cuenta regresiva de autodestrucción de 5 segundos; al llegar a cero el banner se rompe solo.
- **Móvil:** versión simplificada, incluido el fondo 3D, que se reduce a una versión estática o muy ligera. La reacción es un toque.
- **Correo:** nunca como texto en la página; solo como botón que abre el cliente de correo. La dirección se arma al hacer clic y viene de una variable de entorno.
- **Accesibilidad (propuesta):** contraste legible en noche y día, navegación por teclado, etiquetas para lectores de pantalla y la animación de escritura de la terminal con el texto completo disponible para quien no la vea.

## Localización: todo en español, inglés y alemán

**Decidido:** al cambiar de idioma cambia absolutamente todo el contenido, no solo el menú. Esto es lo que debe existir en los tres idiomas:

- **Textos de la interfaz:** menú, botones (contacto, descargar CV, saltar terminal), mensajes como "¿Estás ahí?" y la cuenta de autodestrucción, y el interruptor de animaciones y de tema.
- **Contenido:** About me, rol que se escribe solo, títulos de sección, descripción de la experiencia, nombres y descripciones de los certificados y nombres de los grupos de tecnologías.
- **Detalles técnicos:** etiquetas de accesibilidad, título y descripción de la página, formato de fechas y el CV en PDF de cada idioma.
- Se mantienen en su idioma original los nombres propios: tecnologías, instituciones y el título oficial de cada certificado, que se acompaña de una descripción traducida.

**Propuesta de trabajo:** Claude Code escribe primero todo en español en el archivo de datos `es`, genera los de `en` y `de` a partir de ese y Yohaldo los revisa antes de publicar. Ninguna cadena de texto va escrita directamente dentro de un componente.

## Sistema de diseño

Propuesta, por validar. Base negra metálica con tres acentos formales (azul, verde y rojo, los colores que prefiere Yohaldo) y un modo día que conserva la misma identidad.

| Elemento | Modo noche | Modo día | Uso |
|---|---|---|---|
| Fondo | #0B0C0E | #F5F5F3 | Base del sitio |
| Superficie | #14161A | #FFFFFF | Tarjetas, terminal |
| Texto | #E8EAED | #0E0F12 | Texto principal |
| Texto suave | #9AA0A6 | #5B6068 | Detalles |
| Azul | #3B7DDD | #2B63B8 | Acento principal, enlaces, relleno de botones |
| Verde | #34C47C | #1F8F5B | Terminal, prompt, estados activos |
| Rojo | #E5484D | #C2353A | Solo cuenta regresiva y alertas |

- **Tipografía:** una sans con carácter para títulos y texto (por ejemplo Geist o Instrument Sans) y una monoespaciada (por ejemplo JetBrains Mono) solo para la terminal y los detalles técnicos. Elegir y fijar una; no mezclar más.
- **Movimiento:** curvas de salida suave, de 200 a 400 ms para los detalles y de 600 a 1000 ms para las entradas grandes. Nada se anima sin motivo.
- **Botones:** al pasar el cursor, el color rellena desde una esquina, en diagonal y con curva no lineal, hasta más de la mitad del botón; al quitar el cursor, baja por el mismo camino.
- **Tarjetas:** distorsión suave de la imagen o el título bajo el cursor, al estilo de Lusion, pero solo en tarjetas y piezas que lo pidan.
- **Titulares:** se revelan línea por línea al hacer scroll.
- **Para evitar el look de IA:** sin degradados morados, sin emojis como iconos, sin rejillas de tarjetas idénticas con icono arriba, líneas finas de 1 px en vez de sombras pesadas, mucho espacio en blanco y un solo acento por zona.

## Contenido listo para usar

### About me (texto de la terminal)

Se escribe línea por línea en la ventana de terminal, con el prompt en verde, y termina con un botón de contacto. Ampliado a partir del texto de Yohaldo, sin agregar datos nuevos salvo la frase final de apertura a colaborar (confirmada, se queda).

**Español**

```
$ whoami
Yohaldo Vega · Desarrollador Fullstack

$ cat sobre-mi.txt
Soy bachiller en Ingeniería de Software y me mueve una curiosidad constante por aprender de todo un poco. Esa versatilidad es la que me ha permitido desempeñarme como desarrollador fullstack, con experiencia también en videojuegos y aplicaciones móviles.
Me apasionan la tecnología y la resolución de problemas: disfruto convertir ideas complejas en soluciones claras, sólidas y bien cuidadas.
Mis lenguajes favoritos son Java, C++ y C#.
Estoy abierto a nuevas oportunidades y colaboraciones.

$ ./contacto
```

**English**

```
$ whoami
Yohaldo Vega · Fullstack Developer

$ cat about-me.txt
I am a Software Engineering student about to graduate, driven by a constant curiosity to learn a little of everything. That versatility has allowed me to work as a fullstack developer, with additional experience in video games and mobile applications.
I am passionate about technology and problem solving: I enjoy turning complex ideas into clear, solid and carefully crafted solutions.
My favorite languages are Java, C++ and C#.
I am open to new opportunities and collaborations.

$ ./contact
```

**Deutsch**

```
$ whoami
Yohaldo Vega · Fullstack-Entwickler

$ cat ueber-mich.txt
Ich studiere Software Engineering und stehe kurz vor dem Abschluss. Mich treibt die beständige Neugier an, von allem ein wenig zu lernen. Diese Vielseitigkeit hat es mir ermöglicht, als Fullstack-Entwickler zu arbeiten, mit zusätzlicher Erfahrung in Videospielen und mobilen Anwendungen.
Technologie und Problemlösung begeistern mich: Ich verwandle gern komplexe Ideen in klare, solide und sorgfältig gestaltete Lösungen.
Meine Lieblingssprachen sind Java, C++ und C#.
Ich bin offen für neue Möglichkeiten und Zusammenarbeit.

$ ./kontakt
```

### Rol que se escribe solo

Bajo el nombre, la línea de rol se escribe, se repliega y se vuelve a desplegar con otro texto. Los textos que rotan son Backend y Fullstack.

### Tecnologías

Solo el nombre con su icono, sin barras ni porcentajes. Lo más usado y valorado va primero en cada grupo.

| Grupo | Tecnologías |
|---|---|
| Lenguajes | Java, C++, C#, C, Python, JavaScript, TypeScript, PHP, Rust (intermedio), Go (intermedio) |
| Frontend y diseño | HTML5, CSS3, JavaScript, React, Figma |
| Backend y APIs | Node.js, Spring Boot, APIs RESTful, Postman |
| Bases de datos | MySQL, PostgreSQL, SQL Server, MariaDB |
| Herramientas y sistemas | Git, GitHub, Docker, Linux (Linux Mint) |
| Videojuegos y móvil | Desarrollo de videojuegos (C#), desarrollo móvil (nociones) |
| Pruebas | JMeter, Selenium, Gherkin |

### Certificados

Se muestran como tarjetas; al abrir una se ve la imagen del certificado. Las seis imágenes ya fueron entregadas por Yohaldo.

| Certificado | Emisor | Fecha | Horas |
|---|---|---|---|
| SQL – Base de Datos 1 (nota 20) | Universidad Nacional de Ingeniería (UNI) | Mayo 2025 | 16 |
| Curso de Actualización en Python 3.12 (nota 20) | Skill, Red Peruana de Capacitación y Certificación | Jun–Jul 2024 | 56 |
| Programa Intermedio de Inglés | ICPNA | Jul 2024 | |
| Generación TOP, programa de empleabilidad | UTP | | Más de 30 |
| Claude Day – IA aplicada | Data Science Research Perú | 10 oct 2026 | 6 |
| Introducción a los Algoritmos y la Programación | TodoCode Academy | 15 jul 2026 | 3 |

### Experiencia

- **Procetradi (feb–may 2025), Process Engineer Trainee. Destacado.** Solución automatizada con Python y la API de ChatGPT (REST), con validación de la integración y de la consistencia de los datos y control de versiones con Git. Levantamiento de requerimientos y validación de funcionalidades en entornos web con la gerencia, mejorando la administración de la información en un 35 %. Pruebas continuas con despliegue iterativo y retroalimentación del usuario.
- **Saekano Translations (feb 2021 – mar 2022):** encargado de radio y medios de comunicación. En pequeño.
- **Transportes Margarita (nov 2019 – mar 2020):** asistente de atención al cliente. En pequeño.
- **Educación:** Ingeniería de Software, Universidad Tecnológica del Perú, oct 2021 – dic 2026, bachiller (sin «Décimo Superior»).

### Enlaces

- **LinkedIn:** https://www.linkedin.com/in/yohaldo-edmundo-vega-quinto-a03299286/
- **GitHub:** Yukimaed27
- **Correo:** solo como botón, desde la variable de entorno `VITE_CONTACT_EMAIL`. Teléfono: no se muestra.
- **CV en PDF:** la web ofrece las versiones en español, inglés y alemán sin teléfono y solo con el correo (archivos `CV-Yohaldo-Vega-Quinto-ES`, `EN` y `DE`, en `public/cv/`). Decidido.

## Skills y herramientas para Claude Code

Se usan pocas, a propósito: mezclar todas hace que sus reglas choquen. Se instalan en Claude Code en la máquina de Yohaldo; el comando exacto de cada una está en el README de su repositorio y conviene confirmarlo antes de copiarlo.

- **frontend-design (Anthropic):** da dirección estética propia al empezar cada pantalla.
- **Impeccable:** criterio de diseño y control contra el aspecto genérico de IA; sirve para revisar tipografía, espaciado, color y jerarquía.
- **Skills de animación de Emil Kowalski:** curvas, tiempos y detalles de movimiento, para el hover de los botones, el revelado de titulares y la ruptura del banner.
- **Fuera por ahora:** taste-skill (choca con Impeccable) y grill-me (sirve para planificar, no para diseñar).
- **Codex (opcional):** el plugin oficial de OpenAI para Claude Code puede dar una segunda revisión del código; se configura en la máquina de Yohaldo.

## Fases, calidad y pendientes

Orden propuesto de construcción; cada fase se revisa en computadora y móvil antes de pasar a la siguiente.

1. **Base:** repositorio, Vite + React + TypeScript, variables de diseño (colores, tipografía, movimiento), idiomas, tema noche/día y el menú vertical izquierdo con los controles abajo.
2. **Inicio:** terminal que se escribe sola con el About me, nombre y rol que rota entre Backend y Fullstack.
3. **Banner y ruptura:** banner negro metálico, fragmentos con púas, desvanecido, inactividad de 8 s con cuenta de 5 s y regla de una vez por semana.
4. **Experiencia:** CV inmersivo con Procetradi destacado y descarga de PDF por idioma.
5. **Skills:** tecnologías, certificados con visor de imagen y repositorios de GitHub.
6. **Pulido de movimiento:** cursor de terminal, distorsión en tarjetas, hover diagonal de botones y revelado de titulares.
7. **Móvil, accesibilidad y rendimiento:** versión simplificada, teclado, menos movimiento y metas de carga.
8. **Proyectos y despliegue:** cuando estén definidos los proyectos, y publicación en Vercel o Netlify.

### Criterios para dar por buena cada fase

- Se ve igual de cuidada en noche y día, y en computadora y móvil.
- Con las animaciones apagadas todo funciona y se lee.
- Ningún correo ni teléfono aparece como texto en la página ni en el código visible.
- Los tres idiomas cambian todo el contenido, no solo el menú.
- Una revisión con Impeccable no encuentra los rasgos de look de IA listados en el sistema de diseño.

### Pendientes

- [ ] Proyectos: elegir los repositorios que se mostrarán y su descripción. Se construye primero sin esta sección y se agrega después.
- [ ] Diseño detallado de la experiencia inmersiva del CV.
- [ ] CV en inglés y alemán: generados, falta revisar la traducción del alemán.
- [ ] Validar la tipografía propuesta; el stack ya está aprobado.
- [ ] Revisar las traducciones al inglés y al alemán de todo el contenido, no solo del About me.
- [x] Frase final "Estoy abierto a nuevas oportunidades y colaboraciones": confirmada, se queda.
- [ ] Elegir los portfolios favoritos de las reseñas de TodoCode, para afinar el diseño.

## Prompt inicial para Claude Code

Vamos a construir mi portfolio personal. Lee BRIEF.md completo antes de escribir código: contiene todas las decisiones de diseño, comportamiento y contenido.

Reglas:
- Sigue las fases en orden y no avances a la siguiente sin mostrarme la anterior funcionando.
- Lo marcado como "Decidido" no se discute; lo marcado como "Propuesta" puedes ajustarlo si explicas por qué.
- Usa las skills instaladas: frontend-design para la dirección estética, Impeccable para revisar que no parezca hecho por IA, y las de Emil Kowalski para el movimiento.
- Los textos, tecnologías, certificados y experiencia van en archivos de datos por idioma (es, en, de), no escritos dentro de los componentes.
- El correo nunca aparece como texto: solo como botón, con la dirección tomada de una variable de entorno.
- Todo debe funcionar con las animaciones apagadas y en móvil.

Empieza por la fase 1 (base) y pregúntame lo que falte antes de decidir por tu cuenta.

## Notas de la fase 1 (estado actual)

- Banderas e iconos de controles en SVG. Para inglés se usa la bandera de EE. UU.
- Enlaces en `src/config.ts`; correo en `.env.local` como `VITE_CONTACT_EMAIL_B64` (base64, se decodifica al hacer clic), así no aparece en claro ni en la página ni en el código publicado.
- Gestor de paquetes: **pnpm** (campo `packageManager` fijado, `engine-strict`). Seguridad en `pnpm-workspace.yaml`: `minimumReleaseAge` de 7 días, `blockExoticSubdeps` y scripts de instalación bloqueados salvo aprobación. Usar siempre `pnpm install --frozen-lockfile` en CI y despliegue; no usar npm ni yarn.
- Fases 1 a 4 hechas; fase 5 (Skills) construida, pendientes las imágenes de certificados en `public/certs/<id>.webp` (ids: sql-uni, python-312, icpna-intermedio, utp-top, claude-day, todocode-algoritmos).
- Banner: `?banner` en la URL lo fuerza aunque ya se haya visto esa semana (útil para probar). Con animaciones apagadas no hay banner.
- Pruebas: suite end-to-end con Playwright (banner, terminal, idiomas, menú, tema, experiencia, skills, móvil).
- Flujo decidido: muro roto → terminal emergente sola (con secuencia detallada) → al terminar aparece la página. Seguridad: ver `HANDOFF.md` (CSP estricto, validación de datos externos, 52 pruebas).


---
## Notas 2026-11-29 (cambios decididos por Yohaldo durante el desarrollo)
- La identidad pública pasa a ser **Yukastael**; "Yohaldo Vega" solo para lo formal (About me, CV).
- Paleta violeta + azul del emblema (sustituye al verde/azul anterior); tipografía de marca Michroma.
- Banner: frase "¿Construimos algo?" → "¡HAGÁMOSLO!" al romper; muro negro que se rompe; efectos: placa de circuito oculta que se enciende con el cursor (ver HANDOFF).
- Hovers: relleno diagonal desde la esquina inferior derecha hacia la superior izquierda, algo más lentos.
- Home en una sola pantalla; foto violeta y dragón de fondo; ondas animadas (dos); modo día con más carácter.
- Experiencia: logo de Procetradi (blanco de noche, azul de día).
- Bandera de español: Perú. Esqueleto completo (Proyectos y Contacto con ejemplos); el contenido real se aporta después (ver `CONTENIDO.md`).
