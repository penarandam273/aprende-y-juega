// Prueba de Azure (opcional) en Aprende y Juega: voz con audios guardados, pronunciación y qué pasa cuando caduca.
// Azure se simula (no se usa ninguna clave real). Uso: node herramientas/pruebas/prueba-azure.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
const mp3 = '/tmp/aj-az.mp3'; if (!fs.existsSync(mp3)) execSync(`ffmpeg -loglevel error -y -f lavfi -i "sine=frequency=440:duration=0.4" -ar 24000 -ac 1 -b:a 48k ${mp3}`);
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await nav.newContext({ permissions: ['microphone'] });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let modo = 'bien', ttsLlamadas = 0, sttLlamadas = 0, cabeceras = null;
  await p.route(/^https?:\/\//, async r => {
    const u = r.request().url();
    if (/tts\.speech\.microsoft\.com/.test(u)) { ttsLlamadas++; cabeceras = r.request().headers(); if (modo === 'caducado') return r.fulfill({ status: 401, body: '' }); return r.fulfill({ status: 200, contentType: 'audio/mpeg', body: fs.readFileSync(mp3), headers: { 'access-control-allow-origin': '*' } }); }
    if (/stt\.speech\.microsoft\.com/.test(u)) { sttLlamadas++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ RecognitionStatus: 'Success', DisplayText: 'Butterfly.', NBest: [{ Display: 'Butterfly.', PronunciationAssessment: { AccuracyScore: 88, FluencyScore: 92, CompletenessScore: 100, PronScore: 90 }, Words: [{ Word: 'butterfly', PronunciationAssessment: { AccuracyScore: 88, ErrorType: 'None' } }] }] }) }); }
    return r.abort();
  });
  await p.route(/^https:\/\/[a-z0-9]+\.(tts|stt)\.speech\.microsoft\.com\/.*/, r => r.fallback());
  await p.goto(URL0); await p.waitForTimeout(2500);
  // conectar Azure (región y clave de prueba)
  await p.evaluate(() => { const v = AJ.get(); v.azure = { region: 'eastus', clave: 'CLAVE-DE-PRUEBA', voz: true }; AJ.set(v); });
  // CORS en el navegador: la prueba responde con access-control; en la tablet la llamada la hace Android
  const h1 = await p.evaluate(async () => { const t0 = performance.now(); const ok = await AZURE.hablar('Hola, soy Aura', 'es-CO'); return { ok, ms: Math.round(performance.now() - t0) }; });
  ok(h1.ok && ttsLlamadas === 1, `con Azure, Aura habla con voz de Azure (${h1.ms} ms)`);
  ok(cabeceras && cabeceras['ocp-apim-subscription-key'] === 'CLAVE-DE-PRUEBA' && /ssml/.test(cabeceras['content-type']), 'la llamada lleva la clave y el SSML con la voz');
  const h2 = await p.evaluate(async () => AZURE.hablar('Hola, soy Aura', 'es-CO'));
  ok(h2 && ttsLlamadas === 1, 'la segunda vez usa el audio guardado en la tablet (no vuelve a llamar a Azure)');
  // guardar voces para sin internet
  const n = await p.evaluate(async () => AZURE.guardarVoces(['Very good!', 'Try again.', 'Perfect!'], 'en-US'));
  ok(n === 3, `«Guardar voces para sin internet» guardó ${n} audios`);
  // pronunciación con Azure (micrófono simulado)
  const r = await p.evaluate(async () => { const d = document.createElement('div'); document.body.appendChild(d); const x = await AZURE.evaluar('butterfly', d); return { x, html: d.textContent }; });
  ok(r.x.total === 90 && /90\/100/.test(r.html) && sttLlamadas === 1, `pronunciación calificada por Azure: ${r.x.total}/100 · ${r.html.replace(/\s+/g, ' ').slice(0, 60)}`);
  const wav = await p.evaluate(async () => { const w = await AZURE.grabar(0.5); return [w.length, String.fromCharCode(...w.slice(0, 4)), new DataView(w.buffer).getUint32(24, true)]; });
  ok(wav[1] === 'RIFF' && wav[2] === 16000, `el audio grabado es WAV de 16 kHz (${wav[0]} bytes)`);
  // ¡caduca! Azure responde 401
  modo = 'caducado';
  const h3 = await p.evaluate(async () => AZURE.hablar('Una frase nueva que no está guardada', 'es-CO'));
  ok(h3 === false, 'cuando Azure caduca, una frase nueva sale con la voz de Android (no se queda muda)');
  const est = await p.evaluate(() => AZURE.estado());
  ok(/caducado|clave/.test(est.fallo) && est.hasta > Date.now() + 3600000, 'la app anota que caducó y deja de llamar a Azure por 24 h');
  const antes = ttsLlamadas;
  const h4 = await p.evaluate(async () => [await AZURE.hablar('Hola, soy Aura', 'es-CO'), await AZURE.hablar('Perfect!', 'en-US'), await AZURE.hablar('Otra frase nueva', 'es-CO')]);
  ok(h4[0] && h4[1] && !h4[2] && ttsLlamadas === antes, 'después de caducar, los audios guardados siguen sonando y no se llama más a Azure');
  ok(await p.evaluate(() => !AZURE.usable()), 'el botón 🎯 Calificar (Azure) se esconde; la pronunciación con el micrófono de Android sigue');
  // Aura no se traba: habla() sigue respondiendo
  await p.evaluate(() => HACI.abrir()); await p.fill('#haciQ', 'qué es la entropía'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  ok(/desorden/.test(await p.$eval('#haciC', c => c.lastElementChild.textContent)), 'Aura sigue respondiendo con Azure caducado');
  // el respaldo no lleva la clave de Azure pero sí los audios
  const rp = await p.evaluate(async () => { const r = await RESPALDO.crear(); return { clave: JSON.stringify(r).includes('CLAVE-DE-PRUEBA'), voces: (r.bd.voces || []).length }; });
  ok(!rp.clave && rp.voces >= 4, `el respaldo lleva ${rp.voces} audios de Azure y no lleva la clave`);
  // ajustes
  await p.evaluate(() => AZURE.ajustes()); await p.waitForTimeout(400);
  ok(/Nada depende de Azure/.test(await p.$eval('#modal', e => e.textContent)) && /caduc/.test(await p.$eval('#azMsg', e => e.textContent)), 'la pantalla de Azure explica que nada depende de Azure y muestra que caducó');
  ok(!errs.length, 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await nav.close();
  console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas de Azure pasaron.'); process.exit(fallas ? 1 : 0);
})();
