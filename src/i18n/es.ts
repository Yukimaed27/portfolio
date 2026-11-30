export type TermLine = { k: 'cmd' | 'out' | 'cta'; t: string }

export type ExpStep = { title: string; text: string; metric?: number }
export type ExpOther = { company: string; role: string; period: string }

const es = {
  meta: { title: 'Yukastael · Desarrollador Fullstack', description: 'Portfolio de Yukastael (Yohaldo Vega), desarrollador fullstack con experiencia en web, backend, videojuegos y móvil.' },
  nav: { top: 'Ir al inicio', open: 'Abrir menú', close: 'Cerrar menú', label: 'Navegación principal', home: 'Inicio', experience: 'Experiencia', skills: 'Skills', projects: 'Proyectos', contact: 'Contacto' },
  controls: {
    language: 'Idioma', animations: 'Animaciones', theme: 'Tema',
    animationsOn: 'Desactivar animaciones', animationsOff: 'Activar animaciones',
    themeToDark: 'Cambiar a modo noche', themeToLight: 'Cambiar a modo día',
  },
  banner: { hint: '¿Construyamos algo?', go: '¡CONSTRUYAMOS ALGO!', idle: '¿Estás ahí?', countdown: 'Autodestrucción en {{n}}', enter: 'Entrar al portfolio' },
  intro: {
    title: 'yukastael@portfolio: ~',
    boot: ['Cargando perfil', 'Idiomas disponibles: es · en · de', 'Interfaz lista'],
    lastLogin: 'Último acceso: {{date}}',
    launching: 'Abriendo portfolio…',
    skip: 'Saltar · Esc',
    online: 'en línea',
    progress: 'Progreso de la secuencia',
  },
  home: {
    name: 'Yukastael',
    photoAlt: 'Retrato de Yohaldo Vega',
    tagline: 'Ingeniero de software',
    roles: ['Backend', 'Fullstack'],
    skip: 'Saltar terminal',
    email: 'Correo',
    cv: 'Descargar CV',
    terminal: [
      { k: 'cmd', t: 'whoami' },
      { k: 'out', t: 'Yohaldo Vega · Desarrollador Fullstack' },
      { k: 'cmd', t: 'cat sobre-mi.txt' },
      { k: 'out', t: 'Soy estudiante de Ingeniería de Software, próximo a egresar, y me mueve una curiosidad constante por aprender de todo un poco. Esa versatilidad es la que me ha permitido desempeñarme como desarrollador fullstack, con experiencia también en videojuegos y aplicaciones móviles.' },
      { k: 'out', t: 'Me apasionan la tecnología y la resolución de problemas: disfruto convertir ideas complejas en soluciones claras, sólidas y bien cuidadas.' },
      { k: 'out', t: 'Mis lenguajes favoritos son Java, C++ y C#.' },
      { k: 'out', t: 'Estoy abierto a nuevas oportunidades y colaboraciones.' },
      { k: 'cta', t: './contacto' },
    ],
  },
  experience: {
    featured: 'Destacado',
    company: 'Procetradi',
    role: 'Process Engineer Trainee',
    period: 'Feb – May 2025',
    steps: [
      { title: 'Automatización', text: 'Solución automatizada con Python y la API de ChatGPT (REST), con validación de la integración y de la consistencia de los datos y control de versiones con Git.' },
      { title: 'Requerimientos', text: 'Levantamiento de requerimientos y validación de funcionalidades en entornos web con la gerencia.' },
      { title: 'Impacto', text: 'Mejora en la administración de la información.', metric: 35 },
      { title: 'Calidad', text: 'Pruebas continuas con despliegue iterativo y retroalimentación del usuario.' },
    ] as ExpStep[],
    others_title: 'Otros trabajos',
    others: [
      { company: 'Saekano Translations', role: 'Encargado de radio y medios de comunicación', period: 'Feb 2021 – Mar 2022' },
      { company: 'Transportes Margarita', role: 'Asistente de atención al cliente', period: 'Nov 2019 – Mar 2020' },
    ] as ExpOther[],
    education_title: 'Educación',
    school: 'Universidad Tecnológica del Perú',
    degree: 'Ingeniería de Software',
    education_detail: 'Desde oct 2021 · 10.º ciclo · Décimo Superior',
    cv_title: 'Descargar CV',
  },
  skills: {
    tech_title: 'Tecnologías', certs_title: 'Certificados', repos_title: 'Repositorios',
    groups: {
      languages: 'Lenguajes',
      frontend: 'Frontend y diseño',
      backend: 'Backend y APIs',
      databases: 'Bases de datos',
      tools: 'Herramientas y sistemas',
      gamemobile: 'Videojuegos y móvil',
      testing: 'Pruebas',
    },
    labels: {
      learning: '(en aprendizaje)',
      gamedev: 'Desarrollo de videojuegos',
      mobile: 'Desarrollo móvil (nociones)',
    },
    certs: [
      { title: 'SQL – Base de Datos 1 (nota 20)', issuer: 'Universidad Nacional de Ingeniería (UNI)', date: 'Mayo 2025', hours: '16 h', desc: 'Fundamentos de bases de datos y consultas SQL. Nota 20.' },
      { title: 'Curso de Actualización en Python 3.12 (nota 20)', issuer: 'Skill, Red Peruana de Capacitación y Certificación', date: 'Jun–Jul 2024', hours: '56 h', desc: 'Actualización en las novedades de Python 3.12. Nota 20.' },
      { title: 'Programa Intermedio de Inglés', issuer: 'ICPNA', date: 'Jul 2024', hours: '', desc: 'Programa de inglés de nivel intermedio.' },
      { title: 'Generación TOP, programa de empleabilidad', issuer: 'UTP', date: '', hours: 'Más de 30 h', desc: 'Programa de empleabilidad de la universidad.' },
      { title: 'Claude Day – IA aplicada', issuer: 'Data Science Research Perú', date: '10 oct 2026', hours: '6 h', desc: 'Jornada sobre inteligencia artificial aplicada.' },
      { title: 'Introducción a los Algoritmos y la Programación', issuer: 'TodoCode Academy', date: '15 jul 2026', hours: '3 h', desc: 'Introducción a los algoritmos y a la lógica de programación.' },
    ],
    docsOf: 'Documentación de {{name}} (se abre en una pestaña nueva)',
    view: 'Ver certificado', close: 'Cerrar', pending: 'Imagen del certificado pendiente.',
    reposLoading: 'Cargando repositorios…', reposError: 'No se pudieron cargar los repositorios.', reposEmpty: 'Aún no hay repositorios públicos.', noDescription: 'Sin descripción.', otherLang: 'Otros',
  },
  projects: {
    lead: 'Los proyectos desplegados se ejecutan aquí mismo en una subventana; los demás muestran su estado.', code: 'Código', demo: 'Demo',
    top: 'Volver al inicio',
    live: 'En vivo', soon: 'Próximamente', run: 'Abrir en subventana', details: 'Ver estado',
    window: {
      offline: 'sin desplegar', device: 'Cambiar tamaño de la vista', mobile: 'Móvil', desktop: 'Escritorio', newTab: 'Abrir en pestaña nueva',
      loading: 'Cargando…', slow: 'Tarda más de lo normal. Prueba abrirlo en una pestaña nueva (↗).', pending: 'Pendiente de despliegue', soonHint: 'Se ejecutará aquí cuando esté en línea.',
    },
    items: [
      { title: 'Yurstore', desc: 'Tienda de productos de defensa personal y perfumería. Monorepo con tienda pública y panel administrativo, cada uno con su frontend en Next.js y su API en Express (Clean Architecture ligera), y Prisma sobre Supabase Postgres.', role: 'Fullstack · Tienda en línea', points: [] as string[] },
      { title: 'Vokal', desc: 'Aplicación para aprender alemán desde cero, con un enfoque propio y más natural para familiarizarse con el idioma. Escrita sin dependencias: lo que ya trae el navegador y Node.', role: 'App de aprendizaje de idiomas', points: ['JavaScript puro con módulos ES, sin React ni bundler', 'HTML y CSS a mano, con tema claro y oscuro', 'Rutas por #hash: funciona en cualquier alojamiento estático', 'Catálogo de 12 000 palabras (2,9 MB) con carga diferida', 'Sin dependencias: menos que mantener y menos superficie de ataque'] as string[] },
      { title: 'Portfolio Yukastael', desc: 'Este mismo sitio: React y TypeScript, tres idiomas, modo noche y día, animaciones que se pueden apagar y un enfoque cuidado en seguridad y rendimiento.', role: 'Diseño y desarrollo', points: [] as string[] },
    ],
  },
  contact: {
    status: 'Abierto a nuevas oportunidades', lead: '¿Construimos algo juntos?', text: 'Estoy abierto a nuevas oportunidades y colaboraciones. Escríbeme o encuéntrame en LinkedIn, GitHub y Discord.', email: 'Escribirme', footer: 'Hecho con React, TypeScript y mucho café.',
    discordAria: 'Copiar mi usuario de Discord: {{nick}}', discordCopied: '¡Usuario copiado!',
  },
  notfound: {
    title: 'Aquí no hay nada', text: 'Esta ruta no existe. El dragón duerme: mejor no lo despertemos.', back: 'Volver al inicio', hint: 'Zzz… no lo despiertes',
    term: [{ c: 'cd ./ruta', o: 'bash: no such route' }, { c: 'dragon --status', o: 'dormido · sueño 100%' }, { c: 'ping portfolio', o: 'inicio disponible ✓' }] as { c: string; o: string }[],
  },
  sections: {
    home: 'Inicio', experience: 'Experiencia', skills: 'Skills', projects: 'Proyectos', contact: 'Contacto',
    placeholder: 'En construcción.',
  },
}
export default es
export type Resources = typeof es
