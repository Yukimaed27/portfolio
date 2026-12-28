import { chromium } from 'playwright-core'
const URL = 'http://localhost:4173/'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? (process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'), args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] })
let pass = 0; const fails = []
const ok = (name, cond, extra='') => { if (cond) { pass++; console.log('  ok  ', name) } else { fails.push(name+' '+extra); console.log('  FAIL', name, extra) } }
const errs = []
const open = async (vp, { seen = true, motion = 'on', touch = false, intro = false } = {}) => {
  const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, colorScheme: 'dark' })
  await ctx.addInitScript(([seen, motion, intro]) => { if (!sessionStorage.getItem('__i')) { sessionStorage.setItem('__i','1'); if (!intro) sessionStorage.setItem('introDone','1'); if (seen) localStorage.setItem('bannerBrokenAt', String(Date.now())); localStorage.setItem('motion', motion) } }, [seen, motion, intro])
  const p = await ctx.newPage()
  p.on('pageerror', e => !/Failed to read the 'sessionStorage'/.test(e.message) && errs.push('pageerror: ' + e.message))
  p.on('console', m => { if (m.type()==='error' && !/Failed to load resource|rate limit|403|Framing 'https:\/\/vokal\.yolonewg/.test(m.text())) errs.push('console: ' + m.text()) })
  return [ctx, p]
}
const pickLang = async (p, name) => { await p.click('.lang > .ctl'); await p.click(`.lang__list button:has-text("${name}")`); await p.waitForTimeout(300) }

console.log('\n[Banner]')
{ const [c,p] = await open({width:1280,height:800},{seen:false}); await p.goto(URL); await p.waitForTimeout(2500)
  ok('banner visible on first visit', await p.locator('.banner').count()===1)
  ok('page behind banner is inert', await p.evaluate(()=>!!document.querySelector('[inert] .rail')))
  ok('scroll locked', await p.evaluate(()=>getComputedStyle(document.documentElement).overflow==='hidden'))
  await p.mouse.click(600,400); await p.waitForTimeout(2600)
  ok('banner removed after click', await p.locator('.banner').count()===0)
  ok('weekly date stored', await p.evaluate(()=>!!localStorage.getItem('bannerBrokenAt')))
  ok('scroll unlocked', await p.evaluate(()=>getComputedStyle(document.documentElement).overflow!=='hidden'))
  await p.reload(); await p.waitForTimeout(600); ok('no banner on repeat visit', await p.locator('.banner').count()===0)
  await c.close() }
{ const [c,p] = await open({width:1280,height:800},{seen:false}); await p.goto(URL); await p.waitForTimeout(11000)
  ok('idle shows "¿Estás ahí?" after 8s', (await p.locator('.banner__alert').innerText()).includes('¿Estás ahí?'))
  ok('countdown shown', /Autodestrucción en [1-5]/.test(await p.locator('.banner__count').innerText()))
  await p.waitForTimeout(9000); ok('auto-break at end of countdown', await p.locator('.banner').count()===0); await c.close() }
{ const [c,p] = await open({width:1280,height:800},{seen:false}); await p.goto(URL); await p.waitForTimeout(1500)
  await p.keyboard.press('Enter'); await p.waitForTimeout(2600); ok('keyboard (Enter) breaks banner', await p.locator('.banner').count()===0); await c.close() }
{ const [c,p] = await open({width:1280,height:800},{seen:false, motion:'off'}); await p.goto(URL); await p.waitForTimeout(800)
  ok('no banner when animations are off', await p.locator('.banner').count()===0); await c.close() }
{ const [c,p] = await open({width:390,height:780},{seen:false, touch:true}); await p.goto(URL); await p.waitForTimeout(700)
  ok('mobile uses light banner (no canvas)', await p.locator('.banner--lite').count()===1 && await p.locator('canvas').count()===0)
  await p.touchscreen.tap(200,300); await p.waitForTimeout(1500); ok('mobile banner breaks on tap', await p.locator('.banner').count()===0); await c.close() }

console.log('\n[Terminal emergente: muro → terminal → página]')
{ const [c,p] = await open({width:1280,height:800},{seen:false, intro:true}); await p.goto(URL); await p.waitForTimeout(2200)
  ok('banner primero; la terminal aún no existe', await p.locator('.banner').count()===1 && await p.locator('.intro').count()===0)
  ok('la página está oculta mientras tanto', await p.evaluate(()=>document.querySelector('.page').classList.contains('is-hidden')))
  await p.mouse.click(640,400); await p.waitForTimeout(2800)
  ok('al romper el muro aparece sola la terminal emergente', await p.locator('.intro').count()===1)
  ok('la página sigue oculta e inerte durante la terminal', await p.evaluate(()=>{const e=document.querySelector('.page');return e.classList.contains('is-hidden')&&e.inert}))
  ok('es un diálogo modal accesible', await p.getAttribute('.intro','role')==='dialog' && await p.getAttribute('.intro','aria-modal')==='true')
  ok('la secuencia se está escribiendo (incompleta)', !(await p.locator('.intro__body').innerText()).includes('colaboraciones'))
  ok('copia completa para lectores de pantalla', (await p.locator('.intro .sr-only').innerText()).includes('colaboraciones'))
  ok('barra de progreso avanza', Number(await p.getAttribute('.intro [role=progressbar]','aria-valuenow'))>0)
  await p.waitForTimeout(3000)
  ok('arranque con [ OK ] y último acceso', (await p.locator('.intro__body').innerText()).includes('[ OK ]') && /acceso/i.test(await p.locator('.intro__body').innerText()))
  for (let i=0;i<60;i++){ if (await p.locator('.intro').count()===0) break; await p.waitForTimeout(1000) }
  ok('al terminar la secuencia la terminal se cierra sola', await p.locator('.intro').count()===0)
  ok('y aparece la página', await p.evaluate(()=>!document.querySelector('.page').classList.contains('is-hidden') && !document.querySelector('.page').inert))
  await p.reload(); await p.waitForTimeout(800); ok('misma sesión: no repite la terminal', await p.locator('.intro').count()===0)
  await c.close() }
{ const [c,p] = await open({width:1280,height:800},{intro:true}); await p.goto(URL); await p.waitForTimeout(1800)
  ok('visita repetida (sin banner): entra directo a la terminal', await p.locator('.banner').count()===0 && await p.locator('.intro').count()===1)
  await p.keyboard.press('Escape'); await p.waitForTimeout(1600)
  ok('Esc salta la terminal y muestra la página', await p.locator('.intro').count()===0 && await p.evaluate(()=>!document.querySelector('.page').classList.contains('is-hidden')))
  await c.close() }
{ const [c,p] = await open({width:1280,height:800},{intro:true}); await p.goto(URL); await p.waitForTimeout(1500)
  await p.click('.intro .term__skip'); await p.waitForTimeout(1600); ok('botón "Saltar" cierra la terminal', await p.locator('.intro').count()===0); await c.close() }
{ const [c,p] = await open({width:1280,height:800},{intro:true, motion:'off'}); await p.goto(URL); await p.waitForTimeout(800)
  ok('animaciones apagadas: sin terminal emergente', await p.locator('.intro').count()===0 && await p.evaluate(()=>!document.querySelector('.page').classList.contains('is-hidden'))); await c.close() }
{ const [c,p] = await open({width:390,height:780},{seen:false, touch:true, intro:true}); await p.goto(URL); await p.waitForTimeout(700)
  await p.touchscreen.tap(200,300); await p.waitForTimeout(3200)
  ok('móvil: la terminal emergente aparece y cabe en pantalla', await p.locator('.intro').count()===1 && await p.evaluate(()=>{const r=document.querySelector('.intro__win').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}))
  await c.close() }

console.log('\n[Inicio]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(1200)
  ok('H1 is the name', (await p.locator('h1').innerText()).includes('Yukastael'))
  ok('terminal "About me" completa y con cursor', (await p.locator('.term__body').innerText()).includes('colaboraciones') && await p.locator('.term .caret').count()>0)
  ok('contact command is a button', await p.locator('button.term__cta').count()===1)
  ok('role rotator renders', (await p.locator('.role').innerText()).trim().length>0)
  ok('no email text on page', !/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(await p.evaluate(()=>document.body.innerText)))
  ok('no mailto/gmail in DOM', !/mailto:|gmail/i.test(await p.content()))
  ok('LinkedIn + GitHub links', await p.locator('#home a[href*="linkedin.com/in/yohaldo"]').count()===1 && await p.locator('#home a[href="https://github.com/Yukimaed27"]').count()===1)
  ok('Inicio: solo 2 botones (LinkedIn y GitHub) debajo de la foto; sin correo ni CV repetidos', await p.locator('.home__side .home__links .btn').count()===2 && await p.locator('#home .btn').count()===2 && await p.locator('#home a[download]').count()===0)
  ok('Inicio: la terminal es grande (≥700×400 px) y el Inicio cabe en una pantalla', await p.evaluate(()=>document.querySelector('.home__row .term').getBoundingClientRect().width>=700 && document.querySelector('.home__row .term').getBoundingClientRect().height>=400 && document.querySelector('#home').scrollHeight<=innerHeight+1))
  const cv = await p.locator('a[download]').first().getAttribute('href'); ok('CV link points to ES pdf', cv.endsWith('-ES.pdf'))
  ok('CV pdf is served', (await p.request.get(URL+cv.slice(1))).status()===200)
  await c.close() }
{ const [c,p] = await open({width:1280,height:800},{motion:'off'}); await p.goto(URL); await p.waitForTimeout(500)
  ok('motion off: terminal fully shown instantly', (await p.locator('.term__body').innerText()).includes('colaboraciones'))
  ok('motion off: role static', (await p.locator('.role').innerText()).includes('Backend'))
  await c.close() }

console.log('\n[Idiomas]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(600)
  for (const [name, code, checks] of [['English','en',['cat about-me.txt','Experience','Technologies','Download CV','Languages','Featured','Certificates']],['Deutsch','de',['cat ueber-mich.txt','Erfahrung','Technologien','Lebenslauf herunterladen','Sprachen','Hervorgehoben','Zertifikate']],['Español','es',['cat sobre-mi.txt','Experiencia','Tecnologías','Descargar CV','Lenguajes','Destacado','Certificados']]]) {
    await pickLang(p, name); await p.waitForTimeout(300)
    const text = await p.evaluate(()=>document.body.innerText)
    ok(`${code}: html lang`, await p.evaluate(()=>document.documentElement.lang)===code)
    ok(`${code}: title`, (await p.title()).includes('Yukastael'))
    for (const k of checks) ok(`${code}: contains "${k}"`, text.toLowerCase().includes(k.toLowerCase()))
    ok(`${code}: el CV se ofrece en los 3 idiomas (Experiencia)`, (await p.$$eval('.exp__more a[download]', a=>a.map(x=>x.getAttribute('href').slice(-6,-4)))).join()==='ES,EN,DE')
  }
  await p.reload(); await p.waitForTimeout(500); ok('language choice persists', await p.evaluate(()=>document.documentElement.lang)==='es')
  await c.close() }
{ const ctx = await b.newContext({ locale:'de-DE', viewport:{width:1280,height:800} }); await ctx.addInitScript(()=>localStorage.setItem('bannerBrokenAt',String(Date.now()))); const p = await ctx.newPage(); await p.goto(URL); await p.waitForTimeout(600)
  ok('browser language de detected', await p.evaluate(()=>document.documentElement.lang)==='de'); await ctx.close() }
{ const ctx = await b.newContext({ locale:'fr-FR', viewport:{width:1280,height:800} }); await ctx.addInitScript(()=>localStorage.setItem('bannerBrokenAt',String(Date.now()))); const p = await ctx.newPage(); await p.goto(URL); await p.waitForTimeout(600)
  ok('unsupported language falls back to en', await p.evaluate(()=>document.documentElement.lang)==='en'); await ctx.close() }

console.log('\n[Menú y controles]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(600)
  ok('menu closed: links not focusable (inert)', await p.evaluate(()=>document.querySelector('#menu-panel').inert===true))
  await p.focus('.burger'); await p.keyboard.press('Enter'); await p.waitForTimeout(500)
  ok('Enter opens menu (aria-expanded)', await p.getAttribute('.burger','aria-expanded')==='true')
  ok('6 section links', await p.locator('#menu-panel a').count()===6)
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok('Esc closes menu', await p.getAttribute('.burger','aria-expanded')==='false')
  await p.click('.burger'); await p.waitForTimeout(500); await p.click('#menu-panel a[href="#skills"]'); await p.waitForTimeout(2200)
  ok('link navigates to Skills and closes menu', await p.getAttribute('.burger','aria-expanded')==='false' && await p.evaluate(()=>{const r=document.getElementById('skills').getBoundingClientRect();return r.top<400&&r.top>-400}))
  const t0 = await p.evaluate(()=>document.documentElement.dataset.theme); await p.click('.ctl[title="Tema"]'); await p.waitForTimeout(200)
  ok('theme toggles', (await p.evaluate(()=>document.documentElement.dataset.theme))!==t0)
  await p.reload(); await p.waitForTimeout(400); ok('theme persists', (await p.evaluate(()=>document.documentElement.dataset.theme))!==t0)
  await p.click('.ctl[title="Animaciones"]'); ok('animations switch sets data-motion=off', (await p.evaluate(()=>document.documentElement.dataset.motion))==='off')
  await p.click('.lang > .ctl'); await p.waitForTimeout(300); ok('lang dropdown opens with 3 options', await p.locator('.lang__list button').count()===3)
  await c.close() }

console.log('\n[Experiencia]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(600)
  const g = await p.evaluate(()=>{ const t=document.querySelector('.exp__track').getBoundingClientRect(); const st=document.querySelector('.exp__stage'); return { top: t.top+scrollY, run: t.height-st.offsetHeight, pin: parseFloat(getComputedStyle(st).top) } })
  const at = (f) => g.top - g.pin + f*g.run // scroll al que la escena lleva una fracción f de su recorrido fijo
  const seen = []
  for (const f of [0.05,0.35,0.6,0.9]) { await p.evaluate(y=>window.scrollTo(0,y), at(f)); await p.waitForTimeout(1800); seen.push(await p.evaluate(()=>document.querySelector('.exp__step[data-state="on"] .exp__n')?.textContent)) }
  ok('pinned steps advance with scroll', new Set(seen).size===4, JSON.stringify(seen))
  const pinTop = await p.evaluate(()=>Math.round(document.querySelector('.exp__stage').getBoundingClientRect().top))
  ok('la escena se fija centrada en la ventana (no pegada al borde) y cabe entera', Math.abs(pinTop - g.pin) <= 2 && g.pin >= 16 && await p.evaluate((pt)=>pt + document.querySelector('.exp__stage').offsetHeight <= innerHeight, pinTop))
  await p.evaluate(y=>window.scrollTo(0,y), at(0.7)); await p.waitForTimeout(1800)
  ok('35% counter reaches 35', (await p.locator('.exp__metric').innerText()).trim()==='35%')
  ok('3 CV downloads', await p.locator('.exp__more a[download]').count()===3)
  await c.close() }

console.log('\n[Skills]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(600)
  await p.evaluate(()=>document.getElementById('skills').scrollIntoView()); await p.waitForTimeout(1200)
  ok('7 tech groups', await p.locator('.tech').count()===7)
  const chips = (await p.locator('.chips').allInnerTexts()).join(' ')
  ok('chips include Java and C#', chips.includes('Java') && chips.includes('C#'))
  ok('6 certificate cards', await p.locator('.cert').count()===6)
  await p.locator('.cert').first().click(); await p.waitForTimeout(400)
  ok('certificate viewer opens', await p.evaluate(()=>document.querySelector('dialog.viewer').open))
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok('Esc closes viewer', await p.evaluate(()=>!document.querySelector('dialog.viewer').open))
  await p.waitForTimeout(2500)
  const repos = await p.locator('.repos li').count(), note = await p.locator('.skills__note').count()
  ok('repos loaded or graceful message', repos>0 || note>0, `repos=${repos} note=${note}`); console.log('       repos:', repos, '| note:', note)
  await c.close() }

console.log('\n[Móvil 390px]')
{ const [c,p] = await open({width:390,height:780},{touch:true}); await p.goto(URL); await p.waitForTimeout(800)
  for (const id of ['home','experience','skills','projects','contact']) { await p.evaluate(i=>document.getElementById(i).scrollIntoView(), id); await p.waitForTimeout(500) }
  const sw = await p.evaluate(()=>document.documentElement.scrollWidth)
  ok('no horizontal overflow', sw<=391, String(sw))
  await p.evaluate(()=>scrollTo(0,0)); await p.click('.burger'); await p.waitForTimeout(600)
  ok('mobile menu opens', await p.getAttribute('.burger','aria-expanded')==='true')
  await c.close() }
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(800)
  ok('no horizontal overflow desktop', await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)); await c.close() }

