// Prueba de la 2.13: léxico de 42.000 palabras, pensadores y refranes, Idiomas con Aura y cuentas de Google desde el PC.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await (await nav.newContext()).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    window.__enlace = 'aprendejuega://conectar?nombre=Jana&url=' + encodeURIComponent('https://script.google.com/macros/s/PRUEBA_JANA/exec') + '&token=0123456789abcdef0123456789abcdef01234567';
    const base = { tomarEnlace: () => { const e = window.__enlace; window.__enlace = ''; return e; }, versionApp: () => '2.13.1018|1018', puedeInstalar: () => true, canListen: () => false, azurePedir: undefined, actualizarDesde: undefined };
    window.Android = new Proxy(base, { get: (t, k) => k in t ? t[k] : (k === 'then' ? undefined : (() => '')), has: (t, k) => k in t });
  });
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await p.route(/^https?:\/\//, r => {
    const u = r.request().url();
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (/script\.google\.com\/macros\/s\/PRUEBA_/.test(u)) {
      const b = JSON.parse(r.request().postData() || '{}'), correo = /JANA/.test(u) ? 'janamendozap@gmail.com' : 'papa@gmail.com';
      if (b.token !== '0123456789abcdef0123456789abcdef01234567') return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"ok":false,"error":"Token incorrecto"}' });
      return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(b.accion === 'version' ? { ok: true, version: 3 } : { ok: true, correo }) });
    }
    if (/\.openai\.azure\.com\//.test(u)) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: '{"respuesta":"Très bien ! Et toi, tu as quel âge ?","traduccion":"¡Muy bien! ¿Y tú cuántos años tienes?","correccion":"Je m\'appelle Jana.","explicacion":"Se dice «je m\'appelle», no «je suis appelle».","puntos":7}' } }], usage: { total_tokens: 40 } }) });
    return r.abort();
  });
  await p.goto(URL0); await p.waitForTimeout(3000);
  // ---- conexión de Drive desde el PC (enlace) ----
  const mod = await p.$eval('#modal', e => e.textContent).catch(() => '');
  ok(/Drive conectado/.test(mod) && /janamendozap@gmail\.com/.test(mod) && /versión 3/.test(mod), 'el enlace del PC conecta el Drive y reconoce la cuenta (janamendozap, script v3)');
  ok(await p.evaluate(() => TGOOGLE.lista() && TGOOGLE.cfg().url.includes('PRUEBA_JANA') && GCUENTAS.lista().length === 1), 'la cuenta queda guardada y activa');
  await p.evaluate(() => cerrarModal());
  const r2 = await p.evaluate(async () => { await GCUENTAS.agregar({nombre: 'Papá', url: 'https://script.google.com/macros/s/PRUEBA_PAPA/exec', token: '0123456789abcdef0123456789abcdef01234567'}); return [GCUENTAS.lista().length, TGOOGLE.cfg().url.includes('PAPA')]; });
  ok(r2[0] === 2 && r2[1], 'se puede agregar otra cuenta (papá) y usarla');
  await p.evaluate(() => GCUENTAS.pantalla()); await p.waitForTimeout(300);
  const pg = await p.$eval('#modal', e => e.textContent);
  ok(/janamendozap@gmail\.com/.test(pg) && /papa@gmail\.com/.test(pg) && /Conectar-Drive/.test(pg), 'la pantalla ☁️ Google lista las cuentas con su correo y explica cómo conectar desde el PC');
  await p.evaluate(() => cerrarModal());
  const malo = await p.evaluate(async () => { try { await GCUENTAS.agregar({url: 'https://script.google.com/macros/s/PRUEBA_X/exec', token: 'ffffffffffffffffffffffffffffffff'}); return 'no falló'; } catch (e) { return e.message; } });
  ok(/Token incorrecto/.test(malo), 'con un token equivocado avisa y no se conecta');
  // ---- léxico ----
  const lx = await p.evaluate(async () => { const a = await LEXICO.buscar('efímero'), b = await LEXICO.buscar('fuimos'), c = await LEXICO.buscar('resiliencias'), d = await LEXICO.empiezan('ubic', 5); return [a && a.def, b && b.palabra, c && c.palabra, d.map(x => x.palabra)]; });
  ok(/dura poco/.test(lx[0]) && lx[1] === 'ir' && lx[2] === 'resiliencia' && lx[3].includes('ubicuo'), `el diccionario encuentra palabras, conjugaciones y plurales (fuimos → ${lx[1]}; ${lx[3].join(', ')})`);
  await p.evaluate(() => { go('saberes'); }); await p.waitForTimeout(800);
  ok(/42\.000 palabras/.test(await p.textContent('#view')) && /Pensadores/.test(await p.textContent('#view')), 'Saberes muestra 42.000 palabras y la sección de pensadores');
  await p.evaluate(() => sbLexico()); await p.fill('#dxQ', 'procrastinar'); await p.waitForTimeout(900);
  ok(/Posponer/.test(await p.textContent('#dxR')), 'el buscador del léxico muestra el significado mientras se escribe');
  await p.evaluate(() => sbLexQuiz(2)); await p.waitForTimeout(1500);
  ok((await p.$$('[data-k]')).length === 4, 'el quiz de léxico por niveles funciona');
  await p.evaluate(() => { HACI.abrir(); }); await p.fill('#haciQ', '¿qué significa ubicuo?'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  ok(/presente a un mismo tiempo en todas partes/.test(await p.$eval('#haciC', c => c.textContent)), 'Aura responde «qué significa…» con el diccionario, sin internet');
  await p.evaluate(() => HACI.cerrar && HACI.cerrar());
  // ---- pensadores y refranes ----
  ok(await p.evaluate(() => SAB_REFRANES.length >= 220 && SAB_PENSADORES.length >= 120), 'hay más de 220 refranes y más de 120 frases de pensadores');
  await p.evaluate(() => sbPensadores()); await p.fill('#pnQ', 'Séneca'); await p.waitForTimeout(300);
  ok(/Séneca/.test(await p.textContent('#pnL')), 'se buscan frases por autor');
  await p.evaluate(() => sbPensQuiz()); ok((await p.$$('[data-k]')).length === 4, 'el juego «¿Quién lo dijo?» funciona');
  ok(await p.evaluate(() => SABERES_BUSCAR('frase de Confucio aprender', 4).some(x => x.de === 'Pensadores')), 'el buscador de Saberes encuentra frases de pensadores');
  // ---- idiomas ----
  await p.evaluate(() => go('idiomas')); await p.waitForTimeout(400);
  ok((await p.$$('[data-lg]')).length === 5 && /Nivel A1/.test(await p.textContent('#view')), 'Idiomas con Aura: 5 idiomas y empieza en A1');
  await p.click('[data-lg="fr"]'); await p.waitForTimeout(300);
  ok(/Francés · Nivel A1/.test(await p.textContent('#view')), 'cambia a francés');
  await p.evaluate(() => IDI.leccion()); await p.waitForTimeout(300);
  const palabra = await p.evaluate(() => document.querySelectorAll('#view h2')[1].textContent);
  const xp0 = await p.evaluate(() => IDI.est().xp);
  await p.evaluate(() => { const w = document.querySelectorAll('#view h2')[1].firstChild.textContent.trim(); const v = IDI_VOCAB.find(x => x.t[2] === w); [...document.querySelectorAll('[data-k]')].find(b => b.textContent === v.t[0]).click(); });
  await p.waitForTimeout(300);
  ok(await p.evaluate(x => IDI.est().xp > x && Object.keys(IDI.est().vistas).length === 1, xp0), `la lección enseña palabras (${palabra.replace('🔊', '').trim()}) y da XP al acertar`);
  ok(await p.evaluate(() => { const r = IDI.comparar('Je m\'appelle Ana', ['je m\'appelle anna']); return r.nota >= 60 && r.nota < 100; }), 'la pronunciación se califica palabra por palabra');
  await p.evaluate(() => { IDI.charlas(); }); await p.click('[data-g="0"]'); await p.waitForTimeout(200);
  await p.click('[data-r="0"]'); await p.waitForTimeout(2100);
  ok(/Quel âge/.test(await p.textContent('#view')), 'la conversación guiada avanza al responder');
  await p.evaluate(() => { const v = AJ.get(); v.azureCerebro = {url: 'https://p.openai.azure.com/', clave: 'X', modelo: 'gpt-4o-mini'}; AJ.set(v); store.set('azcer_estado', {}); IDI.charlas(); });
  await p.click('[data-e="0"]'); await p.waitForTimeout(800); await p.fill('#lbQ', 'Je suis appelle Jana'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  const lb = await p.textContent('#lbC');
  ok(/Mejor así/.test(lb) && /je m'appelle/i.test(lb) && /quel âge/i.test(lb), 'la conversación libre con el cerebro responde en francés y corrige el error');
  await p.evaluate(() => { const s = IDI.est(); s.xp = 320; store.set('idi_fr', s); IDI.examen(); });
  for (let k = 0; k < 10; k++) {
    await p.evaluate(() => {
      const L = IDI_LENGUAS[IDI.lengua()].i, h = document.querySelector('#view h3');
      if (document.querySelector('[data-w]')) { const ob = IDI_FRASES.find(f => h.textContent.includes(f.t[0])).t[L]; const piezas = [...document.querySelectorAll('[data-w]')]; ob.split(' ').forEach(w => piezas.find(b => b.textContent === w && !b.disabled).click()); return; }
      const bs = [...document.querySelectorAll('[data-k]')]; if (!bs.length) return;
      let v = null; const m = h.textContent.match(/«(.+)»/);
      if (m) v = IDI_VOCAB.find(x => x.t[L] === m[1]); else { const o = h.querySelector('button').getAttribute('onclick'); const w = JSON.parse(o.match(/IDI\.habla\((".*?")/)[1]); v = IDI_VOCAB.find(x => x.t[L] === w); }
      bs.find(b => b.textContent === v.t[0]).click();
    });
    await p.waitForTimeout(1350);
  }
  ok(/Ahora estás en el nivel/.test(await p.textContent('#view')) && await p.evaluate(() => IDI.est().examen.A2 === true), 'con el examen aprobado sube a A2');
  ok(!errs.length, 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await nav.close(); console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas de la 2.13 pasaron.'); process.exit(fallas ? 1 : 0);
})();
