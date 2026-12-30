// Pruebas de seguridad del portfolio. Requiere `pnpm build && pnpm preview --port 4173` y playwright-core.
// Uso: CHROMIUM_PATH=/ruta/a/chrome node tests/security.mjs
import { chromium } from 'playwright-core'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { join } from 'node:path'

const URL = 'http://localhost:4173/'
let pass = 0; const fails = []
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('  ok  ', name) } else { fails.push(name + ' ' + extra); console.log('  FAIL', name, extra) } }
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })

console.log('\n[Análisis estático]')
{
  const dist = walk('dist')
  const distText = dist.filter((f) => /\.(js|css|html|json|svg|txt)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')])
  ok('sin sourcemaps publicados', !dist.some((f) => f.endsWith('.map')) && !distText.some(([, t]) => /sourceMappingURL=/.test(t)))
  ok('correo no aparece en claro en dist', !distText.some(([, t]) => /yohaldovegaquinto|@gmail\.com/i.test(t)))
  const secrets = /(ghp_[A-Za-z0-9]{20,}|github_pat_|AKIA[0-9A-Z]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9]{20,}|api[_-]?key\s*[:=]\s*['"][^'"]{8,})/i
  ok('sin secretos/tokens en dist', !distText.some(([, t]) => secrets.test(t)))
  const src = walk('src').filter((f) => /\.(ts|tsx|css)$/.test(f)).map((f) => [f, readFileSync(f, 'utf8')])
  ok('sin secretos/tokens en src', !src.some(([, t]) => secrets.test(t)))
  const sinks = /(dangerouslySetInnerHTML|\.innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML|document\.write\(|\beval\(|new Function\()/
  ok('sin sumideros peligrosos (innerHTML, eval, document.write)', !src.some(([f, t]) => sinks.test(t) && (console.log('       ->', f), true)))
  ok('.env.local ignorado por git', execSync('git check-ignore .env.local || true').toString().includes('.env.local'))
  ok('.env.local no está en el índice de git', !execSync('git ls-files').toString().includes('.env.local'))
  const lock = readFileSync('pnpm-lock.yaml', 'utf8')
  ok('lockfile sin dependencias desde git/tarballs/http', !/(git\+|tarball:|resolution: \{ ?type: git|http:\/\/)/.test(lock))
  ok('lockfile con hashes de integridad', (lock.match(/integrity: sha512-/g) ?? []).length > 50)
  ok('pnpm-workspace con minimumReleaseAge y scripts bloqueados', /minimumReleaseAge: \d+/.test(readFileSync('pnpm-workspace.yaml', 'utf8')) && /onlyBuiltDependencies: \[\]/.test(readFileSync('pnpm-workspace.yaml', 'utf8')))
  let audit = ''; try { audit = execSync('pnpm audit 2>&1').toString() } catch (e) { audit = String(e.stdout ?? e) }
  ok('pnpm audit: sin vulnerabilidades conocidas', /No known vulnerabilities/.test(audit), audit.slice(-200))
  ok('hay encabezados en vercel.json y public/_headers', existsSync('vercel.json') && existsSync('public/_headers'))
}

const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? (process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const errs = []; const origins = new Set(); const cspHits = []
const open = async ({ ls = {}, ss = {}, locale = 'es-ES', routes } = {}) => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, locale })
  await ctx.addInitScript(([ls, ss]) => {
    window.__xss = 0
    document.addEventListener('securitypolicyviolation', (e) => (window.__csp = [...(window.__csp ?? []), e.violatedDirective + ' ' + e.blockedURI]))
    if (!sessionStorage.getItem('__seed')) {
      sessionStorage.setItem('__seed', '1'); localStorage.setItem('introDoneAt', String(Date.now()))
      localStorage.setItem('bannerBrokenAt', String(Date.now()))
      for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v)
      for (const [k, v] of Object.entries(ss)) sessionStorage.setItem(k, v)
    }
  }, [ls, ss])
  if (routes) await routes(ctx)
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) })
  p.on('request', (r) => { try { origins.add(new globalThis.URL(r.url()).origin) } catch { /* data: */ } })
  p.on('dialog', (d) => { errs.push('DIALOG ' + d.message()); d.dismiss() })
  return [ctx, p]
}
const evil = [
  { id: 1, name: '<img src=x onerror=window.__xss=1>', html_url: 'javascript:window.__xss=1', description: '<script>window.__xss=1</script>', language: '"><svg onload=window.__xss=1>', pushed_at: '', fork: false },
  { id: 2, name: 'ok-repo', html_url: 'https://github.com/Yukimaed27/ok-repo', description: '<b>negrita</b><img src=x onerror=window.__xss=1>', language: 'TypeScript', pushed_at: '2026-01-01', fork: false },
  { id: 3, name: 'data-url', html_url: 'data:text/html,<script>window.__xss=1</script>', description: 'x', language: 'C', pushed_at: '', fork: false },
  { id: 4, name: 'otra-web', html_url: 'https://evil.example/Yukimaed27/x', description: 'x', language: 'C', pushed_at: '', fork: false },
  { id: 5, name: 'a'.repeat(5000), html_url: 'https://github.com/Yukimaed27/long', description: 'd'.repeat(5000), language: 'Go', pushed_at: '', fork: false },
  null, 'string', 42, { id: 'x' },
]