console.log('\n[Del día]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(900)
  ok('del día: sección con tarjeta, título largo y enlace https (el resumen es opcional: las noticias de Hacker News no lo traen)', (await p.locator('#daily .daily__card h3').innerText()).length>10 && await p.locator('#daily .daily__foot a[href^="https://"]').count()===1 && (await p.locator('#daily .daily__text').count()===0 || (await p.locator('#daily .daily__text').innerText()).length>20))
  const t0 = await p.locator('#daily h3').innerText()
  await p.locator('#daily .daily__nav button').first().click(); await p.waitForTimeout(300)
  ok('del día: "Ver otra" cambia la entrada y aparece "Volver a la de hoy"', (await p.locator('#daily h3').innerText())!==t0 && await p.locator('#daily .daily__nav button').count()===2)
  await p.locator('#daily .daily__nav button').nth(1).click(); await p.waitForTimeout(200)
  ok('del día: volver restaura la entrada de hoy', (await p.locator('#daily h3').innerText())===t0)
  ok('del día: está en el menú (6 secciones)', await p.locator('#menu-panel a').count()===6)
  ok('del día: es la misma entrada al recargar el mismo día', await (async()=>{ await p.reload(); await p.waitForTimeout(900); return (await p.locator('#daily h3').innerText())===t0 })())
  await c.close() }

