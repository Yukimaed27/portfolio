// Medición de rendimiento (no es una prueba de pasa/falla): node tests/perf.mjs [factor de frenado de CPU, por defecto 4]
// Reporta, por fase (banner, terminal, scroll, tarjetas, Experiencia): JS, estilo, layout y tareas largas. Requiere `pnpm preview --port 4173`.
import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? (process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'), args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] })
const THR = Number(process.argv[2]||4)
const c = await b.newContext({ viewport:{width:1440,height:900} }); const p = await c.newPage()
await p.addInitScript(()=>{ window.__lt=[]; new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true}) })
const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate',{rate:THR})
const metrics = async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
const out=[]
async function phase(name, fn){
  await p.evaluate(()=>{ window.__lt.length=0; window.__fr=[]; let last=performance.now(); const f=(t)=>{ __fr.push(t-last); last=t; window.__raf=requestAnimationFrame(f)}; window.__raf=requestAnimationFrame(f) })
  const m0=await metrics(); const t0=Date.now(); await fn(); const wall=Date.now()-t0; const m1=await metrics()
  const r=await p.evaluate(()=>{ cancelAnimationFrame(window.__raf); const a=__fr.slice(1).sort((x,y)=>x-y); return { frames:a.length, med:a[Math.floor(a.length/2)]||0, p95:a[Math.floor(a.length*.95)]||0, max:a[a.length-1]||0, longtasks:__lt.length, ltMax:Math.max(0,...__lt.map(x=>x[1])), ltTot:__lt.reduce((s,x)=>s+x[1],0) } })
  const d=k=>Math.round((m1[k]-m0[k])*1000)
  out.push({fase:name, 'ms reloj':wall, 'JS ms':d('ScriptDuration'), 'estilo ms':d('RecalcStyleDuration'), 'layout ms':d('LayoutDuration'), 'tareas>50ms':r.longtasks, 'tarea máx':Math.round(r.ltMax), 'frame mediana':Math.round(r.med), 'frame p95':Math.round(r.p95)})
}
await p.goto('http://localhost:4173/?banner')
await phase('banner en reposo (3 s)', ()=>p.waitForTimeout(3000))
await phase('banner: mover cursor', async()=>{ for (let i=0;i<40;i++){ await p.mouse.move(200+i*25,300+Math.sin(i/5)*150); await p.waitForTimeout(30) } })
await phase('banner: clic y romper', async()=>{ await p.mouse.click(700,450); await p.waitForTimeout(2600) })
await phase('terminal de arranque', ()=>p.waitForTimeout(6000))
await p.keyboard.press('Escape'); await p.waitForTimeout(1800)
await phase('scroll completo (rueda)', async()=>{ const H=await p.evaluate(()=>document.documentElement.scrollHeight); for (let y=0;y<H;y+=300){ await p.mouse.wheel(0,300); await p.waitForTimeout(60) } await p.waitForTimeout(600) })
await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(800)
await phase('hover sobre tarjetas de Proyectos', async()=>{ await p.evaluate(()=>document.getElementById('projects').scrollIntoView()); await p.waitForTimeout(900); for (let i=0;i<30;i++){ await p.mouse.move(500+i*14, 450+Math.sin(i/3)*80); await p.waitForTimeout(30)} })
await phase('Experiencia (fijada) scroll', async()=>{ await p.evaluate(()=>document.getElementById('experience').scrollIntoView()); await p.waitForTimeout(600); for (let i=0;i<24;i++){ await p.mouse.wheel(0,250); await p.waitForTimeout(70) } })
console.log('CPU frenada ×'+THR); console.table(out)
const nodes = await p.evaluate(()=>document.getElementsByTagName('*').length); const anim = await p.evaluate(()=>document.getAnimations().length)
console.log('nodos DOM:', nodes, '| animaciones activas:', anim)
await b.close()
