// Aprende y Juega · 🔄 Agente de actualizaciones
// Revisa GitHub (releases del repositorio de la app) al abrir y cada 6 horas. Si hay una versión nueva:
// avisa con las novedades y, con «Actualizar», la descarga y abre el instalador de Android (siempre se confirma
// con un toque; Android no deja instalar sin que alguien lo apruebe). Nada se borra: se instala encima.
'use strict';

const ACTUALIZADOR = (() => {
  const API = 'https://api.github.com/repos/penarandam273/aprende-y-juega/releases/latest';
  const cfg = () => Object.assign({auto: true, bajarSolo: true}, store.get('act_cfg', {}));
  const instalada = () => { try { const [v, c] = String(Android.versionApp()).split('|'); return {nombre: v, codigo: +c || 0}; } catch (e) { return {nombre: '?', codigo: 0}; } };
  const codigoDe = tag => +(String(tag).match(/(\d+)\s*$/) || [])[1] || 0;
  let ultima = null, avisoVisible = false;

  async function revisar(manual) {
    if (navigator.onLine === false) { if (manual) toast('No hay internet para buscar actualizaciones'); return null; }
    try {
      const r = await fetch(API, {headers: {Accept: 'application/vnd.github+json'}});
      if (!r.ok) throw new Error('GitHub respondió ' + r.status);
      const j = await r.json(), apk = (j.assets || []).find(a => /\.apk$/i.test(a.name));
      ultima = {tag: j.tag_name, codigo: codigoDe(j.tag_name), nombre: String(j.tag_name).replace(/^v/, ''), notas: j.body || '', url: apk && apk.browser_download_url, peso: apk ? apk.size : 0, fecha: j.published_at};
      store.set('act_ultima', {t: Date.now(), tag: ultima.tag});
      const hay = ultima.url && ultima.codigo > instalada().codigo;
      if (hay) avisar(); else if (manual) toast(`✅ Tienes la última versión (${instalada().nombre})`);
      return {hay, ultima, instalada: instalada()};
    } catch (e) { if (manual) toast('😕 No pude revisar: ' + e.message); return null; }
  }
  // las novedades vienen en Markdown sencillo
  const notasHtml = t => esc(String(t).slice(0, 2500)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1').replace(/^#+\s*(.*)$/gm, '<b>$1</b>').replace(/^\s*-\s+/gm, '• ').replace(/\n/g, '<br>');
  function avisar() {
    if (avisoVisible || !ultima) return;
    avisoVisible = true;
    modal(`<h2>🔄 Hay una versión nueva</h2>
      <p>Tienes la <b>${esc(instalada().nombre)}</b> y salió la <b>${esc(ultima.nombre)}</b>${ultima.peso ? ` (${(ultima.peso / 1048576).toFixed(1)} MB)` : ''}. Se instala encima: no se pierde el progreso.</p>
      <div class="muted" style="max-height:220px;overflow:auto;font-size:.9em;border:1px solid #eee;border-radius:10px;padding:8px">${notasHtml(ultima.notas)}</div>
      <div class="row" style="margin-top:10px;gap:6px"><button id="actSi">⬇️ Actualizar ahora</button><button class="sec" id="actLuego" data-cerrar>Más tarde</button></div>
      <p id="actMsg" class="muted" style="margin-top:6px"></p>`, () => {
      $('#actSi').onclick = () => instalar();
      $('#actLuego').addEventListener('click', () => { avisoVisible = false; });
    });
  }
  function instalar() {
    if (!ultima || !ultima.url) return toast('Primero busca la actualización');
    if (typeof Android === 'undefined' || !Android.actualizarDesde) { window.open(ultima.url, '_blank'); return; }
    const m = t => { const e = $('#actMsg'); if (e) e.innerHTML = t; else toast(t.replace(/<[^>]+>/g, '')); };
    if (Android.puedeInstalar && !Android.puedeInstalar()) m('Android va a pedir permiso una sola vez: activa «Permitir de esta fuente» y vuelve a la app.');
    else m('⬇️ Descargando…');
    const b = $('#actSi'); if (b) b.disabled = true;
    Android.actualizarDesde(ultima.url);
  }
  window.onActualizacion = (estado, dato) => {
    const e = $('#actMsg'), m = t => { if (e) e.innerHTML = t; };
    if (estado === 'bajando') m(`⬇️ Descargando… ${dato}%`);
    else if (estado === 'instalando') { m('📦 Toca «Instalar» en la ventana de Android.'); avisoVisible = false; }
    else if (estado === 'permiso') { m('🔐 Activa «Permitir de esta fuente», vuelve y toca otra vez «Actualizar ahora».'); const b = $('#actSi'); if (b) b.disabled = false; }
    else if (estado === 'error') { m('😕 ' + esc(dato)); const b = $('#actSi'); if (b) b.disabled = false; }
  };

  // pantalla de ajustes (⚙️ Ajustes de papá → 🔄 Actualizaciones)
  function ajustes() {
    const c = cfg(), u = store.get('act_ultima', null);
    modal(`<h2>🔄 Agente de actualizaciones</h2>
      <p class="muted">Revisa si hay una versión nueva de Aprende y Juega al abrir la app y cada 6 horas. Instalada: <b>${esc(instalada().nombre)}</b>${u ? ` · última revisión: ${new Date(u.t).toLocaleString('es-CO')} (${esc(u.tag)})` : ''}.</p>
      <label class="row" style="flex-wrap:nowrap;gap:8px"><input type="checkbox" id="actAuto" style="width:auto" ${c.auto ? 'checked' : ''}><span>Revisar solo y avisar cuando haya una versión nueva</span></label>
      <div class="row" style="margin-top:10px;gap:6px"><button id="actBuscar">🔎 Buscar ahora</button><button class="sec" data-cerrar>Cerrar</button></div>`, () => {
      $('#actAuto').onchange = e => { const x = cfg(); x.auto = e.target.checked; store.set('act_cfg', x); };
      $('#actBuscar').onclick = async () => { cerrarModal(); await revisar(true); };
    });
  }

  // revisión automática
  function iniciar() {
    if (!cfg().auto) return;
    setTimeout(() => revisar(false), 20000);
    setInterval(() => { if (cfg().auto) revisar(false); }, 6 * 3600000);
  }
  iniciar();
  return {revisar, instalar, ajustes, instalada, ultima: () => ultima};
})();