console.log('\n[Noticias automáticas]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(1500)
  ok('noticias: hoy toca una noticia automática (fuente + etiqueta EN + enlace https)', await p.locator('#daily .daily__cat [data-cat="news"]').count()===1 && /EN/.test(await p.locator('#daily .daily__tag').innerText()) && await p.locator('#daily .daily__foot a[href^="https://"]').count()===1)
  const hrefs = []; for (let i=0;i<6;i++) { hrefs.push(await p.locator('#daily .daily__foot a').getAttribute('href')); await p.locator('#daily .daily__nav button').first().click(); await p.waitForTimeout(150) }
  ok('noticias: "Ver otra" recorre varias entradas distintas', new Set(hrefs).size>=5)
  await c.close() }
{ // archivo hostil: javascript:, data:, HTML en el título, fuente desconocida → se descarta / se muestra como texto
  const [c,p] = await open({width:1280,height:800}); await p.route('**/daily-feed.json', r => r.fulfill({ contentType:'application/json', body: JSON.stringify({ updated: new Date().toISOString().slice(0,10), items: [
    { id:'a', source:'hn', title:'<img src=x onerror=window.__feed=1>Título', summary:'<script>window.__feed=1</script>texto', url:'https://example.com/ok', meta:'m' },
    { id:'b', source:'hn', title:'malo js', summary:'', url:'javascript:window.__feed=1', meta:'' },
    { id:'c', source:'devto', title:'malo data', summary:'', url:'data:text/html,<script>window.__feed=1</script>', meta:'' },
    { id:'d', source:'evil', title:'fuente rara', summary:'', url:'https://example.com/x', meta:'' },
    { id:'e', source:'github', title:'segundo bueno', summary:'', url:'https://example.com/2', meta:'' },
    { id:'f', source:'github', title:'tercero bueno', summary:'', url:'https://example.com/3', meta:'' } ] }) }))
  await p.goto(URL); await p.waitForTimeout(1500)
  const bad = await p.evaluate(()=>window.__feed ?? 0)
  ok('noticias hostiles: no se ejecuta nada y no hay enlaces javascript:/data:', bad===0 && await p.locator('#daily a[href^="javascript:"], #daily a[href^="data:"]').count()===0 && await p.locator('#daily img[onerror]').count()===0)
  await c.close() }
{ // archivo viejo o roto → respaldo con entradas propias
  const [c,p] = await open({width:1280,height:800}); await p.route('**/daily-feed.json', r => r.fulfill({ contentType:'application/json', body: JSON.stringify({ updated:'2020-01-01', items: [] }) }))
  await p.goto(URL); await p.waitForTimeout(1500)
  ok('noticias: archivo viejo → se usa el respaldo propio (sin etiqueta de noticia)', await p.locator('#daily .daily__card h3').count()===1 && await p.locator('#daily [data-cat="news"]').count()===0)
  await c.close() }

