// Aprende y Juega · ☁️ Respaldo en Claro drive (o donde quieras).
// Claro drive no tiene una conexión directa para apps (como Apps Script en Google), así que el respaldo se manda
// con «Compartir» de Android (eliges Claro drive) o con «Guardar como…» (eliges carpeta o nube). Para volver a
// cargarlo, se abre el archivo desde Claro drive o desde Descargas.
// Lleva: perfiles, progreso, tareas, ajustes, libros y bibliotecas descargadas, lo que Aura aprendió y los audios de Azure.
// NO lleva las claves (Gemini, Groq ni el token de Google): papá las vuelve a poner si cambia de equipo.
'use strict';

const RESPALDO = (() => {
  const SECRETOS = ['clave', 'groq', 'token', 'pin'];
  const comprimible = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  const aB64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const blobADataUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(b); });
  const dataUrlABlob = async u => (await fetch(u)).blob();

  // quita las claves de los ajustes antes de guardar
  function sinSecretos(v) {
    if (!v || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(sinSecretos);
    const o = {};
    for (const k of Object.keys(v)) o[k] = SECRETOS.includes(k) ? '' : sinSecretos(v[k]);
    return o;
  }
  // lee todo un almacén de IndexedDB (con sus llaves)
  function leerBD(nombre, almacen) {
    return new Promise(ok => {
      let r; try { r = indexedDB.open(nombre); } catch (e) { return ok([]); }
      r.onerror = () => ok([]);
      r.onsuccess = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains(almacen)) { d.close(); return ok([]); }
        const t = d.transaction(almacen), st = t.objectStore(almacen), out = [];
        const c = st.openCursor();
        c.onsuccess = () => { const x = c.result; if (x) { out.push({k: st.keyPath ? null : x.key, v: x.value}); x.continue(); } else { d.close(); ok(out); } };
        c.onerror = () => { d.close(); ok(out); };
      };
    });
  }
  function escribirBD(nombre, almacen, filas, keyPath) {
    return new Promise(ok => {
      const r = indexedDB.open(nombre);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains(almacen)) d.createObjectStore(almacen, keyPath ? {keyPath} : undefined); };
      r.onerror = () => ok(0);
      r.onsuccess = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains(almacen)) { d.close(); return ok(0); }
        const t = d.transaction(almacen, 'readwrite'), st = t.objectStore(almacen);
        filas.forEach(f => { try { f.k == null ? st.put(f.v) : st.put(f.v, f.k); } catch (e) { } });
        t.oncomplete = () => { d.close(); ok(filas.length); }; t.onerror = () => { d.close(); ok(0); };
      };
    });
  }
  // los dibujos del estudio se guardan como Blob: pasan a texto para viajar en el respaldo
  async function aTexto(filas) {
    for (const f of filas) if (typeof Blob !== 'undefined' && f.v instanceof Blob) f.v = {__blob: await blobADataUrl(f.v)};
    return filas;
  }
  async function deTexto(filas) {
    for (const f of filas) if (f.v && f.v.__blob) { try { f.v = await dataUrlABlob(f.v.__blob); } catch (e) { } }
    return filas;
  }

  async function crear(op = {}) {
    const local = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i); if (!/^aj_/.test(k)) continue;
      let v = localStorage.getItem(k); try { v = JSON.stringify(sinSecretos(JSON.parse(v))); } catch (e) { }
      local[k] = v;
    }
    const haci = op.libros === false ? [] : await leerBD('haci', 'items'), estudio = op.dibujos === false ? [] : await aTexto(await leerBD('aj_estudio', 'p'));
    const voces = op.voces === false ? [] : await leerBD('aj_azure', 'voz');   // los audios de Azure viajan en el respaldo: sirven aunque Azure caduque
    const mente = await leerBD('aj_mente', 'r');     // y también lo que Aura aprendió con el cerebro de Azure
    return {app: 'Aprende y Juega', tipo: 'respaldo', version: 1, fecha: new Date().toISOString(), local, bd: {haci, estudio, voces, mente}};
  }

  async function empacar(obj) {
    const txt = JSON.stringify(obj), hoy = new Date().toISOString().slice(0, 10);
    if (comprimible()) {
      const buf = await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
      return {b64: aB64(buf), nombre: `AprendeYJuega-respaldo-${hoy}.json.gz`, mime: 'application/gzip', bytes: buf.byteLength};
    }
    const bytes = new TextEncoder().encode(txt);
    return {b64: aB64(bytes.buffer), nombre: `AprendeYJuega-respaldo-${hoy}.json`, mime: 'application/json', bytes: bytes.length};
  }

  // ---------- 🗜️ Conocimiento comprimido en el Drive de Google (Apps Script de Jana) ----------
  // Dos ranuras (A y B) que se turnan: siempre quedan la copia nueva y la anterior, y el Drive no crece.
  const PARTE = 2500000;
  const nubeCfg = () => Object.assign({libros: true, dibujos: true, voces: true, auto: true}, store.get('nube_con', {}));
  const hayGoogle = () => typeof TGOOGLE !== 'undefined' && TGOOGLE.lista();
  async function estadoNube() {
    try { return (await TGOOGLE.llamar('con_estado')).ranuras || {}; }
    catch (e) { if (/desconocida/i.test(e.message)) throw new Error('Hay que actualizar el script de Google de Jana (versión 3): pega el Codigo.gs nuevo y crea una versión nueva de la implementación.'); throw e; }
  }
  async function bytesDe(obj) {
    const txt = JSON.stringify(obj);
    if (comprimible()) return {u8: new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()), gz: true, original: txt.length};
    const u8 = new TextEncoder().encode(txt); return {u8, gz: false, original: u8.length};   // el servidor lo comprime
  }
  async function subirNube(aviso = () => {}) {
    if (!hayGoogle()) throw new Error('Primero conecta Google en Tareas con Aura → ☁️ Google.');
    if (navigator.onLine === false) throw new Error('No hay internet.');
    aviso('⏳ Reuniendo todo lo que sabe Aura…');
    const obj = await crear(nubeCfg()), bd = obj.bd;
    const resumen = `${(bd.mente || []).length} respuestas aprendidas · ${(bd.voces || []).length} audios · ${(bd.haci || []).length} libros y bibliotecas · ${(bd.estudio || []).length} dibujos`;
    const {u8, gz, original} = await bytesDe(obj);
    const est = await estadoNube(), A = est.A, B = est.B;
    const ranura = !A || !A.completa ? 'A' : (!B || !B.completa ? 'B' : (A.fecha <= B.fecha ? 'A' : 'B'));
    const total = Math.max(1, Math.ceil(u8.length / PARTE));
    for (let i = 0; i < total; i++) {
      aviso(`☁️ Subiendo al Drive: parte ${i + 1} de ${total}…`);
      await TGOOGLE.llamar('con_subir', {ranura, parte: i, total, gz, bytes: original, resumen, b64: aB64(u8.subarray(i * PARTE, (i + 1) * PARTE))});
    }
    const ult = {t: Date.now(), ranura, mb: +(u8.length / 1048576).toFixed(2), resumen};
    store.set('nube_ultimo', ult);
    return `Guardado en el Drive (copia ${ranura}, ${ult.mb} MB${gz ? ' comprimidos' : ', el Drive lo comprime'}): ${resumen}.`;
  }
  async function bajarNube(aviso = () => {}) {
    if (!hayGoogle()) throw new Error('Primero conecta Google en Tareas con Aura → ☁️ Google.');
    const est = await estadoNube();
    const l = ['A', 'B'].map(r => est[r]).filter(x => x && x.completa).sort((a, b) => b.fecha - a.fecha);
    if (!l.length) throw new Error('Todavía no hay copias en el Drive. Toca «Guardar en el Drive ahora».');
    const m = l[0], partes = [];
    for (let i = 0; i < m.partes; i++) {
      aviso(`📥 Trayendo del Drive: parte ${i + 1} de ${m.partes}…`);
      const r = await TGOOGLE.llamar('con_bajar', {ranura: m.ranura, parte: i});
      const t = atob(r.b64), u = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) u[k] = t.charCodeAt(k); partes.push(u);
    }
    aviso('⏳ Cargando en la tablet…');
    return restaurar(new Blob(partes));
  }
  // copia automática una vez por semana, en silencio
  function autoNube() {
    const c = nubeCfg(), u = store.get('nube_ultimo', {});
    if (!c.auto || !hayGoogle() || navigator.onLine === false || Date.now() - (u.t || 0) < 7 * 86400000) return;
    subirNube().catch(e => store.set('nube_error', {t: Date.now(), m: e.message}));
  }
  setTimeout(autoNube, 45000);

  // destino: 'compartir' (elige Claro drive en la lista), 'guardarComo' (elige carpeta o nube) o 'descargar'
  async function guardar(destino) {
    const e = await empacar(await crear());
    const peso = (e.bytes / 1048576).toFixed(1) + ' MB';
    if (typeof Android !== 'undefined') {
      if (destino === 'guardarComo' && Android.guardarComo) { Android.guardarComo(e.b64, e.nombre, e.mime); return `Elige dónde guardar el respaldo (${peso}).`; }
      if (Android.shareFile) { const r = Android.shareFile(e.b64, e.nombre, e.mime); return `${r}. En la lista elige «Claro drive» (${peso}).`; }
      if (Android.saveFile) return Android.saveFile(e.b64, e.nombre, e.mime);
    }
    const a = document.createElement('a'); a.href = 'data:' + e.mime + ';base64,' + e.b64; a.download = e.nombre; document.body.appendChild(a); a.click(); a.remove();
    return `Respaldo descargado: ${e.nombre} (${peso}). Súbelo a Claro drive.`;
  }

  async function leerArchivo(file) {
    // file.arrayBuffer no existe en el WebView 71 (tablets con Android 9): se usa FileReader
    const buf = new Uint8Array(await (file.arrayBuffer ? file.arrayBuffer() : new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => no(fr.error); fr.readAsArrayBuffer(file); })));
    if (buf[0] === 0x1f && buf[1] === 0x8b) {
      if (!comprimible()) throw new Error('Este equipo no puede abrir respaldos comprimidos (.gz). Haz el respaldo desde este mismo equipo o actualiza el WebView.');
      return JSON.parse(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    }
    return JSON.parse(new TextDecoder().decode(buf));
  }

  // Restaura: lo del respaldo se suma a lo que hay; las claves que ya tiene este equipo se conservan
  async function restaurar(file) {
    const r = await leerArchivo(file);
    if (!r || r.app !== 'Aprende y Juega' || r.tipo !== 'respaldo') throw new Error('Ese archivo no es un respaldo de Aprende y Juega.');
    let n = 0;
    for (const [k, v] of Object.entries(r.local || {})) {
      if (!/^aj_/.test(k)) continue;
      let nuevo = v;
      try {
        const viejo = JSON.parse(localStorage.getItem(k) || 'null'), entra = JSON.parse(v);
        if (viejo && entra && typeof viejo === 'object' && !Array.isArray(viejo)) { for (const s of SECRETOS) if (viejo[s] && !entra[s]) entra[s] = viejo[s]; nuevo = JSON.stringify(entra); }
      } catch (e) { }
      try { localStorage.setItem(k, nuevo); n++; } catch (e) { }
    }
    const nb = await escribirBD('haci', 'items', (r.bd && r.bd.haci) || [], 'id');
    const ne = await escribirBD('aj_estudio', 'p', await deTexto((r.bd && r.bd.estudio) || []));
    const nv = await escribirBD('aj_azure', 'voz', (r.bd && r.bd.voces) || [], 'k');
    const nm = await escribirBD('aj_mente', 'r', (r.bd && r.bd.mente) || [], 'k');
    return `Respaldo del ${new Date(r.fecha).toLocaleDateString('es-CO')} cargado: ${n} datos, ${nb} libros y bibliotecas, ${ne} dibujos y ${nv} audios de Azure y ${nm} respuestas aprendidas. La app se reinicia…`;
  }

  // ---------- pantalla ☁️ Respaldo ----------
  function pantalla() {
    view.innerHTML = `<div class="card"><h2>☁️ Respaldo en Claro drive</h2>
        <p class="muted">Guarda una copia de todo (perfiles, tareas, progreso, libros y bibliotecas descargadas, lo que Aura aprendió) en tu Claro drive, que tiene más espacio. Las claves no viajan en el respaldo.</p>
        <button id="rpClaro" style="width:100%">📤 Guardar respaldo en Claro drive</button>
        <p class="muted" style="font-size:.9em">Se abre «Compartir»: toca <b>Claro drive</b> (si no sale, toca «Más»). Necesitas la app Claro drive instalada y con tu cuenta abierta.</p>
        <button class="sec" id="rpComo" style="width:100%">📁 Guardar como… (elegir carpeta o nube)</button>
        <div id="rpMsg" class="muted" style="margin-top:8px"></div></div>
      <div class="card"><h3>📥 Cargar un respaldo</h3>
        <p class="muted">En Claro drive descarga el archivo <b>AprendeYJuega-respaldo-….json</b> (o .gz) y luego elígelo aquí. También sirve para pasar todo a otra tablet.</p>
        <input type="file" id="rpArch" accept=".json,.gz,application/json,application/gzip,*/*" style="width:100%"></div>
      <div class="card"><h3>🗜️ Conocimiento comprimido en el Drive de Google</h3>
        <p class="muted">Guarda <b>comprimido</b> todo lo que Aura sabe y aprendió (respuestas del cerebro de Azure, audios, libros y bibliotecas, dibujos y progreso) en el Drive de Jana, carpeta «Conocimiento de Aura (comprimido)». Solo hay <b>2 copias que se turnan</b> (la nueva y la anterior), así el Drive no se llena. Las claves no viajan.</p>
        ${['libros|📚 Libros y bibliotecas', 'dibujos|🖌️ Dibujos', 'voces|🎧 Audios de Azure', 'auto|🔁 Copia automática cada semana'].map(x => { const [k, t] = x.split('|'); return `<label class="row" style="flex-wrap:nowrap;gap:8px"><input type="checkbox" data-nb="${k}" style="width:auto" ${nubeCfg()[k] ? 'checked' : ''}><span>${t}</span></label>`; }).join('')}
        <div class="row" style="gap:6px;margin-top:8px"><button id="nbSubir">☁️ Guardar en el Drive ahora</button><button class="sec" id="nbBajar">📥 Traer del Drive</button></div>
        <div id="nbMsg" class="muted" style="margin-top:8px">${(() => { const u = store.get('nube_ultimo', null); return hayGoogle() ? (u ? `Última copia: ${new Date(u.t).toLocaleString('es-CO')} · ${u.mb} MB · ${esc(u.resumen)}` : 'Aún no hay copias en el Drive.') : 'Para usarlo, conecta Google en Tareas con Aura → ☁️ Google.'; })()}</div></div>`;
    const msg = t => { const m = $('#rpMsg'); if (m) m.innerHTML = t; };
    const correr = async (dest, b) => { b.disabled = true; msg('⏳ Preparando el respaldo…'); try { msg('✅ ' + esc(await guardar(dest))); } catch (e) { msg('😕 ' + esc(e.message)); } b.disabled = false; };
    $('#rpClaro').onclick = e => correr('compartir', e.currentTarget);
    $('#rpComo').onclick = e => correr(typeof Android !== 'undefined' && Android.guardarComo ? 'guardarComo' : 'descargar', e.currentTarget);
    window.onGuardadoComo = t => { msg('✅ ' + esc(t)); toast(t); };
    const nm = t => { const m = $('#nbMsg'); if (m) m.innerHTML = t; };
    view.querySelectorAll('[data-nb]').forEach(c => c.onchange = () => { const x = nubeCfg(); x[c.dataset.nb] = c.checked; store.set('nube_con', x); });
    $('#nbSubir').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { nm('✅ ' + esc(await subirNube(t => nm(esc(t))))); } catch (er) { nm('😕 ' + esc(er.message)); } b.disabled = false; };
    $('#nbBajar').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { nm('✅ ' + esc(await bajarNube(t => nm(esc(t))))); toast('Conocimiento traído del Drive ☁️'); setTimeout(() => location.reload(), 2500); } catch (er) { nm('😕 ' + esc(er.message)); } b.disabled = false; };
    $('#rpArch').onchange = async e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      msg('⏳ Cargando el respaldo…');
      try { const t = await restaurar(f); msg('✅ ' + esc(t)); toast('Respaldo cargado ☁️'); setTimeout(() => location.reload(), 2500); }
      catch (err) { msg('😕 ' + esc(err.message)); }
    };
  }

  return {crear, empacar, guardar, restaurar, pantalla, leerArchivo, subirNube, bajarNube, estadoNube};
})();

// sección en el inicio y en el menú
if (typeof SECCIONES !== 'undefined' && !SECCIONES.some(s => s.id === 'respaldo')) SECCIONES.push({id: 'respaldo', t: 'Respaldo en Claro drive', e: '☁️', c: '#DCEFFF', d: 'Guarda o carga una copia de todo'});
if (typeof R !== 'undefined') R.respaldo = () => RESPALDO.pantalla();
