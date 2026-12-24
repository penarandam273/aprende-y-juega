// Prueba del 🧠 cerebro de Azure (opcional): Azure OpenAI simulado, sin claves reales.
// Uso: node herramientas/pruebas/prueba-cerebro.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await nav.newContext()).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let modo = 'bien', llamadas = [], agentePaso = 0;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
  await p.route(/^https?:\/\//, async r => {
    const q = r.request(), u = q.url();
    if (/\.openai\.azure\.com\//.test(u)) {
      if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const b = JSON.parse(q.postData() || '{}'); llamadas.push({ u, h: q.headers(), b });
      if (modo === 'caducado') return r.fulfill({ status: 401, headers: cors, body: '{"error":{"code":"401"}}' });
      if (modo === 'nuevo' && b.max_tokens) return r.fulfill({ status: 400, headers: cors, body: '{"error":{"message":"Unsupported parameter: \'max_tokens\' is not supported with this model. Use \'max_completion_tokens\' instead."}}' });
      let msg;
      if (b.tools) { agentePaso++; msg = agentePaso % 2 ? { role: 'assistant', content: '', tool_calls: [{ id: 't1', type: 'function', function: { name: 'guardar_idea_mejora', arguments: '{"idea":"un juego de dinosaurios"}' } }] } : { role: 'assistant', content: '¡Listo! Guardé tu **idea de dinosaurios** para papá.' }; }
      else { const u0 = b.messages[b.messages.length - 1].content; msg = { role: 'assistant', content: /tema «/.test(u0) ? '**Explicación** sencilla.\n- Ejemplo de la vida real\n- Pregunta 1 y 2' : 'Los gatos **ronronean** porque vibran los músculos de la laringe; lo hacen cuando están tranquilos y felices.' }; }
      return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ choices: [{ message: msg }], usage: { total_tokens: 120 } }) });
    }
    return r.abort();
  });
  await p.goto(URL0); await p.waitForTimeout(2500);
  await p.evaluate(() => { const v = AJ.get(); delete v.groq; delete v.clave; v.azureCerebro = { url: 'https://prueba-sena.openai.azure.com/', clave: 'CLAVE-PRUEBA', modelo: 'gpt-4o-mini' }; AJ.set(v); });
  ok(await p.evaluate(() => AZCEREBRO.usable()), 'el cerebro de Azure queda conectado');
  const preguntar = async (t, ms = 2500) => { await p.fill('#haciQ', t); await p.keyboard.press('Enter'); await p.waitForTimeout(ms); return p.$eval('#haciC', c => c.lastElementChild.innerHTML); };
  await p.evaluate(() => HACI.abrir());
  const r1 = await preguntar('por qué los gatos ronronean cuando están felices');
  ok(/laringe/.test(r1) && llamadas.length === 1, 'Aura responde pensando con Azure');
  const l0 = llamadas[0];
  ok(/\/openai\/deployments\/gpt-4o-mini\/chat\/completions\?api-version=2024-10-21/.test(l0.u) && l0.h['api-key'] === 'CLAVE-PRUEBA' && /seguridad|niñ|Aura|Haci/i.test(l0.b.messages[0].content), 'la llamada va al modelo desplegado, con la clave y las reglas de seguridad de Aura');
  await p.waitForTimeout(400);
  ok(await p.evaluate(async () => (await AZCEREBRO.contar()) === 1), 'la respuesta queda aprendida en la tablet');
  // ¡caduca la cuenta del SENA!
  modo = 'caducado'; const antes = llamadas.length;
  await p.evaluate(async () => { try { await AZCEREBRO.responder('hola', { max: 50 }); } catch (e) { } });
  ok(await p.evaluate(() => !AZCEREBRO.usable() && /caducado/.test(AZCEREBRO.estado().fallo)), 'cuando Azure responde 401, la app anota que caducó y deja de llamarlo por 24 h');
  const r2 = await preguntar('¿por qué ronronean los gatos felices?', 1500);
  ok(/laringe/.test(r2) && /Lo aprendí con Azure/.test(r2) && llamadas.length === antes + 1, 'después de caducar, Aura responde con lo que aprendió (sin llamar a Azure)');
  const r3 = await preguntar('qué es la fotosíntesis', 1500);
  ok(/luz|energ|plant/i.test(r3), 'las demás preguntas siguen con lo que sabe la tablet');
  // aprender temas
  modo = 'bien'; await p.evaluate(() => store.set('azcer_estado', {}));
  const n = await p.evaluate(async () => AZCEREBRO.estudiar(3));
  const tema = await p.evaluate(() => TAR_MATERIAS[0].fichas[0][0]);
  const rec = await p.evaluate(async t => { const x = await AZCEREBRO.recordar('explícame ' + t); return x && x.h; }, tema);
  ok(n === 3 && rec && /Ejemplo de la vida real/.test(rec), `«Aprender temas» guardó ${n} explicaciones (por ejemplo «${tema}»)`);
  // modelos nuevos (gpt-5 / o-series)
  modo = 'nuevo'; const k0 = llamadas.length;
  const t5 = await p.evaluate(async () => AZCEREBRO.responder('cuéntame un dato curioso del mar', { max: 200 }));
  const ult = llamadas[llamadas.length - 1];
  ok(t5 && ult.b.max_completion_tokens === 200 && !ult.b.max_tokens && /2025-04-01-preview/.test(ult.u) && llamadas.length === k0 + 2, 'con modelos nuevos se reintenta solo con max_completion_tokens');
  modo = 'bien';
  // agente con herramientas
  const ra = await preguntar('prepara una sorpresa de dinosaurios para mi hermana', 3000);
  const ideas = await p.evaluate(() => JSON.stringify(store.get('haci_ideas', store.get('aj_ideas', []))));
  ok(/dinosaurios/.test(ra) && llamadas.some(x => x.b.tools), 'el agente usa sus herramientas con el cerebro de Azure (sin Groq)');
  // Foundry: URI de destino y endpoint /models
  const d = await p.evaluate(() => [AZCEREBRO.direccion({ url: 'https://x.services.ai.azure.com/models', modelo: 'Phi-4' }), AZCEREBRO.direccion({ url: 'https://x.cognitiveservices.azure.com/openai/deployments/mi-gpt/chat/completions?api-version=2025-01-01-preview' })]);
  ok(/x\.services\.ai\.azure\.com\/models\/chat\/completions\?api-version=/.test(d[0]) && /mi-gpt\/chat\/completions\?api-version=2025-01-01-preview/.test(d[1]), 'sirve el punto de conexión de Foundry y el URI de destino completo');
  // respaldo
  const rp = await p.evaluate(async () => { const r = await RESPALDO.crear(); return { clave: JSON.stringify(r).includes('CLAVE-PRUEBA'), mente: (r.bd.mente || []).length }; });
  ok(!rp.clave && rp.mente >= 4, `el respaldo lleva ${rp.mente} respuestas aprendidas y no lleva la clave`);
  // pantalla de ajustes
  await p.evaluate(() => AZCEREBRO.ajustes()); await p.waitForTimeout(500);
  const txt = await p.$eval('#modal', e => e.textContent);
  ok(/Nada depende de Azure/.test(txt) && /Respuestas aprendidas en la tablet: \d+/.test(txt), 'la pantalla del cerebro explica que nada depende de Azure y cuenta lo aprendido');
  await p.evaluate(() => { cerrarModal(); AZURE.ajustes(); }); await p.waitForTimeout(300);
  ok(await p.$('#azCer') !== null, 'desde 🔷 Azure se llega al 🧠 Cerebro');
  ok(!errs.length, 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await nav.close();
  console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas del cerebro de Azure pasaron.'); process.exit(fallas ? 1 : 0);
})();