console.log('\n[404]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL+'esta-ruta-no-existe?x=<img src=x onerror=alert(1)>'); await p.waitForTimeout(900)
  ok('404: ruta desconocida muestra la página del dragón dormido', await p.locator('.nf').count()===1 && await p.locator('.nf h1').count()===1)
  ok('404: no refleja la ruta ni la consulta en la página', !/esta-ruta|onerror|<img/i.test(await p.locator('.nf').innerText()) && await p.locator('.nf img[onerror]').count()===0)
  ok('404: botón para volver al inicio', await p.locator('.nf a[href="/"]').count()===1)
  ok('404: no se indexa (noindex)', await p.locator('meta[name="robots"][content="noindex"]').count()===1)
  await c.close() }

console.log('\n[URL: consulta no válida → 404]')
for (const [q, esperado, nombre] of [['?loquesea','404','?loquesea'],['?a=1&b=2','404','?a=1&b=2'],['?banner=x','404','?banner=x (con valor)'],['?banner&otro','404','?banner&otro'],['?banner','home','?banner (permitido)'],['','home','sin consulta']]) {
  const [c,p] = await open({width:1280,height:800}); await p.goto(URL+q); await p.waitForTimeout(1100)
  const es404 = await p.locator('.nf').count()===1
  ok(`URL ${nombre}: ${esperado==='404'?'muestra el 404':'abre el portfolio'}`, esperado==='404' ? es404 && await p.locator('#home').count()===0 : !es404 && await p.locator('#home').count()===1)
  await c.close()
}

