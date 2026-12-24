// Aprende y Juega · ☁️ Cuentas de Google (Drive) — varias cuentas, elegir cuál usa cada perfil y conectar desde el PC.
// - Cada cuenta es un script «Tareas de Jana» publicado en esa cuenta de Google (URL /exec + token).
// - Al conectar, la app pregunta al script con qué correo está publicado y lo muestra (así se reconoce la cuenta).
// - Desde el PC: «Conectar-Drive.cmd» (Escritorio) comprueba el script y manda la conexión a la tablet por USB con
//   el enlace aprendejuega://conectar?url=…&token=…&nombre=… (el token lo pega papá; nunca viaja en el repositorio).
'use strict';

const GCUENTAS = (() => {
  const URL_OK = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  const lista = () => store.get('google_cuentas', []);
  const guardar = l => store.set('google_cuentas', l);
  // la cuenta que ya estaba guardada en el perfil (versiones anteriores) entra a la lista
  function migrar() {
    try { const c = tGet('google', null); if (c && c.url && c.token && !lista().some(x => x.url === c.url)) guardar(lista().concat([{id: 'g' + Date.now(), nombre: tNombre() || 'Google', url: c.url, token: c.token, correo: c.correo || ''}])); } catch (e) { }
  }
  const activa = () => { const c = tGet('google', null); return c && c.url ? lista().find(x => x.url === c.url) || c : null; };
  function usar(c) { tSet('google', {url: c.url, token: c.token, correo: c.correo || ''}); }
  async function probar(c) {
    const antes = tGet('google', null); usar(c);
    try {
      const r = await TGOOGLE.llamar('ping');
      let version = 0; try { version = (await TGOOGLE.llamar('version')).version || 0; } catch (e) { }
      c.correo = r.correo || c.correo || ''; c.version = version; c.probada = Date.now();
      const l = lista(), i = l.findIndex(x => x.url === c.url); if (i >= 0) l[i] = Object.assign(l[i], c); guardar(l); usar(c);
      return {ok: true, correo: c.correo, version};
    } catch (e) { if (antes) tSet('google', antes); return {ok: false, error: e.message}; }
  }
  async function agregar(datos) {
    const url = String(datos.url || '').trim(), token = String(datos.token || '').trim();
    if (!URL_OK.test(url)) throw new Error('La URL debe ser la de la aplicación web y terminar en /exec');
    if (token.length < 16) throw new Error('El token es muy corto');
    const l = lista(), c = l.find(x => x.url === url) || {id: 'g' + Date.now(), url};
    c.token = token; c.nombre = String(datos.nombre || c.nombre || 'Google').slice(0, 40);
    if (!l.includes(c)) l.push(c); guardar(l);
    const r = await probar(c);
    if (!r.ok) throw new Error(r.error);
    return r;
  }
  function quitar(url) { guardar(lista().filter(x => x.url !== url)); const a = tGet('google', null); if (a && a.url === url) tSet('google', null); }

  // ---------- pantalla (☁️ Google, con el PIN de papá) ----------
  function pantalla() {
    migrar();
    const a = activa(), l = lista();
    modal(`<h2>☁️ Google y Drive de ${esc(tNombre() || 'la estudiante')}</h2>
      <p class="muted">Cada cuenta de Google tiene su script «Tareas de Jana». Elige cuál usa este perfil: ahí se guardan tareas, juegos, guiones, bibliotecas y el conocimiento comprimido de Aura.</p>
      <div id="gcL">${l.length ? l.map((c, i) => `<div class="owlm" style="background:#fff;border:2px solid ${a && a.url === c.url ? '#4CAF50' : '#eee'};margin:6px 0">
          <b>${a && a.url === c.url ? '✅ ' : ''}${esc(c.nombre)}</b>${c.correo ? ` · <span class="muted">${esc(c.correo)}</span>` : ''}${c.version ? ` <small class="muted">· script v${c.version}${c.version < 3 ? ' (actualízalo)' : ''}</small>` : ''}
          <div class="row" style="gap:6px;margin-top:6px">${a && a.url === c.url ? '' : `<button class="sm" data-usar="${i}">Usar esta</button>`}<button class="sec sm" data-probar="${i}">🔎 Comprobar</button><button class="sec sm" data-quitar="${i}">Quitar</button></div></div>`).join('') : '<p class="muted">Todavía no hay cuentas conectadas.</p>'}</div>
      <details style="margin-top:8px"><summary><b>➕ Agregar una cuenta</b></summary>
        <input id="ggN" placeholder="Nombre (ej.: Jana, Papá)" autocomplete="off" style="margin-top:6px">
        <input id="ggU" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" style="margin-top:6px">
        <input id="ggT" type="password" placeholder="Token" autocomplete="off" style="margin-top:6px">
        <button id="ggOk" style="margin-top:6px">Guardar y comprobar</button></details>
      <p class="muted" style="font-size:.9em;margin-top:8px">💻 <b>Desde el PC</b>: con la tablet conectada por USB, doble clic en <b>Conectar-Drive</b> (carpeta «Aprende y Juega» del Escritorio) y pega el token: la tablet queda conectada sola.</p>
      <div id="ggM" class="muted" style="margin:8px 0"></div>
      <button class="sec" data-cerrar>Cerrar</button>`, m => {
      const msg = t => { m.querySelector('#ggM').innerHTML = t; };
      m.querySelectorAll('[data-usar]').forEach(b => b.onclick = async () => { const c = l[+b.dataset.usar]; usar(c); msg('⏳ Comprobando…'); const r = await probar(c); r.ok ? (toast('Ahora se usa ' + (c.correo || c.nombre)), pantalla()) : msg('⚠️ ' + esc(r.error)); });
      m.querySelectorAll('[data-probar]').forEach(b => b.onclick = async () => { const c = l[+b.dataset.probar]; msg('⏳ Comprobando…'); const r = await probar(c); r.ok ? (toast('✅ ' + (r.correo || 'Conectado')), pantalla()) : msg('⚠️ ' + esc(r.error)); });
      m.querySelectorAll('[data-quitar]').forEach(b => b.onclick = () => {
        const c = l[+b.dataset.quitar];
        modal(`<h2>¿Quitar «${esc(c.nombre)}»?</h2><p>Solo se quita de esta tablet. Lo que está en el Drive de esa cuenta sigue igual.</p><div class="row"><button data-si>Sí, quitar</button><button class="sec" data-cerrar>No</button></div>`, mm => { mm.querySelector('[data-si]').onclick = () => { quitar(c.url); cerrarModal(); pantalla(); }; });
      });
      m.querySelector('#ggOk').onclick = async () => {
        msg('⏳ Comprobando…');
        try { const r = await agregar({nombre: m.querySelector('#ggN').value, url: m.querySelector('#ggU').value, token: m.querySelector('#ggT').value}); toast('✅ Conectado con ' + (r.correo || 'Google')); pantalla(); }
        catch (e) { msg('⚠️ ' + esc(e.message)); }
      };
    });
  }

  // ---------- enlace desde el PC ----------
  async function revisarEnlace() {
    let u = ''; try { u = window.Android && Android.tomarEnlace ? Android.tomarEnlace() : ''; } catch (e) { }
    if (!u || !/^aprendejuega:\/\/conectar/i.test(u)) return;
    const q = {}; String(u.split('?')[1] || '').split('&').forEach(p => { const [k, v] = p.split('='); if (k) q[decodeURIComponent(k)] = decodeURIComponent(String(v || '').replace(/\+/g, ' ')); });
    try {
      const r = await agregar({url: q.url, token: q.token, nombre: q.nombre || 'Google'});
      modal(`<h2>☁️ Drive conectado</h2><p>✅ La app quedó conectada con <b>${esc(r.correo || q.nombre || 'Google')}</b>${r.version ? ` (script versión ${r.version})` : ''}.</p>
        <p class="muted">Ya puedes guardar tareas, juegos y guiones en el Drive, y el conocimiento comprimido de Aura (☁️ Respaldo).</p><button data-cerrar>Listo</button>`);
    } catch (e) { modal(`<h2>☁️ No se pudo conectar</h2><p>😕 ${esc(e.message)}</p><p class="muted">Revisa el token y vuelve a ejecutar Conectar-Drive en el PC.</p><button data-cerrar>Cerrar</button>`); }
  }
  window.revisarEnlace = revisarEnlace;
  setTimeout(revisarEnlace, 1500);
  setTimeout(migrar, 3000);
  return {lista, activa, agregar, probar, usar, quitar, pantalla, revisarEnlace};
})();
// la pantalla «☁️ Google» de Tareas usa la nueva, con varias cuentas
if (typeof tGoogle === 'function') { window.tGoogle = tGoogle = function () { pedirPin(() => GCUENTAS.pantalla()); }; }
