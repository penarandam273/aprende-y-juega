// Prueba de Aprende y Juega 2.8: Aura responde rápido (con y sin internet), reconoce a Jana, juegos nuevos,
// materias nuevas y respaldo de ida y vuelta. Uso: node herramientas/pruebas/prueba-2.8.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
async function preguntar(p, q, max = 20000) {
  const n0 = await p.$$eval('#haciC > *', l => l.length);
  await p.fill('#haciQ', q); await p.keyboard.press('Enter');
  const t0 = Date.now();
  await p.waitForFunction(n => { const c = document.querySelector('#haciC'); const l = c.lastElementChild; return c.children.length > n + 1 && l && !/Buscando en las|Pensando…|Razonando/.test(l.textContent.split('✨ Buscando')[0]); }, n0, { timeout: max }).catch(() => {});
  return { t: Date.now() - t0, txt: await p.$eval('#haciC', c => c.lastElementChild ? c.lastElementChild.innerText : '') };
}
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const red of ['sin-internet', 'internet-que-no-contesta']) {
    const ctx = await nav.newContext({ viewport: { width: 800, height: 1000 }, acceptDownloads: true });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/^https?:\/\//, r => { if (red === 'sin-internet') return r.abort(); /* la otra: nunca contesta */ });
    await p.addInitScript(r => { if (r !== 'sin-internet') localStorage.setItem('aj_ajustes_ia', JSON.stringify({ clave: 'AIzaPRUEBA', modelo: 'gemini-flash-latest', pin: '', groq: 'gsk_prueba' })); }, red);
    await p.goto(URL0); await p.waitForTimeout(2500);
    await p.evaluate(() => HACI.abrir());
    for (const [q, re] of [['qué es la entropía', /desorden/], ['what is your name', /Aura/], ['condicionales en inglés', /Condicional/i], ['cuánto es 15% de 80000', /12000/], ['cómo hago un videojuego', /Idea/], ['quién fue Platón', /Sócrates/]]) {
      const r = await preguntar(p, q);
      ok(re.test(r.txt) && r.t < 3000, `[${red}] «${q}» en ${(r.t / 1000).toFixed(1)} s → ${r.txt.replace(/\s+/g, ' ').slice(0, 60)}`);
    }
    if (red === 'sin-internet') {
      // Jana con perfil: Aura la reconoce y le cuenta sus tareas
      await p.evaluate(() => { PERFIL.guardarTodos([{ id: 'pj', nombre: 'Jana', emoji: '🦋', nivel: 'adulto' }]); store.set('perfil', 'x'); tSet('tareas', [{ id: 't1', titulo: 'Ensayo de química', materia: 'quimica', entrega: tHoy(), estado: 'pendiente' }]); });
      const r = await preguntar(p, 'soy Jana');
      ok(/Jana/.test(r.txt) && /Te reconocí/.test(r.txt) && /Ensayo de química/.test(r.txt), `Aura reconoce a Jana: ${r.txt.replace(/\s+/g, ' ').slice(0, 110)}`);
      ok(await p.evaluate(() => PERFIL.actual() && PERFIL.actual().nombre === 'Jana'), 'cambió al perfil de Jana');
      // materias nuevas y fichas
      const m = await p.evaluate(() => ({ n: TAR_MATERIAS.length, f: TAR_MATERIAS.reduce((a, m) => a + m.fichas.length, 0), nuevas: ['ambiente', 'progra', 'estudio'].every(id => TAR_MATERIAS.some(x => x.id === id)) }));
      ok(m.f >= 400 && m.nuevas, `biblioteca: ${m.n} materias y ${m.f} fichas (Medio ambiente, Programación y Técnicas de estudio)`);
      // juegos nuevos: una pregunta de cada uno
      for (const j of ["quizMaterias('*')", 'gramaticaIngles()', 'verbosIrregulares()', 'verdaderoFalso()']) {
        await p.evaluate(() => HACI.cerrar()); await p.evaluate(j0 => { go('juegos'); eval(j0); }, j); await p.waitForTimeout(300);
        const op = await p.$$('.opts button'); if (op.length) await op[0].click(); await p.waitForTimeout(300);
        ok(op.length >= 2 && await p.$eval('#fb', e => e.textContent.length > 0).catch(() => false), `juego ${j}: ${op.length} opciones y respuesta`);
      }
      ok(await p.evaluate(() => /12 juegos|1\d juegos|2\d juegos/.test(SECCIONES.find(s => s.id === 'juegos').d)), 'el menú cuenta los juegos nuevos: ' + await p.evaluate(() => SECCIONES.find(s => s.id === 'juegos').d));
      // respaldo: crear, quitar datos, restaurar
      await p.evaluate(() => go('respaldo')); await p.waitForTimeout(300);
      const dl = p.waitForEvent('download', { timeout: 20000 });
      await p.click('#rpClaro');
      const d = await dl, f = await d.path();
      ok(/AprendeYJuega-respaldo-.*\.json(\.gz)?$/.test(d.suggestedFilename()), 'respaldo creado: ' + d.suggestedFilename());
      const sinClave = await p.evaluate(async () => { const r = await RESPALDO.crear(); return !JSON.stringify(r).includes('gsk_') && !JSON.stringify(r).includes('AIzaPRUEBA'); });
      ok(sinClave, 'el respaldo no lleva las claves');
      await p.evaluate(() => { localStorage.removeItem('aj_perfiles'); });
      await p.setInputFiles('#rpArch', f); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => JSON.parse(localStorage.getItem('aj_perfiles') || '[]').some(x => x.nombre === 'Jana')), 'restaurar devuelve el perfil de Jana: ' + await p.$eval('#rpMsg', e => e.textContent));
    }
    ok(!errs.length, `[${red}] sin errores de página ${errs.slice(0, 3).join(' | ')}`);
    await ctx.close();
  }
  await nav.close();
  console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas de la 2.8 pasaron.'); process.exit(fallas ? 1 : 0);
})();
