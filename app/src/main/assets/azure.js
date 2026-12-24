// Aprende y Juega · 🔷 Azure (opcional): voz natural de Aura y calificación de pronunciación en inglés.
// Usa Azure AI Speech (capa gratis F0 de la cuenta de estudiante). NADA depende de Azure:
// - Cada audio que Azure genera se guarda en la tablet; cuando la cuenta caduque, Aura sigue usando esos audios
//   y, para lo demás, la voz de Android de siempre.
// - Si Azure responde que la clave no sirve (caducó o se canceló), la app deja de llamarlo y avisa en Ajustes.
// - La pronunciación sin Azure sigue funcionando con el micrófono de Android (como antes).
'use strict';

const AZURE = (() => {
  const VOCES = {es: 'es-CO-SalomeNeural', en: 'en-US-JennyNeural', fr: 'fr-FR-DeniseNeural', pt: 'pt-BR-FranciscaNeural', it: 'it-IT-ElsaNeural', de: 'de-DE-KatjaNeural'};
  const LOCALES = {es: 'es-CO', en: 'en-US', fr: 'fr-FR', pt: 'pt-BR', it: 'it-IT', de: 'de-DE'};
  const lengua = idioma => { const l = String(idioma || 'es').slice(0, 2).toLowerCase(); return VOCES[l] ? l : 'es'; };
  const MAX_CACHE = 4000, MAX_TEXTO = 700;
  const cfg = () => (typeof AJ !== 'undefined' && AJ.get().azure) || {region: '', clave: '', voz: true};
  const lista = () => { const c = cfg(); return !!(c.region && c.clave); };
  const estado = () => store.get('azure_estado', {});
  const ponerEstado = e => store.set('azure_estado', Object.assign(estado(), e));
  // Azure se salta mientras esté «dormido»: 24 h si la clave no sirve (caducó), 2 min si falló la red
  const dormido = () => Date.now() < (estado().hasta || 0);
  const usable = () => lista() && !dormido() && navigator.onLine !== false;
  const aB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const deB64 = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const xml = t => String(t).replace(/[<>&'"]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'}[c]));

  // ---------- llamada HTTP: por Android (sin CORS) o, en el navegador, con fetch ----------
  let nPed = 0; const esperando = {};
  window.onAzure = (id, codigo, b64) => { const f = esperando[id]; if (f) { delete esperando[id]; f({codigo, bytes: b64 ? deB64(b64) : new Uint8Array(0)}); } };
  function pedir(url, headers, cuerpo, ms = 20000) {
    const bytes = typeof cuerpo === 'string' ? new TextEncoder().encode(cuerpo) : cuerpo;
    if (window.Android && Android.azurePedir) {
      return new Promise((ok, no) => {
        const id = 'az' + (++nPed); esperando[id] = ok;
        setTimeout(() => { if (esperando[id]) { delete esperando[id]; no(new Error('tiempo')); } }, ms + 2000);
        Android.azurePedir(id, url, JSON.stringify(headers), aB64(bytes));
      });
    }
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => ctl && ctl.abort(), ms);
    return fetch(url, {method: 'POST', headers, body: bytes, signal: ctl ? ctl.signal : undefined})
      .then(async r => ({codigo: r.status, bytes: new Uint8Array(await r.arrayBuffer())}))
      .catch(() => ({codigo: -1, bytes: new Uint8Array(0)})).finally(() => clearTimeout(t));
  }
  // anota cómo le fue a Azure (para no insistir si caducó)
  function revisar(codigo) {
    if (codigo >= 200 && codigo < 300) { ponerEstado({ultimoOk: Date.now(), fallo: '', hasta: 0}); return true; }
    if (codigo === 401 || codigo === 403) ponerEstado({fallo: 'Azure no aceptó la clave (puede que la suscripción haya caducado o se haya cancelado). Aura sigue con su voz de siempre y los audios guardados.', hasta: Date.now() + 86400000});
    else if (codigo === 429) ponerEstado({fallo: 'Se acabó el cupo gratis de Azure por ahora. Aura usa su voz de siempre.', hasta: Date.now() + 3600000});
    else ponerEstado({fallo: 'Azure no respondió (' + (codigo < 0 ? 'sin conexión' : 'error ' + codigo) + ').', hasta: Date.now() + 120000});
    return false;
  }

  // ---------- audios guardados en la tablet (IndexedDB) ----------
  let bdP = null;
  const bd = () => bdP || (bdP = new Promise((ok, no) => { const r = indexedDB.open('aj_azure', 2); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('voz')) r.result.createObjectStore('voz', {keyPath: 'k'}); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const clave = (texto, idioma) => lengua(idioma) + '|' + String(texto).trim().toLowerCase().replace(/\s+/g, ' ');
  async function leerAudio(k) { try { const d = await bd(); return await new Promise(ok => { const r = d.transaction('voz').objectStore('voz').get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch (e) { return null; } }
  async function guardarAudio(k, b64) {
    try {
      const d = await bd();
      await new Promise(ok => { const t = d.transaction('voz', 'readwrite'); t.objectStore('voz').put({k, b64, t: Date.now()}); t.oncomplete = ok; t.onerror = ok; });
      if (Math.random() < .05) recortar();
    } catch (e) { }
  }
  async function contar() { try { const d = await bd(); return await new Promise(ok => { const r = d.transaction('voz').objectStore('voz').count(); r.onsuccess = () => ok(r.result); r.onerror = () => ok(0); }); } catch (e) { return 0; } }
  async function recortar() {   // deja los 4000 audios más recientes
    const n = await contar(); if (n <= MAX_CACHE) return;
    const d = await bd(), todos = await new Promise(ok => { const r = d.transaction('voz').objectStore('voz').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); });
    todos.sort((a, b) => a.t - b.t);
    const t = d.transaction('voz', 'readwrite'); todos.slice(0, n - MAX_CACHE).forEach(x => t.objectStore('voz').delete(x.k));
  }

  // ---------- voz ----------
  async function sintetizar(texto, idioma) {
    const c = cfg(), L = lengua(idioma), voz = VOCES[L], en = L === 'en';
    const ssml = `<speak version='1.0' xml:lang='${LOCALES[L]}'><voice name='${voz}'>${xml(texto)}</voice></speak>`;
    const r = await pedir(`https://${c.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      'Ocp-Apim-Subscription-Key': c.clave, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'AprendeYJuega'}, ssml, 8000);
    if (!revisar(r.codigo) || !r.bytes.length) return null;
    return aB64(r.bytes);
  }
  // 🎙️ narración larga (guiones de video): se parte por frases y se une el mp3; devuelve Uint8Array o null
  async function narrar(texto, idioma = 'es-CO', aviso) {
    if (!usable()) throw new Error(lista() ? (estado().fallo || 'Azure no está disponible ahora') : 'Primero conecta Azure en ⚙️ Ajustes de papá');
    const frases = String(texto).replace(/\s+/g, ' ').match(/[^.!?¡¿]+[.!?]*|[¡¿][^.!?]+[.!?]*/g) || [String(texto)], trozos = []; let t = '';
    frases.forEach(f => { if ((t + f).length > 1200 && t) { trozos.push(t); t = ''; } t += f; }); if (t.trim()) trozos.push(t);
    const partes = [];
    for (let i = 0; i < trozos.length && i < 40; i++) {
      if (aviso) aviso(i + 1, trozos.length);
      const b = await sintetizar(trozos[i].trim(), idioma); if (!b) throw new Error(estado().fallo || 'Azure no respondió');
      partes.push(deB64(b));
    }
    const u = new Uint8Array(partes.reduce((n, x) => n + x.length, 0)); let k = 0; partes.forEach(x => { u.set(x, k); k += x.length; });
    return u;
  }
  let audio = null, turnoLargo = 0;
  function pararAudio() { if (audio) { try { audio.onended = null; audio.pause(); } catch (e) { } audio = null; } }
  function parar() { turnoLargo++; pararAudio(); }
  function sonar(b64, fin = true) {
    return new Promise(ok => {
      pararAudio();
      const a = new Audio('data:audio/mpeg;base64,' + b64); audio = a;
      a.onended = () => { audio = null; ok(true); if (fin && window.onHablaFin) window.onHablaFin(); };
      a.onerror = () => { audio = null; ok(false); };
      const p = a.play(); if (p && p.catch) p.catch(() => ok(false));
    });
  }
  // ¿Aura habla con un audio de Azure? Sí si ya está guardado en la tablet o si Azure está disponible.
  // Devuelve true si sonó; false para que Aura use la voz de Android.
  // textos largos: por oraciones, en partes de hasta ~450 letras; la siguiente se prepara mientras suena la actual
  function partirTexto(t, max = 450) {
    const out = []; let b = '';
    (t.match(/[^.!?¡¿]+[.!?]+["»)]?\s*|[^.!?]+$/g) || [t]).forEach(o => { if (b && (b + o).length > max) { out.push(b.trim()); b = ''; } b += o; });
    if (b.trim()) out.push(b.trim());
    return out.flatMap(x => x.length <= 700 ? [x] : (x.match(/.{1,600}(\s|$)/g) || [x]).map(y => y.trim()));
  }
  async function obtenerAudio(s, idioma) {
    const k = clave(s, idioma), g = await leerAudio(k); if (g && g.b64) return g.b64;
    if (!usable()) return null;
    let b = null; try { b = await sintetizar(s, idioma); } catch (e) { revisar(-1); }
    if (b) guardarAudio(k, b);
    return b;
  }
  async function hablarLargo(t, idioma) {
    const partes = partirTexto(t), yo = ++turnoLargo;
    let actual = await obtenerAudio(partes[0], idioma);
    if (!actual || yo !== turnoLargo) return false;
    (async () => {
      for (let i = 0; i < partes.length; i++) {
        const siguiente = i + 1 < partes.length ? obtenerAudio(partes[i + 1], idioma) : null;
        const ok = await sonar(actual, i === partes.length - 1);
        if (!ok || yo !== turnoLargo || !siguiente) return;
        actual = await siguiente;
        if (yo !== turnoLargo) return;
        if (!actual) {   // si Azure falla a mitad, el resto lo dice la voz de Android (sin repetir lo ya dicho)
          const resto = partes.slice(i + 1).join(' ');
          try { if (window.Android && Android.speakAura) Android.speakAura(resto, idioma); } catch (e) { }
          return;
        }
      }
    })();
    return true;
  }
  async function hablar(texto, idioma = 'es-CO') {
    const t = String(texto || '').trim(); if (!t || cfg().voz === false) return false;
    if (t.length > MAX_TEXTO) return hablarLargo(t, idioma);
    const k = clave(t, idioma), g = await leerAudio(k);
    if (g && g.b64) { const ok = await Promise.race([sonar(g.b64), new Promise(r => setTimeout(() => r(true), 400))]); return ok; }
    if (!usable()) return false;
    let b64 = null; try { b64 = await sintetizar(t, idioma); } catch (e) { revisar(-1); }
    if (!b64) return false;
    guardarAudio(k, b64);
    return Promise.race([sonar(b64), new Promise(r => setTimeout(() => r(true), 400))]);
  }
  // guarda en la tablet los audios de una lista (para usarlos sin internet y cuando Azure caduque)
  async function guardarVoces(frases, idioma, alAvanzar) {
    let n = 0, nuevas = 0;
    for (const f of frases) {
      if (!usable()) break;
      const k = clave(f, idioma);
      if (!(await leerAudio(k))) { const b = await sintetizar(f, idioma).catch(() => null); if (b) { await guardarAudio(k, b); nuevas++; } else if (dormido()) break; }
      n++; if (alAvanzar) alAvanzar(n, frases.length);
    }
    return nuevas;
  }

  // ---------- pronunciación en inglés (Azure Pronunciation Assessment) ----------
  // graba del micrófono y devuelve un WAV de 16 kHz, 16 bits, mono (lo que pide Azure)
  async function grabar(seg = 3.5, alNivel) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Este equipo no deja grabar desde la app');
    const st = await navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true}});
    const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), fuente = ctx.createMediaStreamSource(st), proc = ctx.createScriptProcessor(4096, 1, 1), trozos = [];
    proc.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); trozos.push(new Float32Array(d)); if (alNivel) { let m = 0; for (let i = 0; i < d.length; i += 64) m = Math.max(m, Math.abs(d[i])); alNivel(m); } };
    fuente.connect(proc); proc.connect(ctx.destination);
    await new Promise(r => setTimeout(r, seg * 1000));
    proc.disconnect(); fuente.disconnect(); st.getTracks().forEach(t => t.stop());
    const tasa = ctx.sampleRate; try { ctx.close(); } catch (e) { }
    let total = 0; trozos.forEach(t => total += t.length);
    const todo = new Float32Array(total); let o = 0; trozos.forEach(t => { todo.set(t, o); o += t.length; });
    const paso = tasa / 16000, n = Math.floor(todo.length / paso), pcm = new Int16Array(n);
    for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, todo[Math.floor(i * paso)])); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
    const buf = new ArrayBuffer(44 + pcm.length * 2), dv = new DataView(buf);
    const esc4 = (p, s) => { for (let i = 0; i < 4; i++) dv.setUint8(p + i, s.charCodeAt(i)); };
    esc4(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); esc4(8, 'WAVE'); esc4(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 16000, true); dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); esc4(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm);
    return new Uint8Array(buf);
  }
  async function calificar(referencia, wav, idioma = 'en-US') {
    const c = cfg();
    const pa = btoa(unescape(encodeURIComponent(JSON.stringify({ReferenceText: referencia, GradingSystem: 'HundredMark', Granularity: 'Word', Dimension: 'Comprehensive', EnableMiscue: true}))));
    const r = await pedir(`https://${c.region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${LOCALES[lengua(idioma)]}&format=detailed`, {
      'Ocp-Apim-Subscription-Key': c.clave, 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', 'Accept': 'application/json', 'Pronunciation-Assessment': pa}, wav, 15000);
    if (!revisar(r.codigo)) throw new Error(estado().fallo || 'Azure no respondió');
    const j = JSON.parse(new TextDecoder().decode(r.bytes) || '{}');
    if (j.RecognitionStatus && j.RecognitionStatus !== 'Success') throw new Error(j.RecognitionStatus === 'NoMatch' || j.RecognitionStatus === 'InitialSilenceTimeout' ? 'No te escuché bien. Habla un poco más fuerte y cerca.' : 'Azure: ' + j.RecognitionStatus);
    const b = (j.NBest || [])[0] || {}, p = b.PronunciationAssessment || b;
    return {oyo: b.Display || j.DisplayText || '', precision: Math.round(p.AccuracyScore || 0), fluidez: Math.round(p.FluencyScore || 0), completo: Math.round(p.CompletenessScore || 0), total: Math.round(p.PronScore || p.AccuracyScore || 0),
      palabras: (b.Words || []).map(w => { const x = w.PronunciationAssessment || w; return {w: w.Word, nota: Math.round(x.AccuracyScore || 0), error: x.ErrorType || 'None'}; })};
  }
  // tarjeta «🎯 Califica mi pronunciación» para cualquier palabra o frase
  function htmlNota(r) {
    const color = n => n >= 80 ? '#16a34a' : n >= 60 ? '#d97706' : '#dc2626';
    return `<div style="margin-top:8px"><div style="font-size:30px;font-weight:700;color:${color(r.total)}">${r.total}/100</div>
      <div class="muted">Precisión ${r.precision} · Fluidez ${r.fluidez} · Completo ${r.completo}</div>
      ${r.palabras.length ? `<div style="margin-top:6px">${r.palabras.map(w => `<span style="display:inline-block;margin:2px 4px;padding:2px 6px;border-radius:8px;background:${color(w.nota)}22;color:${color(w.nota)};font-weight:700">${esc(w.w)} ${w.nota}${w.error === 'Omission' ? ' (faltó)' : ''}</span>`).join('')}</div>` : ''}
      <div class="muted" style="margin-top:4px">${r.total >= 85 ? '🌟 ¡Excelente pronunciación!' : r.total >= 65 ? '👍 ¡Muy bien! Escucha y repite las palabras en naranja.' : '🔁 Escúchala otra vez y repite despacio.'}</div></div>`;
  }
  async function evaluar(referencia, cont, idioma = 'en-US') {
    const m = t => { if (cont) cont.innerHTML = t; };
    if (!usable()) throw new Error(lista() ? (estado().fallo || 'Azure no está disponible ahora') : 'Primero conecta Azure en ⚙️ Ajustes de papá');
    m('🔴 Grabando… di: <b>' + esc(referencia) + '</b>');
    const wav = await grabar(Math.min(8, 1.8 + referencia.split(/\s+/).length * 0.55), n => { if (cont && n > .02) cont.style.opacity = String(.6 + Math.min(.4, n * 2)); });
    if (cont) cont.style.opacity = '1';
    m('⏳ Azure está calificando…');
    const r = await calificar(referencia, wav, idioma);
    m(htmlNota(r));
    try { if (r.total >= 85 && typeof stars === 'function') stars(1); } catch (e) { }
    return r;
  }

  // ---------- ajustes (dentro de ⚙️ Ajustes de papá, con PIN) ----------
  function ajustes() {
    const c = cfg(), e = estado();
    modal(`<h2>🔷 Azure (opcional)</h2>
      <p class="muted">Con la cuenta de estudiante de Azure, Aura habla con <b>voz natural</b> (Salomé en español de Colombia y Jenny en inglés) y califica la <b>pronunciación en inglés</b> palabra por palabra.<br><b>Nada depende de Azure:</b> cada audio queda guardado en la tablet y, si la cuenta caduca, Aura sigue con esos audios y su voz de siempre.</p>
      <p class="muted" style="font-size:.9em">En portal.azure.com crea un recurso <b>Voz (Speech)</b> con el plan <b>Gratis F0</b>. En «Claves y punto de conexión» copia la <b>Clave 1</b> y la <b>Región</b> (por ejemplo eastus).</p>
      <label>Región</label><input id="azReg" value="${esc(c.region || '')}" placeholder="eastus" autocomplete="off">
      <label style="margin-top:6px;display:block">Clave</label><input id="azCla" type="password" autocomplete="off" placeholder="${c.clave ? '✅ Clave guardada (pega otra para cambiarla)' : 'Pega aquí la Clave 1'}">
      <label class="row" style="flex-wrap:nowrap;gap:8px;margin-top:8px"><input type="checkbox" id="azVoz" style="width:auto" ${c.voz !== false ? 'checked' : ''}><span>Aura habla con la voz de Azure</span></label>
      <div class="row" style="margin-top:10px;gap:6px"><button id="azOk">💾 Guardar y probar</button><button class="sec" id="azBaj">📥 Guardar voces para sin internet</button><button class="sec" id="azQuitar">Desconectar</button><button class="sec" data-cerrar>Cerrar</button></div>
      <button class="sec" style="width:100%;margin-top:8px" id="azCer">🧠 Cerebro de Azure: Aura piensa con Azure OpenAI${typeof AZCEREBRO !== 'undefined' && AZCEREBRO.lista() ? ' ✅' : ''}</button>
      <p id="azMsg" class="muted" style="margin-top:8px;word-break:break-word">${esc(e.fallo || (e.ultimoOk ? 'Última vez que funcionó: ' + new Date(e.ultimoOk).toLocaleString('es-CO') : (lista() ? 'Guardado. Toca «Guardar y probar».' : 'Sin conectar: la app funciona igual con la voz de Android.')))}</p>
      <p id="azCache" class="muted"></p>`, mm => {
      const msg = t => { $('#azMsg').innerHTML = t; };
      contar().then(n => { const el = $('#azCache'); if (el) el.textContent = `🎧 Audios de Azure guardados en la tablet: ${n}`; });
      $('#azOk').onclick = async () => {
        const v = AJ.get(), a = Object.assign({}, v.azure || {});
        a.region = $('#azReg').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if ($('#azCla').value.trim()) a.clave = $('#azCla').value.replace(/\s+/g, '');
        a.voz = $('#azVoz').checked; v.azure = a; AJ.set(v);
        if (!a.region || !a.clave) return msg('Falta la región o la clave.');
        ponerEstado({hasta: 0, fallo: ''});
        msg('⏳ Probando Azure…');
        const b = await sintetizar('¡Hola! Soy Aura, y ahora hablo con la voz de Azure.', 'es-CO').catch(() => null);
        if (b) { guardarAudio(clave('¡Hola! Soy Aura, y ahora hablo con la voz de Azure.', 'es-CO'), b); sonar(b); msg('✅ Azure funciona. Aura ya habla con su voz nueva.'); }
        else msg('😕 ' + esc(estado().fallo || 'No funcionó. Revisa la región y la clave.'));
      };
      $('#azBaj').onclick = async () => {
        if (!usable()) return msg('Primero conecta Azure (y revisa el internet).');
        const frases = frasesComunes();
        const n = await guardarVoces(frases.es, 'es-CO', (i, t) => msg(`📥 Español: ${i} de ${t}…`)) + await guardarVoces(frases.en, 'en-US', (i, t) => msg(`📥 Inglés: ${i} de ${t}…`));
        msg(`✅ Listo: ${n} audios nuevos guardados en la tablet. Funcionan sin internet y aunque Azure caduque.`);
        contar().then(c2 => { const el = $('#azCache'); if (el) el.textContent = `🎧 Audios de Azure guardados en la tablet: ${c2}`; });
      };
      $('#azCer').onclick = () => { cerrarModal(); if (typeof AZCEREBRO !== 'undefined') AZCEREBRO.ajustes(); };
      $('#azQuitar').onclick = () => { const v = AJ.get(); v.azure = {region: '', clave: '', voz: true}; AJ.set(v); msg('Azure desconectado. Los audios guardados se siguen usando.'); };
    });
  }
  // frases y palabras que más dice Aura (se guardan para usarlas sin internet)
  function frasesComunes() {
    const es = ['¡Hola! 💜 ¿En qué te ayudo?', '¡Muy bien!', '¡Excelente!', '¡Correcto!', 'Intenta otra vez.', '¡Con mucho gusto!', '¡Lo lograste!', 'Vamos con calma.', '¡Qué alegría!', '¿Seguimos?'];
    let en = ['Perfect!', 'Very good!', 'Great job!', 'Try again.', 'Listen and repeat.', 'Hello!', 'Good morning!', 'How are you?', 'Thank you!', 'Goodbye!'];
    try { if (window.BIBLIO && BIBLIO._lista) en = en.concat(BIBLIO._lista.slice(0, 300)); } catch (e) { }
    try { if (typeof IRREG !== 'undefined') en = en.concat(IRREG.flatMap(x => x)); } catch (e) { }
    return {es: [...new Set(es)], en: [...new Set(en)]};
  }

  return {lista, usable, hablar, parar, evaluar, calificar, grabar, ajustes, guardarVoces, frasesComunes, estado, contar, htmlNota, pedir, narrar, partirTexto};
})();

// La voz de la app también se detiene con el botón de silencio
if (typeof stopSpeak === 'function') { const _stop = stopSpeak; window.stopSpeak = stopSpeak = function () { try { AZURE.parar(); } catch (e) { } return _stop.apply(this, arguments); }; }

// La voz en inglés de las actividades también usa los audios de Azure (salvo la lenta, que sigue con Android)
if (typeof speakEn === 'function') {
  window.speakEn0 = speakEn;
  window.speakEn = speakEn = function (text, lento) { if (lento) return speakEn0(text, lento); AZURE.hablar(text, 'en-US').then(ok => { if (!ok) speakEn0(text); }, () => speakEn0(text)); };
}