console.log('\n[Navegación sin #hash]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(900)
  for (const [id, label] of [['skills','Skills'],['contact','Contacto'],['experience','Experiencia']]) {
    await p.click('.burger'); await p.waitForTimeout(500)
    await p.locator(`#menu-panel a[href="#${id}"]`).click(); await p.waitForTimeout(3200)
    const r = await p.evaluate((i)=>({ hash: location.hash, url: location.href, top: Math.round(document.getElementById(i).getBoundingClientRect().top) }), id)
    ok(`menú → ${label}: sin #hash en la URL y la sección queda arriba`, r.hash==='' && !r.url.includes('#') && Math.abs(r.top)<60, JSON.stringify(r))
  }
  await c.close() }

console.log('\n[Repos de Skills]')
{ const [c,p] = await open({width:1280,height:800}); await p.route('https://api.github.com/users/*/repos*', r => r.fulfill({ contentType:'application/json', body: JSON.stringify([
    { id:1, name:'Yukimaed27', html_url:'https://github.com/Yukimaed27/Yukimaed27', description:null, language:null, fork:false, pushed_at:'2026-01-01T00:00:00Z' },
    { id:2, name:'otro-repo', html_url:'https://github.com/Yukimaed27/otro-repo', description:null, language:'JavaScript', fork:false, pushed_at:'2026-01-02T00:00:00Z' } ]) }))
  await p.goto(URL); await p.waitForTimeout(1500)
  const txt = await p.locator('#skills .repos').innerText()
  ok('repos: Yukimaed27 muestra la descripción propia del perfil (no "Sin descripción")', /perfil de GitHub/i.test(txt) && !/Yukimaed27\s*\n\s*Sin descripción/i.test(txt))
  ok('repos: otro repo sin descripción conserva "Sin descripción"', /otro-repo\s*\n?\s*Sin descripción/i.test(txt))
  await c.close() }

