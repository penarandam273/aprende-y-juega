// Prueba de la 2.10: Estudio de YouTube, cerebro común en programación, juegos al Drive y conocimiento comprimido
// en el Drive (Apps Script simulado, con gzip como el real). Uso: node herramientas/pruebas/prueba-2.10.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), zlib = require('zlib'), fs = require('fs'), { execSync } = require('child_process');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
const mp3 = '/tmp/aj-az.mp3'; if (!fs.existsSync(mp3)) execSync(`ffmpeg -loglevel error -y -f lavfi -i "sine=frequency=440:duration=0.4" -ar 24000 -ac 1 -b:a 48k ${mp3}`);
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await nav.newContext({ acceptDownloads: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  // ---- Apps Script simulado (mismo comportamiento que Codigo.gs v3) ----
  const drive = {}, subidas = []; let ttsN = 0;
  const gs = body => {
    const q = JSON.parse(body);
    if (q.token !== 'TOKEN-PRUEBA') return { ok: false, error: 'Token incorrecto' };
    if (q.accion === 'con_estado') return { ok: true, ranuras: { A: drive['A.json'] || null, B: drive['B.json'] || null } };
    if (q.accion === 'con_subir') {
      const b = Buffer.from(q.b64, 'base64'), dato = q.gz ? b : zlib.gzipSync(b);
      if (q.parte === 0) drive[q.ranura + '.json'] = { ranura: q.ranura, completa: false, fecha: Date.now() };
      drive[q.ranura + '-' + q.parte] = dato.toString('base64');
      if (q.parte === q.total - 1) drive[q.ranura + '.json'] = { ranura: q.ranura, completa: true, partes: q.total, fecha: Date.now(), gzApp: !!q.gz };
      return { ok: true };
    }
    if (q.accion === 'con_bajar') { const m = drive[q.ranura + '.json'], gz = Buffer.from(drive[q.ranura + '-' + q.parte], 'base64'); return { ok: true, b64: (m.gzApp ? gz : zlib.gunzipSync(gz)).toString('base64') }; }
    if (q.accion === 'subir_archivo' || q.accion === 'guardar_doc') { subidas.push(q); return { ok: true, url: 'https://drive.google.com/file/d/x', id: 'x' }; }
    return { ok: false, error: 'Acción desconocida' };
  };
  await p.route(/^https?:\/\//, async r => {
    const q = r.request(), u = q.url();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (/script\.google\.com/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(gs(q.postData())) });
    if (/tts\.speech\.microsoft\.com/.test(u)) { ttsN++; return r.fulfill({ status: 200, contentType: 'audio/mpeg', headers: cors, body: fs.readFileSync(mp3) }); }
    if (/\.openai\.azure\.com\//.test(u)) {
      const b = JSON.parse(q.postData()), t = b.messages[b.messages.length - 1].content; let c;
      if (/Inventa 8 ideas/.test(t)) c = '- Volcanes que explotan en casa\n- 3 datos del Sol que no sabías\n- ¿Por qué el cielo es azul?';
      else if (/guion completo/.test(t)) c = '[GANCHO · 0:00] ¿Sabías que el Sol es una estrella?\n\n[PRESENTACIÓN · 0:05] ¡Hola!\n\n[PARTE 1 · 0:10] El Sol da luz.\n\n[CIERRE · 0:50] ¡Suscríbete!';
      else if (/TITULOS:/.test(t)) c = 'TITULOS:\n- El Sol en 1 minuto ☀️\n- ¿Qué es el Sol?\nDESCRIPCION:\nAprende sobre el Sol.\n#sol #ciencia\nETIQUETAS:\nsol, estrella, ciencia';
      else if (/videojuegos/.test(t)) c = 'Aquí está:\n```js\nlet p = 0;\ncadaCuadro(dt => { limpiar("#123"); texto("Puntos " + p, 20, 30); });\n```';
      else c = 'Respuesta de **Azure**.';
      return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: c } }], usage: { total_tokens: 50 } }) });
    }
    return r.abort();
  });
  await p.goto(URL0); await p.waitForTimeout(2500);
  // ---- Estudio de YouTube sin cerebro (plantillas) ----
  await p.evaluate(() => { const v = AJ.get(); delete v.groq; delete v.clave; AJ.set(v); go('youtube'); });
  ok(await p.evaluate(() => SECCIONES.some(s => s.id === 'youtube') && view.querySelectorAll('.tile').length === 7), 'la sección 🎬 Estudio de YouTube aparece con sus 7 herramientas');
  await p.evaluate(() => YT.ideas()); await p.click('[data-cat="ingles"]');
  const nIdeas = await p.$$eval('[data-idea]', l => l.length);
  ok(nIdeas >= 5, `sin internet propone ${nIdeas} ideas de videos`);
  await p.click('[data-idea]'); await p.click('#gPlan');
  const g = await p.$eval('#gTxt', e => e.value);
  ok(/\[GANCHO/.test(g) && /\[CIERRE/.test(g) && /segundos/.test(await p.$eval('#gCont', e => e.textContent)), 'la plantilla arma el guion con gancho, partes y cierre, y calcula cuánto dura');
  await p.click('#gGuard'); await p.evaluate(() => YT.textos()); await p.waitForTimeout(200);
  ok((await p.$$eval('[data-t]', l => l.length)) === 5 && /#/.test(await p.$eval('#tDesc', e => e.value)), 'propone 5 títulos, descripción con hashtags y etiquetas');
  await p.evaluate(() => YT.miniatura()); await p.waitForTimeout(300);
  const px = await p.evaluate(() => { const c = $('#mCan'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] + d[i + 1] + d[i + 2] > 30) n++; return [c.width, c.height, n]; });
  ok(px[0] === 1080 && px[1] === 1920 && px[2] > 100, `la miniatura se dibuja (${px[0]}×${px[1]}, vertical para Shorts)`);
  await p.click('#mVer'); ok(await p.$eval('#mCan', c => c.width === 1280 && c.height === 720), 'y en horizontal 1280×720 para videos largos');
  await p.evaluate(() => YT.prompter()); await p.click('#pPlay'); await p.waitForTimeout(700);
  const mov = await p.$eval('#pTxt', e => e.style.transform); await p.click('#pCer');
  ok(/translateY\(-\d/.test(mov) && !(await p.$('#ytPrompter')), 'el teleprompter avanza solo y se cierra');
  await p.evaluate(() => YT.plan()); ok((await p.$$('[data-est]')).length === 1, 'el plan de videos muestra el video y su estado');
  await p.evaluate(() => YT.seguro()); ok(/14 años/.test(await p.textContent('#view')) && /AdSense/.test(await p.textContent('#view')), 'Canal seguro explica la edad en Colombia, permisos de papá y monetización');
  // ---- con el cerebro de Azure ----
  await p.evaluate(() => { const v = AJ.get(); v.azureCerebro = { url: 'https://prueba.openai.azure.com/', clave: 'CLAVE-CEREBRO', modelo: 'gpt-4o-mini' }; v.azure = { region: 'eastus', clave: 'CLAVE-VOZ', voz: true }; AJ.set(v); store.set('azcer_estado', {}); });
  await p.evaluate(() => YT.ideas()); await p.click('#ytIA'); await p.waitForTimeout(900);
  ok(/Volcanes que explotan/.test(await p.textContent('#ytIdeas')), 'con Azure, Aura inventa ideas');
  await p.evaluate(() => YT.guion()); await p.click('#gIA'); await p.waitForTimeout(900);
  ok(/el Sol es una estrella/.test(await p.$eval('#gTxt', e => e.value)), 'con Azure, Aura escribe el guion');
  await p.evaluate(() => YT.textos()); await p.click('#tIA'); await p.waitForTimeout(900);
  ok(/El Sol en 1 minuto/.test(await p.textContent('#tTit')) && /estrella/.test(await p.$eval('#tTags', e => e.value)), 'con Azure, escribe títulos, descripción y etiquetas');
  const nar = await p.evaluate(async () => (await AZURE.narrar('Hola. '.repeat(400), 'es-CO')).length);
  ok(nar > 3000 && ttsN >= 2, `narra el guion largo con voz de Azure en ${ttsN} partes y une el mp3`);
  // ---- programación con el cerebro común ----
  const cod = await p.evaluate(async () => progIACodigo('un juego del sol'));
  ok(/cadaCuadro/.test(cod) && !/<p>|```/.test(cod), 'Aura crea tu juego funciona con Azure (sin Gemini) y entrega el código limpio');
  ok(await p.evaluate(() => { let si = false; conIA(() => { si = true; }); return si; }), 'las actividades con IA ya no piden la clave de Gemini si hay otro cerebro');
  // ---- Google: juego y miniatura al Drive ----
  await p.evaluate(() => tSet('google', { url: 'https://script.google.com/macros/s/PRUEBA/exec', token: 'TOKEN-PRUEBA' }));
  await p.evaluate(() => progEditor(PROG_PLANTILLAS[0].id)); await p.click('#aDrive'); await p.waitForTimeout(800);
  ok(subidas.some(s => s.accion === 'subir_archivo' && s.materia === 'Mis juegos' && /\.html$/.test(s.nombre)), 'el juego se guarda en el Drive, carpeta «Mis juegos»');
  await p.evaluate(() => YT.guion()); await p.click('#gDoc'); await p.waitForTimeout(800);
  ok(subidas.some(s => s.accion === 'guardar_doc' && s.doc.materia === 'Canal de YouTube' && s.doc.bloques.some(b => b.t === 'h')), 'el guion se guarda como Google Docs en «Canal de YouTube»');
  // ---- conocimiento comprimido en el Drive ----
  await p.evaluate(async () => { await AZCEREBRO.aprender('por qué el cielo es azul de día', '<p>Por la luz del Sol.</p>'); });
  const s1 = await p.evaluate(async () => RESPALDO.subirNube());
  const s2 = await p.evaluate(async () => RESPALDO.subirNube());
  const s3 = await p.evaluate(async () => RESPALDO.subirNube());
  ok(/copia A/.test(s1) && /copia B/.test(s2) && /copia A/.test(s3) && Object.keys(drive).filter(k => /\.json$/.test(k)).length === 2, 'las copias se turnan A → B → A: en el Drive solo quedan 2');
  const crudo = Buffer.concat(Object.keys(drive).filter(k => /^A-\d+$/.test(k)).map(k => Buffer.from(drive[k], 'base64')));
  const txt = zlib.gunzipSync(crudo).toString();
  ok(crudo.length < txt.length && !/CLAVE-CEREBRO|CLAVE-VOZ|TOKEN-PRUEBA/.test(txt) && /cielo es azul/.test(txt), `queda comprimido en el Drive (${(crudo.length / 1024).toFixed(0)} KB de ${(txt.length / 1024).toFixed(0)} KB), con lo aprendido y sin claves`);
  await p.evaluate(async () => { const d = await new Promise(ok => { const r = indexedDB.open('aj_mente'); r.onsuccess = () => ok(r.result); }); await new Promise(ok => { const t = d.transaction('r', 'readwrite'); t.objectStore('r').clear(); t.oncomplete = ok; }); d.close(); });
  const b = await p.evaluate(async () => RESPALDO.bajarNube());
  const vuelve = await p.evaluate(async () => new Promise(ok => { const r = indexedDB.open('aj_mente'); r.onsuccess = () => { const q = r.result.transaction('r').objectStore('r').count(); q.onsuccess = () => ok(q.result); }; }));
  ok(/Respaldo del/.test(b) && vuelve >= 1, `«Traer del Drive» recupera lo aprendido (${vuelve} respuestas)`);
  await p.evaluate(() => go('respaldo')); await p.waitForTimeout(300);
  ok(/Conocimiento comprimido en el Drive/.test(await p.textContent('#view')) && /2 copias que se turnan/.test(await p.textContent('#view')), 'la pantalla de Respaldo tiene el conocimiento comprimido en el Drive');
  ok(!errs.length, 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await nav.close();
  console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas de la 2.10 pasaron.'); process.exit(fallas ? 1 : 0);
})();
