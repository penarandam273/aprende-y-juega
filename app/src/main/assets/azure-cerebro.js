// Aprende y Juega · 🧠 Cerebro de Azure (opcional): Aura piensa con un modelo de Azure OpenAI / Azure AI Foundry
// mientras la cuenta de estudiante (SENA) esté activa. NADA depende de Azure:
// - Cada respuesta del cerebro se guarda para siempre en la tablet («lo que Aura aprendió») y se usa sin internet.
// - «📚 Aprender temas» le pide a Azure explicaciones de los temas de las materias y las deja guardadas.
// - Si Azure responde que la clave no sirve (caducó o se canceló), la app deja de llamarlo y sigue con Groq, Gemini
//   o lo que sabe en la tablet. Lo aprendido viaja en el respaldo de Claro drive.
'use strict';

const AZCEREBRO = (() => {
  const HOSTS = /^https:\/\/[a-z0-9-]+\.(openai\.azure\.com|cognitiveservices\.azure\.com|services\.ai\.azure\.com|inference\.ai\.azure\.com|models\.ai\.azure\.com)(\/|$)/i;
  const MAX_MENTE = 3000;
  const cfg = () => (typeof AJ !== 'undefined' && AJ.get().azureCerebro) || {url: '', clave: '', modelo: ''};
  const lista = () => { const c = cfg(); return !!(c.url && c.clave && HOSTS.test(c.url)); };
  const estado = () => store.get('azcer_estado', {});
  const ponerEstado = e => store.set('azcer_estado', Object.assign(estado(), e));
  const dormido = () => Date.now() < (estado().hasta || 0);
  const usable = () => lista() && !dormido() && navigator.onLine !== false;
  const n0 = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- dirección de la llamada ----------
  // Sirve el «Punto de conexión» (https://NOMBRE.openai.azure.com/) o el «URI de destino» completo que muestra Foundry.
  function direccion(c, ver) {
    let u = String(c.url || '').trim();
    if (/\/chat\/completions/.test(u)) {
      if (ver) u = u.replace(/api-version=[^&]+/, 'api-version=' + ver);
      return u;
    }
    u = u.replace(/\/+$/, '');
    if (/\/models$/.test(u)) return u + '/chat/completions?api-version=' + (ver || '2024-05-01-preview');
    u = u.replace(/\/openai(\/.*)?$/, '');
    return u + '/openai/deployments/' + encodeURIComponent(c.modelo || 'gpt-4o-mini') + '/chat/completions?api-version=' + (ver || '2024-10-21');
  }
  const conModeloEnCuerpo = c => /\/models(\/|$)/.test(String(c.url));

  function revisar(codigo, texto) {
    if (codigo >= 200 && codigo < 300) { ponerEstado({ultimoOk: Date.now(), fallo: '', hasta: 0}); return true; }
    if (codigo === 401 || codigo === 403) ponerEstado({fallo: 'Azure no aceptó la clave (puede que la cuenta del SENA haya caducado o se haya cancelado). Aura sigue con sus otros motores y con lo que aprendió.', hasta: Date.now() + 86400000});
    else if (codigo === 404) ponerEstado({fallo: 'Azure no encontró el modelo. Revisa el nombre de la implementación (deployment) o el punto de conexión.', hasta: Date.now() + 600000});
    else if (codigo === 429) ponerEstado({fallo: /quota|cuota|insufficient/i.test(texto || '') ? 'Se acabó el cupo de Azure. Aura sigue con sus otros motores.' : 'Azure pidió esperar un momento (límite por minuto).', hasta: Date.now() + (/quota|insufficient/i.test(texto || '') ? 3600000 : 60000)});
    else ponerEstado({fallo: 'Azure no respondió (' + (codigo < 0 ? 'sin conexión o tardó mucho' : 'error ' + codigo) + ').', hasta: Date.now() + 120000});
    return false;
  }
  function contarUso(j) {
    const u = j && j.usage; if (!u) return;
    const mes = new Date().toISOString().slice(0, 7), x = store.get('azcer_uso', {});
    if (x.mes !== mes) { x.mes = mes; x.tokens = 0; x.llamadas = 0; }
    x.tokens += (u.total_tokens || 0); x.llamadas++; store.set('azcer_uso', x);
  }

  // ---------- una llamada al modelo (por Android, sin CORS; en el navegador con fetch) ----------
  async function completar(cuerpo, ms = 45000) {
    if (!usable()) throw new Error('Azure no está disponible');
    const c = cfg();
    let ver = null, body = Object.assign({}, cuerpo);
    if (conModeloEnCuerpo(c) && c.modelo) body.model = c.modelo;
    for (let intento = 0; intento < 3; intento++) {
      const r = await AZURE.pedir(direccion(c, ver), {'Content-Type': 'application/json', 'api-key': c.clave}, JSON.stringify(body), ms).catch(() => ({codigo: -1, bytes: new Uint8Array(0)}));
      const texto = new TextDecoder().decode(r.bytes || new Uint8Array(0));
      // modelos nuevos (gpt-5, o-series) piden max_completion_tokens y no aceptan temperature
      if (r.codigo === 400 && intento < 2 && /max_tokens|temperature|unsupported|api-version/i.test(texto)) {
        if (body.max_tokens) { body.max_completion_tokens = body.max_tokens; delete body.max_tokens; }
        if (/temperature/i.test(texto)) delete body.temperature;
        ver = '2025-04-01-preview'; continue;
      }
      if (!revisar(r.codigo, texto)) throw new Error(estado().fallo || 'Azure no respondió');
      const j = JSON.parse(texto); contarUso(j);
      const m = ((j.choices || [])[0] || {}).message;
      if (!m) throw new Error('Azure no respondió');
      return m;
    }
    throw new Error('Azure no aceptó la pregunta');
  }

  // Aura conversa: mismas reglas de seguridad que Groq y Gemini
  async function responder(texto, op = {}) {
    const H = HACI._;
    const messages = [{role: 'system', content: IA.reglas() + '\nResponde en Markdown sencillo (negritas, listas).'},
      ...(op.historial || []).map(h => ({role: h.role === 'model' ? 'assistant' : 'user', content: H.limpiarVoz((h.parts || []).map(p => p.text || '').join('\n')).slice(0, 4000)})),
      {role: 'user', content: texto}];
    const m = await completar({messages, max_tokens: op.max || 1500, temperature: 0.6}, Math.min(op.ms || 45000, 60000));
    if (op.crudo) { if (!String(m.content || '').trim()) throw new Error('Azure no respondió'); return String(m.content).trim(); }
    let out = H.mdAHtml(m.content || '').trim();
    if (!out) throw new Error('Azure no respondió');
    if (typeof SEGURIDAD !== 'undefined' && SEGURIDAD.limpiarSalida) out = SEGURIDAD.limpiarSalida(out);
    return out;
  }

  // ---------- lo que Aura aprendió (IndexedDB, para siempre en la tablet) ----------
  let bdP = null;
  const bd = () => bdP || (bdP = new Promise((ok, no) => { const r = indexedDB.open('aj_mente', 2); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('r')) r.result.createObjectStore('r', {keyPath: 'k'}); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const VACIAS = new Set('que cual cuales como cuando donde quien quienes por para porque es son era fue ser el la los las un una unos unas de del al a en y o u con sin se lo le les me te mi tu su sus mas muy eso esto esta este ese esa hay explicame explica dime cuentame sabes puedes podrias ayudame quiero saber sobre tema acerca significa definicion define concepto estan esta estoy estamos tiene tienen hace hacen siempre cuando ahora tambien aura haci hola favor porfa please what is the of and to in how why'.split(' '));
  const palabras = q => [...new Set(n0(q).split(' ').filter(w => w.length > 2 && !VACIAS.has(w)))];
  let memoria = null;   // copia en memoria para buscar rápido
  async function todas() {
    if (memoria) return memoria;
    try { const d = await bd(); memoria = await new Promise(ok => { const r = d.transaction('r').objectStore('r').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); } catch (e) { memoria = []; }
    return memoria;
  }
  async function aprender(q, html, de = 'Azure') {
    const w = palabras(q); if (!w.length || !html || html.length > 20000) return;
    const fila = {k: w.slice().sort().join(' '), q: String(q).slice(0, 300), h: html, w, t: Date.now(), de};
    try {
      const d = await bd();
      await new Promise(ok => { const t = d.transaction('r', 'readwrite'); t.objectStore('r').put(fila); t.oncomplete = ok; t.onerror = ok; });
      if (memoria) { memoria = memoria.filter(x => x.k !== fila.k); memoria.push(fila); }
      if (memoria && memoria.length > MAX_MENTE) recortar();
    } catch (e) { }
  }
  async function recortar() {
    const l = (await todas()).slice().sort((a, b) => a.t - b.t), sobra = l.slice(0, l.length - MAX_MENTE);
    try { const d = await bd(), t = d.transaction('r', 'readwrite'); sobra.forEach(x => t.objectStore('r').delete(x.k)); } catch (e) { }
    memoria = l.slice(sobra.length);
  }
  // busca una respuesta aprendida: las palabras importantes de la pregunta tienen que coincidir casi todas
  async function recordar(q) {
    const w = palabras(q); if (!w.length) return null;
    let mejor = null, ms = 0;
    for (const x of await todas()) {
      const comunes = w.filter(p => x.w.includes(p)).length; if (!comunes) continue;
      const s = comunes / Math.max(w.length, x.w.length);
      if (s > ms) { ms = s; mejor = x; }
    }
    return ms >= 0.8 || (mejor && ms >= 0.6 && w.filter(p => mejor.w.includes(p)).length >= 3) ? mejor : null;
  }
  const contar = async () => (await todas()).length;

  // ---------- 📚 Aprender temas: Azure explica los temas de las materias y queda guardado ----------
  function temasPendientes() {
    const ya = new Set((memoria || []).map(x => x.k)), l = [];
    try { TAR_MATERIAS.forEach(m => (m.fichas || []).forEach(f => { const k = palabras(f[0]).sort().join(' '); if (k && !ya.has(k)) l.push({m, f}); })); } catch (e) { }
    return l;
  }
  async function estudiar(cuantos, aviso) {
    await todas();
    const l = temasPendientes().slice(0, cuantos); let n = 0;
    for (const {m, f} of l) {
      if (!usable()) break;
      if (aviso) aviso(n, l.length, f[0]);
      try {
        const html = await responder(`Explícale a una estudiante de colegio, con palabras sencillas, el tema «${f[0]}» de ${m.n}. Lo que ya sabe: ${f[1]}\nIncluye: una explicación corta, un ejemplo de la vida real y 2 preguntas de práctica con su respuesta al final.`, {max: 900, ms: 45000});
        await aprender(f[0], `${m.e || '📚'} <b>${esc(f[0])}</b> <small class="muted">(${esc(m.n)})</small><br>${html}`, 'Azure · tema');
        n++;
      } catch (e) { if (dormido()) break; }
    }
    return n;
  }

  // ---------- ajustes (⚙️ Ajustes de papá → 🔷 Azure → 🧠 Cerebro) ----------
  async function ajustes() {
    const c = cfg(), e = estado(), uso = store.get('azcer_uso', {});
    modal(`<h2>🧠 Cerebro de Azure (opcional)</h2>
      <p class="muted">Mientras tengas la cuenta de estudiante del SENA, Aura piensa con un modelo de <b>Azure OpenAI</b>. <b>Nada depende de Azure:</b> cada respuesta queda guardada en la tablet y, si la cuenta caduca, Aura sigue con Groq, Gemini y todo lo que aprendió.</p>
      <p class="muted" style="font-size:.9em">En <b>ai.azure.com</b> (Azure AI Foundry) despliega un modelo, por ejemplo <b>gpt-4o-mini</b>. Copia el <b>punto de conexión</b> (o el URI de destino) y la <b>clave</b>. Si dice «cuota insuficiente», la cuenta de estudiante necesita pedir cupo en aka.ms/oai/stuquotarequest.</p>
      <label>Punto de conexión</label><input id="acUrl" value="${esc(c.url || '')}" placeholder="https://mi-recurso.openai.azure.com/" autocomplete="off">
      <label style="margin-top:6px;display:block">Nombre de la implementación (deployment)</label><input id="acMod" value="${esc(c.modelo || 'gpt-4o-mini')}" autocomplete="off">
      <label style="margin-top:6px;display:block">Clave</label><input id="acCla" type="password" autocomplete="off" placeholder="${c.clave ? '✅ Clave guardada (pega otra para cambiarla)' : 'Pega aquí la clave'}">
      <div class="row" style="margin-top:10px;gap:6px"><button id="acOk">💾 Guardar y probar</button><button class="sec" id="acEst">📚 Aprender temas para sin internet</button><button class="sec" id="acQuitar">Desconectar</button><button class="sec" data-cerrar>Cerrar</button></div>
      <p id="acMsg" class="muted" style="margin-top:8px;word-break:break-word">${esc(e.fallo || (e.ultimoOk ? 'Última vez que funcionó: ' + new Date(e.ultimoOk).toLocaleString('es-CO') : (lista() ? 'Guardado. Toca «Guardar y probar».' : 'Sin conectar: Aura funciona igual con sus otros motores.')))}</p>
      <p id="acInfo" class="muted"></p>`, () => {
      const msg = t => { $('#acMsg').innerHTML = t; };
      const info = async () => { const el = $('#acInfo'); if (el) el.textContent = `🧠 Respuestas aprendidas en la tablet: ${await contar()} · Temas por aprender: ${temasPendientes().length}` + (uso.mes === new Date().toISOString().slice(0, 7) ? ` · Uso este mes: ${uso.llamadas} preguntas, ${uso.tokens} tokens` : ''); };
      info();
      $('#acOk').onclick = async () => {
        const v = AJ.get(), a = Object.assign({}, v.azureCerebro || {});
        a.url = $('#acUrl').value.trim(); a.modelo = $('#acMod').value.trim();
        if ($('#acCla').value.trim()) a.clave = $('#acCla').value.replace(/\s+/g, '');
        v.azureCerebro = a; AJ.set(v); $('#acCla').value = '';
        if (!a.url || !a.clave) return msg('Falta el punto de conexión o la clave.');
        if (!HOSTS.test(a.url)) return msg('Ese punto de conexión no es de Azure. Debe ser como https://mi-recurso.openai.azure.com/');
        ponerEstado({hasta: 0, fallo: ''});
        msg('⏳ Probando el cerebro de Azure…');
        try { const r = await responder('Saluda en una frase corta y alegre a la estudiante y dile que ahora piensas con Azure.', {max: 120, ms: 30000}); msg('✅ Funciona. Aura dice: ' + r); }
        catch (er) { msg('😕 ' + esc(estado().fallo || er.message || 'No funcionó.')); }
      };
      $('#acEst').onclick = async () => {
        if (!usable()) return msg('Primero conecta el cerebro (y revisa el internet).');
        const b = $('#acEst'); b.disabled = true;
        const n = await estudiar(60, (i, t, tema) => msg(`📚 Aprendiendo ${i + 1} de ${t}: ${esc(tema)}…`));
        b.disabled = false;
        msg(`✅ Aura aprendió ${n} temas nuevos. Los explica sin internet y aunque Azure caduque.${temasPendientes().length ? ' Toca otra vez para seguir.' : ''}`); info();
      };
      $('#acQuitar').onclick = () => { const v = AJ.get(); v.azureCerebro = {url: '', clave: '', modelo: cfg().modelo || ''}; AJ.set(v); msg('Cerebro de Azure desconectado. Lo aprendido se sigue usando.'); };
    });
  }

  return {lista, usable, responder, completar, aprender, recordar, estudiar, contar, temasPendientes, ajustes, estado, direccion};
})();

// ---------- 🧠 CEREBRO: un solo camino para toda la app (Azure → Groq → Gemini) ----------
// op.crudo = true devuelve el texto tal cual (para código); si no, HTML listo para mostrar.
const CEREBRO = {
  hay() { try { return HACI._.hayMotor() || (IA.lista() && IA.enLinea()); } catch (e) { return false; } },
  nombre() { return AZCEREBRO.usable() ? 'Azure' : (HACI._.groqClave() ? 'Groq' : 'Gemini'); },
  async texto(prompt, op = {}) {
    if (HACI._.hayMotor()) {
      try {
        const r = await HACI._.llamarMotor(prompt, {max: op.max || 1500, ms: op.ms || 90000, primero: op.primero || 40000, crudo: op.crudo, onText: op.onText});
        return op.crudo ? r.t : limpiarHtml(r.t);
      } catch (e) { if (!(IA.lista() && IA.enLinea())) throw new Error('Aura no pudo pensar ahora (' + (e.message || 'sin motor') + '). Intenta en un momento.'); }
    }
    if (IA.lista() && IA.enLinea()) return op.crudo ? IA.llamar([{text: prompt}], {max: op.max, onText: op.onText}) : IA.texto(prompt, {max: op.max});
    throw new Error('Aura necesita internet y un cerebro: Azure, Groq o Gemini (⚙️ Ajustes de papá).');
  }
};