console.log('\n[XSS: datos hostiles desde la API de GitHub]')
{
  const [ctx, p] = await open({ routes: (c) => c.route('https://api.github.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(evil) })) })
  await p.goto(URL); await p.waitForTimeout(600); await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(1500)
  ok('ningún script ejecutado (window.__xss = 0)', (await p.evaluate(() => window.__xss)) === 0)
  const hrefs = await p.$$eval('.repos a', (as) => as.map((a) => a.href))
  ok('repos con URL maliciosa descartados (javascript:, data:, otro dominio)', hrefs.every((h) => h.startsWith('https://github.com/')) && hrefs.length === 2, JSON.stringify(hrefs))
  const text = await p.locator('.repos').innerText()
  ok('HTML en descripciones se muestra como texto, no se interpreta', text.includes('<b>negrita</b>') && (await p.locator('.repos b, .repos img, .repos script').count()) === 0)
  ok('textos largos truncados (nombre ≤100, descripción ≤300)', (await p.$$eval('.repos li', (ls) => ls.every((l) => l.innerText.length < 700))))
  ok('entradas no-objeto/ruido ignoradas sin romper la página', (await p.locator('.skills').count()) === 1)
  await ctx.close()
}
console.log('\n[XSS: caché de sessionStorage envenenada]')
{
  const bad = JSON.stringify({ at: Date.now(), repos: evil })
  const [ctx, p] = await open({ ss: { ghRepos: bad } })
  await p.goto(URL); await p.waitForTimeout(600); await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(1200)
  ok('caché envenenada no ejecuta código ni crea enlaces javascript:', (await p.evaluate(() => window.__xss)) === 0 && (await p.locator('a[href^="javascript:"], a[href^="data:"]').count()) === 0)
  await ctx.close()
}
{
  for (const junk of ['{not json', 'null', '[]', JSON.stringify({ at: 'x', repos: 'y' }), JSON.stringify({ at: Date.now() + 1e12, repos: evil })]) {
    const [ctx, p] = await open({ ss: { ghRepos: junk }, routes: (c) => c.route('https://api.github.com/**', (r) => r.abort()) })
    await p.goto(URL); await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(800)
    ok(`caché corrupta tolerada: ${junk.slice(0, 22)}`, (await p.locator('.skills').count()) === 1 && (await p.evaluate(() => window.__xss)) === 0)
    await ctx.close()
  }
}

console.log('\n[Manipulación del almacenamiento y la URL]')
{
  const x = '"><img src=x onerror=window.__xss=1>'
  const [ctx, p] = await open({ ls: { lang: x, theme: x, motion: x, i18nextLng: x }, locale: 'en-US' })
  await p.goto(URL + '?banner=' + encodeURIComponent('<script>window.__xss=1</script>') + '&lang=' + encodeURIComponent(x) + '#' + encodeURIComponent(x)); await p.waitForTimeout(1500)
  ok('valores basura en localStorage/query/hash no ejecutan código', (await p.evaluate(() => window.__xss)) === 0)
  ok('idioma inválido cae a un idioma soportado', ['es', 'en', 'de'].includes(await p.evaluate(() => document.documentElement.lang)))
  ok('tema inválido cae a dark/light', ['dark', 'light'].includes(await p.evaluate(() => document.documentElement.dataset.theme)))
  ok('la página renderiza (h1 presente)', (await p.locator('h1, .banner').count()) > 0)
  await ctx.close()
}
for (const [label, val, expectBanner] of [['fecha futura', String(Date.now() + 1e12), true], ['NaN', 'NaN', true], ['negativa', '-5', true], ['texto', 'abc', true], ['hace 8 días', String(Date.now() - 8 * 864e5), true], ['hace 1 hora', String(Date.now() - 36e5), false]]) {
  const [ctx, p] = await open({})
  await ctx.addInitScript((v) => { if (sessionStorage.getItem('__seed2') !== '1') { sessionStorage.setItem('__seed2', '1'); localStorage.setItem('bannerBrokenAt', v) } }, val)
  await p.goto(URL); await p.waitForTimeout(700)
  const has = (await p.locator('.banner').count()) === 1
  ok(`bannerBrokenAt ${label} → banner ${expectBanner ? 'sí' : 'no'}`, has === expectBanner)
  await ctx.close()
}

console.log('\n[Enlaces y DOM]')
{
  const [ctx, p] = await open({}); await p.goto(URL); await p.waitForTimeout(1000)
  await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(2500)
  const blank = await p.$$eval('a[target="_blank"]', (as) => as.map((a) => a.rel))
  ok('todos los enlaces target=_blank llevan noopener noreferrer', blank.length >= 2 && blank.every((r) => /noopener/.test(r) && /noreferrer/.test(r)), JSON.stringify(blank))
  ok('sin href javascript:/data: en el DOM', (await p.locator('a[href^="javascript:"], a[href^="data:"]').count()) === 0)
  ok('sin manejadores inline (onclick, onerror…) en el DOM', (await p.$$eval('*', (els) => els.filter((e) => [...e.attributes].some((a) => /^on/i.test(a.name))).length)) === 0)
  ok('sin <iframe>, <object>, <embed>, <form> ni <script> inline', (await p.locator('iframe, object, embed, form, script:not([src])').count()) === 0)
  ok('sin cookies', (await p.evaluate(() => document.cookie)) === '')
  ok('el correo no está en el DOM ni como mailto', !/mailto:|@gmail|yohaldovegaquinto/i.test(await p.content()))
  await p.waitForTimeout(500)
  const keys = await p.evaluate(() => Object.keys(localStorage).sort())
  ok('localStorage solo guarda claves esperadas', keys.every((k) => ['bannerBrokenAt', 'introDoneAt', 'lang', 'theme', 'motion', 'i18nextLng', '__seed'].includes(k)), JSON.stringify(keys))
  await ctx.close()
}

console.log('\n[Encabezados, CSP y clickjacking]')
{
  const [ctx, p] = await open({}); const res = await p.goto(URL); const h = res.headers()
  ok('Content-Security-Policy estricto', /default-src 'self'/.test(h['content-security-policy'] ?? '') && /(^|; )script-src 'self'(;|$)/.test(h['content-security-policy']) && /frame-ancestors 'none'/.test(h['content-security-policy']) && /object-src 'none'/.test(h['content-security-policy']))
  ok('CSP sin unsafe-eval ni unsafe-inline en scripts', !/script-src[^;]*unsafe/.test(h['content-security-policy']))
  ok('X-Content-Type-Options: nosniff', h['x-content-type-options'] === 'nosniff')
  ok('X-Frame-Options: DENY', h['x-frame-options'] === 'DENY')
  ok('Referrer-Policy definido', !!h['referrer-policy'])
  ok('Permissions-Policy bloquea cámara/micrófono/geolocalización', /camera=\(\)/.test(h['permissions-policy'] ?? '') && /microphone=\(\)/.test(h['permissions-policy']) && /geolocation=\(\)/.test(h['permissions-policy']))
  ok('HSTS definido', /max-age=\d{7,}/.test(h['strict-transport-security'] ?? ''))
  await p.waitForTimeout(1500)
  // Recorrido completo con la política activa: banner, terminal, menú, idiomas, skills, visor.
  await p.goto(URL + '?banner'); await p.waitForTimeout(2500); await p.mouse.click(600, 400); await p.waitForTimeout(2500)
  await p.click('.term__skip, .intro__status .term__skip').catch(() => {}); await p.waitForTimeout(1500)
  await p.click('.burger'); await p.click('#menu-panel a[href="#skills"]'); await p.waitForTimeout(2000)
  await p.locator('.cert').first().click(); await p.keyboard.press('Escape')
  await p.click('.lang > .ctl'); await p.click('.lang__list button >> nth=1'); await p.waitForTimeout(500)
  const viol = await p.evaluate(() => window.__csp ?? [])
  ok('0 violaciones de CSP en un recorrido completo (3D, fuentes, GitHub API, estilos)', viol.length === 0, JSON.stringify(viol))
  await ctx.close()
}
{
  const ctx = await b.newContext(); const p = await ctx.newPage()
  await p.route('http://attacker.test/', (r) => r.fulfill({ contentType: 'text/html', body: `<iframe id="f" src="${URL}" width="800" height="600"></iframe>` }))
  await p.goto('http://attacker.test/'); await p.waitForTimeout(1500)
  const frame = p.frames().find((f) => f !== p.mainFrame())
  const blocked = !frame || /chrome-error|about:blank/.test(frame.url()) || (await frame.locator('#root').count().catch(() => 0)) === 0
  ok('clickjacking: la página no se puede incrustar en un iframe ajeno', blocked, frame?.url())
  await ctx.close()
}

console.log('\n[Solicitudes a terceros]')
{
  const [ctx, p] = await open({}); await p.goto(URL + '?banner'); await p.waitForTimeout(2500); await p.mouse.click(600, 400); await p.waitForTimeout(3000)
  await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(2500)
  const allowed = new Set([new globalThis.URL(URL).origin, 'https://api.github.com'])
  const extra = [...origins].filter((o) => !allowed.has(o))
  ok('solo se contacta al propio sitio y a api.github.com', extra.length === 0, JSON.stringify(extra))
  console.log('       orígenes:', [...origins].join(', '))
  await ctx.close()
}

console.log('\n[Robustez: ráfagas de acciones (fuzz)]')
{
  const [ctx, p] = await open({}); await p.goto(URL); await p.waitForTimeout(800)
  for (let i = 0; i < 25; i++) {
    await p.click('.controls > button >> nth=1'); await p.click('.controls > button >> nth=0')
    await p.click('.burger'); await p.keyboard.press('Escape')
    await p.click('.lang > .ctl'); await p.click(`.lang__list button >> nth=${i % 3}`)
  }
  await p.evaluate(() => document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(800)
  for (let i = 0; i < 15; i++) { await p.locator('.cert').nth(i % 6).click(); await p.keyboard.press('Escape') }
  await p.keyboard.press('Tab'); await p.keyboard.type('<script>window.__xss=1</script>')
  ok('150 acciones rápidas sin errores ni XSS', (await p.evaluate(() => window.__xss)) === 0 && errs.length === 0, errs.join(' | '))
  await ctx.close()
}

ok('sin errores de consola/página en toda la batería', errs.length === 0, errs.join(' | '))
await b.close()
console.log(`\n${pass} ok, ${fails.length} fallos`); if (fails.length) { console.log(fails.map((f) => ' - ' + f).join('\n')); process.exit(1) }