console.log('\n[Tecnologías con documentación]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(900)
  const hrefs = await p.$$eval('#skills .chip.is-link a', a=>a.map(x=>[x.href,x.target,x.rel]))
  ok('skills: ≥25 tecnologías enlazan a su documentación', hrefs.length>=25)
  ok('skills: enlaces https, pestaña nueva y noopener noreferrer', hrefs.every(([h,t,r])=>h.startsWith('https://')&&t==='_blank'&&/noopener/.test(r)&&/noreferrer/.test(r)))
  ok('skills: los logos llevan color de marca', await p.locator('#skills .chip svg.logo[style*="--brand"]').count()>=20)
  ok('proyectos: las etiquetas de tecnología también enlazan', await p.locator('#projects .project__tech li.is-link a').count()>=8)
  await c.close() }

console.log('\n[Proyectos y Contacto]')
{ const [c,p] = await open({width:1280,height:800}); await p.goto(URL); await p.waitForTimeout(900)
  ok('proyectos: 3 tarjetas', await p.locator('.project').count()===3)
  ok('proyectos: los tres en vivo (Yurstore, Vokal y el propio Portfolio)', await p.locator('.project__meta em[data-live="1"]').count()===3 && await p.locator('.project__meta em[data-live="0"]').count()===0)
  const errsBefore = errs.length // los errores del sitio incrustado (Yurstore) no son de este portfolio
  await p.locator('.project__open').first().scrollIntoViewIfNeeded(); await p.locator('.project__open').first().click({ force: true }); await p.waitForTimeout(700)
  ok('subventana: se abre con el iframe de Yurstore (https, sandbox)', await p.locator('dialog.pwin[open] iframe[src="https://yurstore.vercel.app"][sandbox]').count()===1)
  ok('subventana: barra con host y botón de pestaña nueva', (await p.locator('.pwin__url').innerText()).includes('yurstore.vercel.app') && await p.locator('.pwin__ctl a[target="_blank"]').count()===1)
  await p.locator('.pwin__device').click(); ok('subventana: cambia a vista móvil', await p.locator('.pwin__body.is-mobile').count()===1)
  await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  for (let i = errs.length - 1; i >= errsBefore; i--) if (/Minified React error #418|Framing 'https:\/\/vokal\.yolonewg/.test(errs[i])) errs.splice(i, 1)
  ok('subventana: Esc la cierra', await p.locator('dialog.pwin[open]').count()===0)
  await p.locator('.project__open').nth(1).scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await p.locator('.project__open').nth(1).click({ force: true }); await p.waitForTimeout(1200)
  ok('subventana: Vokal se abre con su iframe (https, sandbox)', await p.locator('dialog.pwin[open] iframe[src="https://vokal.yolonewg.workers.dev"][sandbox]').count()===1, await p.evaluate(()=>[document.querySelectorAll('dialog.pwin[open]').length, [...document.querySelectorAll('dialog.pwin iframe')].map(i=>i.src), document.querySelector('.pwin__url')?.textContent].join(' | ')))
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  await p.locator('.project__open').nth(2).click({ force: true }); await p.waitForTimeout(3500)
  ok('Portfolio: no abre subventana (sin bucle) y sube al inicio de la página', await p.locator('dialog.pwin[open]').count()===0 && await p.evaluate(()=>scrollY)<5)
  ok('proyectos: solo enlaces https', (await p.$$eval('.project__links a', a=>a.every(x=>x.href.startsWith('https://')))))
  ok('contacto: el correo no aparece como texto', !/@/.test(await p.locator('#contact').innerText()))
  ok('contacto: 4 botones (correo, LinkedIn, GitHub, Discord)', await p.locator('#contact .btn').count()===4 && (await p.locator('#contact .btn--discord').innerText()).includes('Yukastael'))
  ok('contacto: ya no hay botón de CV (se descarga desde Experiencia)', await p.locator('#contact a[download]').count()===0)
  ok('cursor de terminal presente con puntero fino', await p.locator('.tcursor').count()===1)
  ok('bandera de español = Perú (rojo-blanco-rojo)', await p.locator('.lang > .ctl svg rect[fill="#d91023"]').count()>=1)
  await c.close() }
{ const [c,p] = await open({width:390,height:780},{touch:true}); await p.goto(URL); await p.waitForTimeout(900)
  ok('móvil: sin cursor de terminal visible', await p.locator('.tcursor').count()===0 || !(await p.locator('.tcursor').first().isVisible()))
  ok('móvil: sin desbordamiento con Proyectos y Contacto', await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await c.close() }

console.log('\n[Consola]'); ok('no page/console errors', errs.length===0, errs.join(' | '))
await b.close()
console.log(`\n${pass} ok, ${fails.length} fallos`); if (fails.length) { console.log(fails.map(f=>' - '+f).join('\n')); process.exit(1) }
