// Aprende y Juega · «Tareas con Aura»: el ayudante de tareas de Jana (y de cada perfil).
// - Aura reconoce a quien estudia (perfil + nivel educativo) y la saluda, recuerda sus tareas y entregas.
// - Ayuda por materia (bachillerato y universidad): fichas sin internet + tutor con Gemini que guía paso a paso.
// - Bibliotecas y buscadores gratuitos para investigar.
// - Taller: resúmenes, ensayos, redacción, cuentos, oratoria, presentaciones, guiones de video,
//   contenido educativo para redes (con reglas de seguridad) y sopas de letras.
// - Fe católica: pasajes por tema (cita + explicación + enlace oficial), oraciones y Evangelio del día.
// - Todo se exporta a Word, PDF, PowerPoint, texto, HTML, Markdown y RTF, y se puede guardar en el Drive de Jana.
'use strict';

SECCIONES.splice(1, 0, {id: 'tareas', t: 'Tareas con Aura', e: '📚', c: '#E9E1FF', d: 'Ayuda con todas tus tareas'});

// ---------- datos por perfil ----------
const tGet = (k, d) => PERFIL.get('tar_' + k, d);
const tSet = (k, v) => PERFIL.set('tar_' + k, v);
const tNombre = () => { const p = PERFIL.actual(); return p ? p.nombre : ''; };
const tEst = () => tGet('est', {nivel: '', grado: '', carrera: ''});
function tEstTexto() {
  const e = tEst();
  if (e.nivel === 'uni') return `universitaria${e.grado ? ', semestre ' + e.grado : ''}${e.carrera ? ', carrera de ' + e.carrera : ''}`;
  if (e.nivel === 'bach') return `de bachillerato${e.grado ? ', grado ' + e.grado + '°' : ''}`;
  if (e.nivel === 'prim') return `de primaria${e.grado ? ', grado ' + e.grado + '°' : ''}`;
  return '';
}
const tMateria = id => TAR_MATERIAS.find(m => m.id === id);
const tHoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function tDias(fecha) { if (!fecha) return null; const a = new Date(tHoy() + 'T00:00:00'), b = new Date(fecha + 'T00:00:00'); return Math.round((b - a) / 86400000); }
function tCuando(fecha) {
  const d = tDias(fecha); if (d == null) return 'sin fecha';
  if (d < 0) return `venció hace ${-d} día${d === -1 ? '' : 's'}`; if (d === 0) return 'es para hoy'; if (d === 1) return 'es para mañana';
  return `en ${d} días`;
}
function tRacha(sumar = true) {
  const dias = tGet('dias', []), hoy = tHoy();
  if (sumar && !dias.includes(hoy)) { dias.push(hoy); tSet('dias', dias.slice(-60)); }
  let n = 0; const d = new Date();
  for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (!dias.includes(k)) break; n++; d.setDate(d.getDate() - 1); }
  return n;
}
const tTareas = () => tGet('tareas', []).filter(t => !t.borrada);
function tGuardarTarea(t) {
  const l = tGet('tareas', []); t.act = Date.now();
  const i = l.findIndex(x => x.id === t.id); if (i >= 0) l[i] = t; else l.push(t);
  tSet('tareas', l);
}
function tLimpiar() { stopSpeak(); window.scrollTo(0, 0); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } }
const tVolver = fn => `<button class="sec sm" onclick="${fn}">← Volver</button>`;
const tCab = (titulo, volver = "go('tareas')") => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${titulo}</h2>${tVolver(volver)}</div></div>`;

// ---------- reglas de Aura como tutor de tareas ----------
let TAR_ACTIVO = false;
{
  const reglasAntes = IA.reglas.bind(IA);
  IA.reglas = function () {
    let r = reglasAntes();
    const est = tEstTexto();
    if (est) r += `\nQuien estudia es ${tNombre() || 'una estudiante'}, ${est} (Colombia). Adapta el nivel de las explicaciones a eso.`;
    if (TAR_ACTIVO && history.state === 'tareas') r += `\nAhora eres el tutor de tareas de ${tNombre() || 'la estudiante'}. Reglas:
- Enseña de verdad: explica el método paso a paso, con ejemplos, y verifica que entienda. Si te piden solo la respuesta, dala pero explica cómo se obtiene.
- Sé exacto. No inventes datos, fechas, autores, libros, citas ni referencias. Si no estás seguro de algo, dilo y sugiere dónde comprobarlo (biblioteca, libro de texto, docente).
- Cuando des referencias, que sean reales y conocidas; indica que debe verificarlas.
- Para la Biblia: da la cita exacta (libro, capítulo y versículos, con la numeración de las Biblias católicas) y explica con tus propias palabras; no copies pasajes largos y no inventes versículos. Respeta la fe católica.
- Si es una tarea de escribir, ayuda a que el texto sea de ella: propone estructura e ideas y anímala a escribir con su voz; recuerda citar las fuentes y que copiar sin citar es plagio.
- Contenido para redes sociales: solo educativo y positivo. Nunca pidas ni muestres datos personales (nombre completo, colegio, dirección, ubicación, uniforme). Recuerda pedir permiso a papá o mamá antes de publicar.
- Nunca pidas datos personales. Usa títulos cortos en negrita y listas para que se lea fácil.`;
    return r;
  };
}

// ---------- vista de resultado reutilizable (leer, editar, guardar, exportar) ----------
let TAR_DOC = null; // documento que se está viendo
function tResultado(cont, html, titulo, materia, extra = {}) {
  TAR_DOC = {...TEXP.desdeHtml(html, titulo, materia), ...extra};
  cont.innerHTML = `<div class="owlm" id="tarTxt" style="background:#fff;border:2px solid #E9E1FF">${html}</div>
    <div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">
      <button class="sm" onclick="TEXP.dialogo(tDocActual())">📤 Exportar</button>
      <button class="sec sm" onclick="tGuardarDoc()">💾 Guardar en Mis documentos</button>
      <button class="sec sm" onclick="tEditar(this)">✏️ Editar</button>
      <button class="sec sm" onclick="speak($('#tarTxt').innerText)">🔊 Leer</button>
    </div>`;
}
function tDocActual() {
  const el = $('#tarTxt');
  if (el && TAR_DOC) { const d = TEXP.desdeHtml(el.innerHTML, TAR_DOC.titulo, TAR_DOC.materia); TAR_DOC = {...TAR_DOC, bloques: d.bloques}; }
  return TAR_DOC;
}
function tEditar(b) {
  const el = $('#tarTxt'); if (!el) return;
  const on = el.contentEditable !== 'true';
  el.contentEditable = on ? 'true' : 'false'; el.style.outline = on ? '3px dashed #6C4BF4' : '';
  b.textContent = on ? '✅ Terminar de editar' : '✏️ Editar';
  if (on) { el.focus(); toast('Escribe directamente sobre el texto'); } else tDocActual();
}
function tGuardarDoc() {
  const d = tDocActual(); if (!d) return;
  const l = tGet('docs', []);
  const nombre = prompt('Nombre del documento', d.titulo); if (nombre === null) return;
  d.titulo = nombre.trim().slice(0, 90) || d.titulo;
  l.unshift({id: 'd' + Date.now().toString(36), titulo: d.titulo, materia: d.materia, html: $('#tarTxt').innerHTML, diapos: d.diapos || null, fecha: Date.now()});
  tSet('docs', l.slice(0, 200)); toast('Guardado en «Mis documentos»'); stars(1);
}

// Pide algo a Aura con texto que llega poco a poco
async function tPedir(boton, cont, prompt, titulo, materia, op = {}) {
  TAR_ACTIVO = true;
  return Promise.resolve(conIA(() => pensando(boton, async () => {
    cont.innerHTML = '<div class="owlm" id="tarTxt">🔮 Pensando…</div>';
    const partes = [{text: prompt}];
    if (op.foto) partes.push({inline_data: {mime_type: 'image/jpeg', data: op.foto}});
    const html = limpiarHtml(await IA.llamar(partes, {max: op.max || 4096, onText: t => { const el = $('#tarTxt'); if (el) el.innerHTML = limpiarHtml(t); }}));
    tResultado(cont, html, titulo, materia);
    tRacha(); stars(1);
    return html;
  })));
}

// ---------- búsqueda sin internet en las fichas ----------
const T_VACIAS = new Set('el la los las un una unos unas de del al a en y o que como cual cuales es son se me te mi mis tu tus su sus por para con sin sobre que qué cómo cuál quien quién ayuda ayudame ayúdame explica explicame explícame dime necesito tarea hacer hago haga puedo puedes favor porfa porfavor cuando fue fueron era eran donde dónde cuales cuántos cuantos cuanto cuánto porque sirve sobre entre ese esa eso este esta esto lo le les ya muy mas más hay tiene tengo tienen'.split(' '));
const tRaiz = w => w.length > 5 ? w.slice(0, 5) : w;
const tTok = s => norm(String(s || '')).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !T_VACIAS.has(w)).map(tRaiz);
let T_INDICE = null;
function tBuscarFichas(q, materia) {
  if (!T_INDICE) T_INDICE = TAR_MATERIAS.flatMap(m => m.fichas.map(f => ({m, f, tit: new Set(tTok(f[0])), mat: new Set(tTok(m.n)), cuerpo: new Set(tTok(f[1]))})));
  const ws = [...new Set(tTok(q))]; if (!ws.length) return [];
  return T_INDICE.filter(x => !materia || x.m.id === materia).map(x => {
    let s = 0, todas = true;
    ws.forEach(w => { const a = x.tit.has(w), b = x.mat.has(w), c = x.cuerpo.has(w); if (a) s += 3; if (b) s += 1.5; if (c) s += 1.5; if (!a && !b && !c) todas = false; });
    if (todas) s += 2;
    return {...x, s};
  }).filter(x => x.s >= 3).sort((a, b) => b.s - a.s).slice(0, 4);
}
const tFichaHtml = (m, f) => `<div class="owlm" style="background:#fff;border:2px solid ${m.c};margin-bottom:8px"><b>${m.e} ${esc(f[0])}</b><br><small class="muted">${esc(m.n)}</small><p style="margin:6px 0 0">${esc(f[1])}</p></div>`;
function tLinks(libs, q) {
  const enc = encodeURIComponent(q || '');
  return libs.map(id => TAR_BIBLIOTECAS.find(b => b.id === id)).filter(Boolean).map(b =>
    `<a class="link" href="${esc(b.url.replace('{q}', enc))}" target="_blank" rel="noopener" style="display:block;margin:4px 0"><button class="sec" style="width:100%;text-align:left">${b.e} ${esc(b.n)}<br><small class="muted">${esc(b.d)}</small></button></a>`).join('');
}

// ---------- inicio de «Tareas con Aura» ----------
R.tareas = function () {
  TAR_ACTIVO = true; cleanup = () => { TAR_ACTIVO = false; };
  const nombre = tNombre(), est = tEst(), lista = tTareas(), pend = lista.filter(t => t.estado !== 'lista');
  const pronto = pend.filter(t => t.entrega && tDias(t.entrega) <= 2).sort((a, b) => (a.entrega || '').localeCompare(b.entrega || ''));
  const h = new Date().getHours(), saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  const racha = tRacha(false);
  view.innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#E9E1FF,#fff)">
      <div class="row" style="flex-wrap:nowrap">${auraAv(48)}<span style="font-size:30px">📚</span>
        <div><b>¡${saludo}${nombre ? ', ' + esc(nombre) : ''}!</b>
        <div class="muted">${est.nivel ? 'Estudiante ' + esc(tEstTexto()) + '.' : 'Cuéntame en qué grado estás para ayudarte mejor.'}
        ${pend.length ? ` Tienes <b>${pend.length}</b> tarea${pend.length > 1 ? 's' : ''} pendiente${pend.length > 1 ? 's' : ''}.` : ' ¡No tienes tareas pendientes!'}${racha > 1 ? ` 🔥 ${racha} días seguidos estudiando.` : ''}</div></div></div>
      ${pronto.length ? `<div style="margin-top:10px">${pronto.map(t => `<div class="pill" style="display:block;margin:4px 0;background:${tDias(t.entrega) < 0 ? '#FFDDDD' : '#FFF1CC'}">⏰ ${esc(t.titulo)} · ${esc((tMateria(t.materia) || {}).n || '')} — <b>${tCuando(t.entrega)}</b></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:10px;gap:6px"><button class="sm" onclick="tPerfil()">🎓 Mi perfil de estudiante</button><button class="sec sm" onclick="tGoogle()">☁️ Google</button></div>
    </div>
    <div class="grid">
      <button class="tile" onclick="tAyuda()"><span class="em" style="background:#FFF1CC">🔮</span>Ayúdame con una tarea<small>Escribe o toma foto</small></button>
      <button class="tile" onclick="tLista()"><span class="em" style="background:#DCEFFF">🗓️</span>Mis tareas<small>${pend.length} pendientes</small></button>
      <button class="tile" onclick="tMaterias()"><span class="em" style="background:#DDF5E8">📘</span>Materias<small>${TAR_MATERIAS.length} materias con fichas</small></button>
      <button class="tile" onclick="tBuscar()"><span class="em" style="background:#FFE3D8">🔎</span>Investigar<small>${TAR_BIBLIOTECAS.length} bibliotecas gratis</small></button>
      <button class="tile" onclick="tTaller()"><span class="em" style="background:#FFDDEE">✍️</span>Taller de escritura<small>Ensayos, resúmenes, cuentos…</small></button>
      <button class="tile" onclick="tFe()"><span class="em" style="background:#EEE9FF">✝️</span>Fe católica<small>Pasajes y oraciones</small></button>
      <button class="tile" onclick="tDocs()"><span class="em" style="background:#E3F8EE">🗂️</span>Mis documentos<small>${tGet('docs', []).length} guardados</small></button>
      <button class="tile" onclick="tEstudio()"><span class="em" style="background:#FFF1CC">⏱️</span>Modo estudio<small>25 min de concentración</small></button>
      <button class="tile" onclick="tDocNuevo()"><span class="em" style="background:#DCEFFF">📝</span>Documento nuevo<small>Escribe y exporta a Word o PDF</small></button>
    </div>`;
  if (!est.nivel && PERFIL.actual()) setTimeout(() => { if (history.state === 'tareas' && !tEst().nivel) tPerfil(); }, 400);
};

// ---------- perfil de estudiante ----------
function tPerfil() {
  const e = tEst();
  if (!PERFIL.actual()) { modal(`<h2>🎓 Primero un perfil</h2><p>Papá crea tu perfil en <b>⚙️ Ajustes</b> (por ejemplo «Jana») para que Aura te reconozca.</p><div class="row"><button data-aj>⚙️ Ajustes</button><button class="sec" data-cerrar>Ahora no</button></div>`, m => { m.querySelector('[data-aj]').onclick = () => { cerrarModal(); ajustesPapa(); }; }); return; }
  modal(`<h2>🎓 Hola, ${esc(tNombre())}</h2><p class="muted">Así Aura te explica a tu nivel. No pongas el nombre del colegio ni datos personales.</p>
    <label class="muted">¿Qué estudias?</label>
    <select id="peN"><option value="prim" ${e.nivel === 'prim' ? 'selected' : ''}>Primaria</option><option value="bach" ${e.nivel === 'bach' || !e.nivel ? 'selected' : ''}>Bachillerato</option><option value="uni" ${e.nivel === 'uni' ? 'selected' : ''}>Universidad</option></select>
    <label class="muted" id="peGl">Grado</label><input id="peG" inputmode="numeric" maxlength="2" value="${esc(e.grado || '')}" placeholder="Ej.: 9">
    <div id="peCd"><label class="muted">Carrera</label><input id="peC" maxlength="60" value="${esc(e.carrera || '')}" placeholder="Ej.: Psicología"></div>
    <div class="row" style="margin-top:12px"><button id="peOk">Guardar</button><button class="sec" data-cerrar>Cancelar</button></div>`, m => {
    const pinta = () => { const u = m.querySelector('#peN').value === 'uni'; m.querySelector('#peGl').textContent = u ? 'Semestre' : 'Grado'; m.querySelector('#peCd').hidden = !u; };
    m.querySelector('#peN').onchange = pinta; pinta();
    m.querySelector('#peOk').onclick = () => {
      const n = m.querySelector('#peN').value;
      tSet('est', {nivel: n, grado: m.querySelector('#peG').value.replace(/\D/g, '').slice(0, 2), carrera: n === 'uni' ? m.querySelector('#peC').value.trim().slice(0, 60) : ''});
      cerrarModal(); toast('¡Listo! Aura ya te conoce mejor 🔮'); R.tareas();
    };
  });
}

// ---------- Ayúdame con una tarea (tutor) ----------
let T_CHAT = [];
function tSelMateria(id, sel) {
  return `<select id="${id}"><option value="">Materia (opcional)</option>${TAR_MATERIAS.map(m => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${m.e} ${esc(m.n)}</option>`).join('')}</select>`;
}
function tAyuda(materia, tareaId) {
  tLimpiar(); TAR_ACTIVO = true; T_CHAT = [];
  const t = tareaId ? tTareas().find(x => x.id === tareaId) : null;
  if (t) materia = t.materia;
  view.innerHTML = tCab('🔮 Ayúdame con una tarea') + `<div class="card">
    ${tSelMateria('ayM', materia)}
    <textarea id="ayQ" rows="4" placeholder="Escribe tu tarea o tu pregunta. Ej.: Explícame cómo balancear Fe + O₂ → Fe₂O₃" style="margin-top:8px">${t ? esc(t.titulo + (t.detalle ? '. ' + t.detalle : '')) : ''}</textarea>
    <div class="row" style="gap:6px;margin-top:6px"><label class="sec sm" style="cursor:pointer;padding:8px 12px;border-radius:12px">📷 Foto de la tarea<input id="ayF" type="file" accept="image/*" capture="environment" hidden></label><small class="muted" id="ayFn"></small></div>
    <div class="grid" style="margin-top:8px">
      <button class="sec" data-modo="explica">👣 Explícame paso a paso</button>
      <button class="sec" data-modo="pistas">💡 Dame pistas (yo lo resuelvo)</button>
      <button class="sec" data-modo="revisa">✅ Revisa mi respuesta</button>
      <button class="sec" data-modo="quiz">❓ Hazme un quiz</button>
    </div></div>
    <div id="ayR"></div><div id="aySig"></div>`;
  let foto = null;
  $('#ayF').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { foto = await fotoA64(f); $('#ayFn').textContent = '✔ Foto lista'; } catch (x) { toast(x.message); } };
  view.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => {
    const q = $('#ayQ').value.trim(), mid = $('#ayM').value, m = tMateria(mid);
    if (!q && !foto) return toast('Escribe tu tarea o toma una foto');
    if (b.dataset.modo === 'quiz') return tQuiz(b, q || (m ? m.n : ''), mid);
    if (!IA.lista() || !IA.enLinea()) return tSinInternet(q, mid);
    const modos = {
      explica: 'Explícame paso a paso cómo resolver esto, con un ejemplo parecido y al final la respuesta comprobada.',
      pistas: 'NO me des la respuesta final. Dame 3 pistas ordenadas de la más general a la más concreta para que yo lo resuelva, y una pregunta para comprobar si voy bien.',
      revisa: 'Revisa mi respuesta o mi trabajo: dime qué está bien, qué está mal, por qué y cómo corregirlo. Pon una nota del 1 al 5 con una razón.'
    };
    const p = `${m ? 'Materia: ' + m.n + '.\n' : ''}${foto ? 'La tarea está en la foto.\n' : ''}${q ? 'Tarea o pregunta: ' + q + '\n' : ''}\n${modos[b.dataset.modo]}`;
    T_CHAT = [{role: 'user', parts: [{text: p}]}];
    tPedir(b, $('#ayR'), p, (q || 'Tarea').slice(0, 70), m ? m.n : '', {foto}).then(html => {
      if (!html) return;
      T_CHAT.push({role: 'model', parts: [{text: html}]});
      $('#aySig').innerHTML = `<div class="card"><b>¿Seguimos?</b><div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:6px"><input id="ayS" placeholder="Pregúntale algo más a Aura"><button id="ayB">➤</button></div><div id="ayCh"></div></div>`;
      $('#ayB').onclick = tSeguir; $('#ayS').onkeydown = e => { if (e.key === 'Enter') tSeguir(); };
    });
  });
}
async function tSeguir() {
  const q = $('#ayS').value.trim(); if (!q) return;
  $('#ayS').value = '';
  const caja = document.createElement('div'); caja.innerHTML = `<div class="msg yo">${esc(q)}</div><div class="owlm">🔮 …</div>`; $('#ayCh').appendChild(caja);
  const r = caja.lastChild;
  TAR_ACTIVO = true;
  try {
    const html = limpiarHtml(await IA.llamar([{text: q}], {historial: T_CHAT, max: 2400, onText: t => { r.innerHTML = limpiarHtml(t); }}));
    r.innerHTML = html; T_CHAT.push({role: 'user', parts: [{text: q}]}, {role: 'model', parts: [{text: html}]});
    if (T_CHAT.length > 20) T_CHAT = T_CHAT.slice(-20);
  } catch (e) { r.innerHTML = '😕 ' + esc(e.message || 'No pude responder'); }
}
function tSinInternet(q, materia) {
  const fs = tBuscarFichas(q, materia);
  const m = tMateria(materia);
  $('#ayR').innerHTML = `<div class="card"><b>🔮 ${!IA.lista() ? 'Aura Inteligente no está activa' : 'Sin internet'}: esto encontré en mis fichas</b>
    <div style="margin-top:8px">${fs.length ? fs.map(x => tFichaHtml(x.m, x.f)).join('') : '<p class="muted">No encontré una ficha para eso. Prueba con otras palabras o busca en las bibliotecas cuando tengas internet.</p>'}</div>
    <h3 style="margin:10px 0 4px">Busca más aquí</h3>${tLinks(m ? m.libs : ['wiki', 'khan', 'colapr', 'youtube'], q)}</div>`;
}
async function tQuiz(boton, tema, materia) {
  if (!IA.lista() || !IA.enLinea()) return tFlash(materia);
  TAR_ACTIVO = true;
  const m = tMateria(materia);
  conIA(() => pensando(boton, async () => {
    const j = await IA.json(`Crea un quiz de 5 preguntas de selección múltiple sobre: ${tema}${m ? ' (materia ' + m.n + ')' : ''}, al nivel de la estudiante. Responde SOLO JSON: {"titulo":"...","preguntas":[{"p":"pregunta","o":["a","b","c","d"],"r":0,"e":"explicación corta de la respuesta"}]} donde r es el índice (0 a 3) de la opción correcta.`, {max: 3000});
    const ps = (j && j.preguntas || []).filter(x => x && x.p && Array.isArray(x.o) && x.o.length >= 2 && x.r >= 0 && x.r < x.o.length).slice(0, 8);
    if (!ps.length) throw new Error('Aura no pudo armar el quiz');
    tQuizVer(j.titulo || 'Quiz', ps, materia);
  }));
}
function tQuizVer(titulo, ps, materia) {
  let bien = 0, hechas = 0;
  $('#ayR').innerHTML = `<div class="card"><h3 style="margin-top:0">❓ ${esc(titulo)}</h3>${ps.map((q, i) => `<div style="margin:12px 0"><b>${i + 1}. ${esc(q.p)}</b><div class="opts" data-q="${i}">${q.o.map((o, k) => `<button class="sec" data-k="${k}" style="text-align:left">${esc(o)}</button>`).join('')}</div><div class="muted" id="qe${i}"></div></div>`).join('')}<div id="qTot"></div></div>`;
  $('#ayR').querySelectorAll('[data-q]').forEach(c => c.querySelectorAll('button').forEach(b => b.onclick = () => {
    if (c.dataset.hecha) return; c.dataset.hecha = 1; hechas++;
    const q = ps[+c.dataset.q], k = +b.dataset.k;
    c.querySelectorAll('button')[q.r].style.background = '#C9F2DA'; if (k !== q.r) b.style.background = '#FFD6D6'; else { bien++; }
    $('#qe' + c.dataset.q).innerHTML = (k === q.r ? '✅ ¡Bien! ' : '❌ ') + esc(q.e || '');
    if (hechas === ps.length) { $('#qTot').innerHTML = `<div class="owlm"><b>Resultado: ${bien} de ${ps.length}</b> ${bien === ps.length ? '🏆 ¡Perfecto!' : bien >= ps.length / 2 ? '👏 ¡Muy bien!' : '💪 Repasa y vuelve a intentarlo.'}</div>`; stars(bien); tRacha(); }
  }));
}
function tFlash(materia) {
  const m = tMateria(materia) || TAR_MATERIAS[0];
  let i = 0, ver = false;
  const pinta = () => {
    const f = m.fichas[i];
    $('#ayR').innerHTML = `<div class="card"><b>🃏 Repaso sin internet · ${esc(m.n)}</b><p class="muted">Piensa qué sabes del tema y luego toca la tarjeta.</p>
      <div class="owlm" id="flC" style="background:#fff;border:2px solid ${m.c};min-height:110px;cursor:pointer"><b>${esc(f[0])}</b>${ver ? '<p>' + esc(f[1]) + '</p>' : '<p class="muted">Toca para ver</p>'}</div>
      <div class="row" style="margin-top:8px"><button class="sec" id="flA">◀</button><span class="muted">${i + 1} / ${m.fichas.length}</span><button class="sec" id="flS">▶</button></div></div>`;
    $('#flC').onclick = () => { ver = !ver; pinta(); };
    $('#flA').onclick = () => { i = (i + m.fichas.length - 1) % m.fichas.length; ver = false; pinta(); };
    $('#flS').onclick = () => { i = (i + 1) % m.fichas.length; ver = false; pinta(); };
  };
  pinta();
}

// ---------- Mis tareas (agenda) ----------
function tLista() {
  tLimpiar();
  const l = tTareas().sort((a, b) => (a.estado === 'lista') - (b.estado === 'lista') || (a.entrega || '9999').localeCompare(b.entrega || '9999'));
  const EST = {pendiente: ['⏳', 'Pendiente', '#FFF1CC'], haciendo: ['✍️', 'Haciéndola', '#DCEFFF'], lista: ['✅', 'Lista', '#DDF5E8']};
  view.innerHTML = tCab('🗓️ Mis tareas') + `<div class="card"><button style="width:100%" onclick="tEditarTarea()">➕ Nueva tarea</button>
    ${TGOOGLE.lista() ? '<div class="row" style="gap:6px;margin-top:8px"><button class="sec sm" onclick="tSync(this)">🔄 Sincronizar con Google</button><button class="sec sm" onclick="tResumenPapa(this)">📧 Enviar resumen a papá</button></div>' : ''}</div>` +
    (l.length ? l.map(t => {
      const m = tMateria(t.materia), e = EST[t.estado] || EST.pendiente;
      return `<div class="card" style="border-left:6px solid ${m ? m.c : '#ccc'}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${m ? m.e : '📌'} ${esc(t.titulo)}</b><span class="pill" style="background:${e[2]}">${e[0]} ${e[1]}</span></div>
        <small class="muted">${m ? esc(m.n) + ' · ' : ''}${t.entrega ? 'Entrega ' + esc(t.entrega) + ' (' + tCuando(t.entrega) + ')' : 'Sin fecha'}</small>
        ${t.detalle ? `<p style="margin:6px 0">${esc(t.detalle)}</p>` : ''}
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="sm" onclick="tAyuda(null,'${t.id}')">🔮 Ayúdame</button>
        <button class="sec sm" onclick="tEstado('${t.id}')">${t.estado === 'lista' ? '↩️ Reabrir' : t.estado === 'haciendo' ? '✅ Terminé' : '✍️ Empecé'}</button>
        <button class="sec sm" onclick="tEditarTarea('${t.id}')">✏️</button><button class="sec sm" onclick="tBorrarTarea('${t.id}')">🗑️</button></div></div>`;
    }).join('') : '<div class="card muted">Aún no tienes tareas anotadas. Toca «➕ Nueva tarea».</div>');
}
function tEditarTarea(id) {
  const t = id ? tTareas().find(x => x.id === id) : {id: 't' + Date.now().toString(36), titulo: '', materia: '', detalle: '', entrega: '', estado: 'pendiente', creada: Date.now()};
  modal(`<h2>${id ? '✏️ Editar' : '➕ Nueva'} tarea</h2>
    <input id="etT" maxlength="90" placeholder="¿Qué hay que hacer? Ej.: Ensayo sobre el agua" value="${esc(t.titulo)}">
    <div style="margin-top:6px">${tSelMateria('etM', t.materia)}</div>
    <textarea id="etD" rows="3" maxlength="600" placeholder="Detalles (lo que pidió el docente)" style="margin-top:6px">${esc(t.detalle || '')}</textarea>
    <label class="muted">Fecha de entrega</label><input id="etE" type="date" value="${esc(t.entrega || '')}">
    <div class="row" style="margin-top:12px"><button id="etOk">Guardar</button><button class="sec" data-cerrar>Cancelar</button></div>`, m => {
    m.querySelector('#etOk').onclick = () => {
      t.titulo = m.querySelector('#etT').value.trim().slice(0, 90); if (!t.titulo) return toast('Escribe la tarea');
      t.materia = m.querySelector('#etM').value; t.detalle = m.querySelector('#etD').value.trim().slice(0, 600); t.entrega = m.querySelector('#etE').value;
      tGuardarTarea(t); cerrarModal(); toast('Tarea guardada'); tRacha(); tLista();
    };
  });
}
function tEstado(id) {
  const t = tTareas().find(x => x.id === id); if (!t) return;
  t.estado = t.estado === 'lista' ? 'pendiente' : t.estado === 'haciendo' ? 'lista' : 'haciendo';
  if (t.estado === 'lista') { t.terminada = Date.now(); stars(2); toast('¡Muy bien! Una tarea menos 🎉'); }
  tGuardarTarea(t); tLista();
}
function tBorrarTarea(id) {
  const t = tTareas().find(x => x.id === id); if (!t) return;
  modal(`<h2>🗑️ ¿Borrar esta tarea?</h2><p>«${esc(t.titulo)}»</p><div class="row"><button id="btSi" style="background:#E5484D">Sí, borrar</button><button class="sec" data-cerrar>No</button></div>`, m => {
    m.querySelector('#btSi').onclick = () => { t.borrada = true; tGuardarTarea(t); cerrarModal(); tLista(); };
  });
}
async function tSync(b) {
  const t = b.textContent; b.disabled = true; b.textContent = '🔄 Sincronizando…';
  try {
    const r = await TGOOGLE.llamar('tareas_sync', {tareas: tGet('tareas', [])});
    if (Array.isArray(r.tareas)) tSet('tareas', r.tareas);
    toast('Tareas sincronizadas con Google'); tLista();
  } catch (e) { toast(e.message); } finally { b.disabled = false; b.textContent = t; }
}
async function tResumenPapa(b) {
  const t = b.textContent; b.disabled = true; b.textContent = '📧 Enviando…';
  try {
    await TGOOGLE.llamar('tareas_sync', {tareas: tGet('tareas', [])});
    const r = await TGOOGLE.llamar('resumen_papa', {nombre: tNombre()});
    toast('Resumen enviado' + (r.a ? ' a ' + r.a : ''));
  } catch (e) { toast(e.message); } finally { b.disabled = false; b.textContent = t; }
}

// ---------- Materias ----------
function tMaterias() {
  tLimpiar();
  const e = tEst();
  const orden = TAR_MATERIAS.slice().sort((a, b) => {
    const pref = m => m.nivel === 'ambos' ? 0 : (e.nivel === 'uni' ? (m.nivel === 'uni' ? 0 : 1) : (m.nivel === 'uni' ? 1 : 0));
    return pref(a) - pref(b);
  });
  view.innerHTML = tCab('📘 Materias') + `<div class="grid">${orden.map(m => `<button class="tile" onclick="tMateriaVer('${m.id}')"><span class="em" style="background:${m.c}">${m.e}</span>${esc(m.n)}<small>${m.fichas.length} fichas${m.nivel === 'uni' ? ' · universidad' : ''}</small></button>`).join('')}</div>`;
}
function tMateriaVer(id) {
  tLimpiar(); TAR_ACTIVO = true;
  const m = tMateria(id); if (!m) return tMaterias();
  view.innerHTML = tCab(`${m.e} ${esc(m.n)}`, 'tMaterias()') + `<div class="card">
      <div class="row" style="gap:6px;flex-wrap:wrap"><button class="sm" onclick="tAyuda('${m.id}')">🔮 Pregúntale a Aura</button><button class="sec sm" id="mvQ">❓ Quiz</button><button class="sec sm" onclick="$('#ayR').innerHTML='';tFlash('${m.id}')">🃏 Repaso</button><button class="sec sm" onclick="tSopaMateria('${m.id}')">🔤 Sopa de letras</button></div></div>
    <div id="ayR"></div>
    <div class="card"><h3 style="margin-top:0">📌 Fichas clave</h3>${m.fichas.map(f => `<details style="margin:6px 0"><summary><b>${esc(f[0])}</b></summary><p style="margin:6px 0 0">${esc(f[1])}</p></details>`).join('')}</div>
    <div class="card"><h3 style="margin-top:0">🔎 Investiga</h3><input id="mvB" placeholder="¿Qué quieres buscar? Ej.: fotosíntesis"><div id="mvL">${tLinks(m.libs, m.n)}</div></div>`;
  $('#mvB').oninput = e => { $('#mvL').innerHTML = tLinks(m.libs, e.target.value || m.n); };
  $('#mvQ').onclick = e => tQuiz(e.target, m.n, m.id);
}

// ---------- Investigar en bibliotecas ----------
function tBuscar() {
  tLimpiar();
  view.innerHTML = tCab('🔎 Investigar') + `<div class="card"><p class="muted" style="margin-top:0">Escribe el tema y abre la biblioteca que quieras. Compara al menos dos fuentes y anota de dónde sacas cada idea.</p>
    <input id="bsQ" placeholder="Ej.: independencia de Colombia"><div style="margin-top:6px">${tSelMateria('bsM', '')}</div>
    <div id="bsF"></div><div id="bsL" style="margin-top:8px"></div></div>
    <div class="card"><b>📝 Cómo citar lo que encuentres (APA 7)</b><p class="muted" style="margin:6px 0 0">Página web: Autor u organización. (año, día mes). <i>Título de la página</i>. Sitio. URL<br>Libro: Apellido, I. (año). <i>Título</i>. Editorial.<br>En el texto: (Apellido, año).</p></div>`;
  const pinta = () => {
    const q = $('#bsQ').value.trim(), m = tMateria($('#bsM').value);
    const ids = m ? [...new Set([...m.libs, 'wiki', 'scholar'])] : TAR_BIBLIOTECAS.filter(b => !['biblia', 'catecismo', 'evangelio'].includes(b.id)).map(b => b.id);
    $('#bsL').innerHTML = tLinks(ids, q || (m ? m.n : ''));
    const fs = q ? tBuscarFichas(q, m ? m.id : '') : [];
    $('#bsF').innerHTML = fs.length ? `<h3 style="margin:10px 0 4px">En mis fichas</h3>${fs.map(x => tFichaHtml(x.m, x.f)).join('')}` : '';
  };
  $('#bsQ').oninput = pinta; $('#bsM').onchange = pinta; pinta();
}

// ---------- Taller de escritura y creación ----------
function tTaller() {
  tLimpiar();
  view.innerHTML = tCab('✍️ Taller de escritura') + `<div class="grid">${TAR_TALLER.map(h => `<button class="tile" onclick="tHerr('${h.id}')"><span class="em" style="background:${h.c}">${h.e}</span>${esc(h.n)}<small>${esc(h.d)}</small></button>`).join('')}</div>`;
}
const tSel = (id, ops) => `<select id="${id}">${ops.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
function tHerr(id) {
  tLimpiar(); TAR_ACTIVO = true;
  const h = TAR_TALLER.find(x => x.id === id);
  const cab = tCab(`${h.e} ${esc(h.n)}`, 'tTaller()');
  const F = {
    resumen: `<textarea id="hxT" rows="7" placeholder="Pega aquí el texto que quieres resumir"></textarea>
      <div class="row" style="gap:6px;margin-top:6px"><label class="sec sm" style="cursor:pointer;padding:8px 12px;border-radius:12px">📷 Foto del texto<input id="hxF" type="file" accept="image/*" capture="environment" hidden></label><small class="muted" id="hxFn"></small></div>
      <label class="muted">¿Qué necesitas?</label>${tSel('hxTipo', ['Resumen corto', 'Resumen detallado', 'Ideas clave', 'Mapa conceptual', 'Cuadro sinóptico', 'Línea de tiempo', 'Preguntas de repaso con respuestas', 'Glosario de palabras difíciles'])}
      <div class="row" style="gap:6px;margin-top:10px"><button id="hxGo">🔮 Hacerlo con Aura</button><button class="sec" id="hxLocal">⚡ Resumen rápido sin internet</button></div>`,
    ensayo: `<input id="hxTema" placeholder="Tema. Ej.: Las redes sociales y los jóvenes">
      <input id="hxPos" placeholder="Tu opinión o postura (opcional)" style="margin-top:6px">
      <label class="muted">Tipo</label>${tSel('hxTipo', ['Argumentativo', 'Expositivo', 'Reflexivo', 'Crítico', 'Comparativo'])}
      <label class="muted">Extensión</label>${tSel('hxLargo', ['400 palabras', '700 palabras', '1000 palabras', '1500 palabras'])}
      <label class="muted">Normas</label>${tSel('hxNorma', ['APA 7', 'ICONTEC', 'Sin normas'])}
      <label class="muted">¿Cómo te ayudo?</label>${tSel('hxModo', ['Guíame para escribirlo yo', 'Hazme el esquema', 'Escribe un borrador completo para estudiarlo'])}
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Empezar</button>`,
    redaccion: `<label class="muted">¿Qué quieres hacer?</label>${tSel('hxTipo', ['Corregir mi texto (ortografía, puntuación y estilo)', 'Carta formal', 'Informe', 'Crónica', 'Noticia', 'Reseña de un libro o película', 'Biografía', 'Texto expositivo', 'Correo formal', 'Acta de reunión'])}
      <textarea id="hxT" rows="7" placeholder="Pega tu texto o escribe los datos: tema, a quién va dirigido, lo que debe decir…" style="margin-top:6px"></textarea>
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Hacerlo con Aura</button>`,
    cuento: `<label class="muted">Tipo</label>${tSel('hxTipo', ['Cuento', 'Fábula (con moraleja)', 'Mito o leyenda', 'Microrrelato', 'Ciencia ficción', 'Poema', 'Cuento en inglés'])}
      <input id="hxPer" placeholder="Personajes. Ej.: una estudiante y un búho" style="margin-top:6px">
      <input id="hxLug" placeholder="Lugar. Ej.: la Sierra Nevada" style="margin-top:6px">
      <input id="hxVal" placeholder="Mensaje o valor. Ej.: la perseverancia" style="margin-top:6px">
      <label class="muted">¿Cómo te ayudo?</label>${tSel('hxModo', ['Escríbelo tú, Aura', 'Ayúdame a escribirlo yo (ideas y estructura)'])}
      <div class="row" style="gap:6px;margin-top:10px"><button id="hxGo">🔮 Crear</button><button class="sec" id="hxAzar">🎲 Idea al azar</button></div>`,
    oratoria: `<input id="hxTema" placeholder="Tema del discurso o exposición">
      <label class="muted">Propósito</label>${tSel('hxTipo', ['Informar (exposición de clase)', 'Convencer (debate)', 'Inspirar o motivar', 'Agradecer (grado, evento)', 'Presentar un proyecto'])}
      <label class="muted">Duración</label>${tSel('hxLargo', ['2 minutos', '3 minutos', '5 minutos', '10 minutos'])}
      <input id="hxPub" placeholder="¿Para quién? Ej.: mi salón, padres de familia" style="margin-top:6px">
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Escribir el discurso</button>
      <div class="owlm" style="margin-top:10px;background:#FFF4E0"><b>🎤 Consejos de oratoria</b><ul style="margin:6px 0 0"><li>Empieza con algo que atrape: una pregunta, un dato o una historia corta.</li><li>Tres ideas principales bastan. Termina con una frase que se recuerde.</li><li>Mira al público, respira y haz pausas. Habla a unas 120–150 palabras por minuto.</li><li>Practica en voz alta al menos 3 veces con el cronómetro.</li></ul></div>`,
    presentacion: `<input id="hxTema" placeholder="Tema de la presentación">
      <label class="muted">Diapositivas</label>${tSel('hxLargo', ['6', '8', '10', '12', '15'])}
      <input id="hxPub" placeholder="Para quién (opcional)" style="margin-top:6px">
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Armar diapositivas</button>`,
    video: `<input id="hxTema" placeholder="Tema del video">
      <label class="muted">Tipo</label>${tSel('hxTipo', ['Tutorial o explicación', 'Documental corto', 'Noticiero escolar', 'Entrevista', 'Cortometraje', 'Experimento de ciencias'])}
      <label class="muted">Duración</label>${tSel('hxLargo', ['1 minuto', '3 minutos', '5 minutos'])}
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Escribir el guion</button>
      <p class="muted">Para grabar: usa la cámara del celular en horizontal, buena luz natural, habla cerca del micrófono y edita con apps gratuitas como CapCut o el editor de tu galería.</p>`,
    contenido: `<div class="owlm" style="background:#FFF4E0;margin-bottom:10px"><b>🛡️ Reglas de oro antes de publicar</b><ul style="margin:6px 0 0">${TAR_SEGURIDAD_REDES.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
      <input id="hxTema" placeholder="¿De qué quieres enseñar? Ej.: trucos para estudiar química">
      <label class="muted">Formato</label>${tSel('hxTipo', ['Reel o TikTok educativo (30–60 s)', 'Video de YouTube', 'Carrusel de imágenes', 'Podcast escolar', 'Cartelera o periódico mural', 'Campaña del colegio'])}
      <label class="muted">Estilo</label>${tSel('hxModo', ['Divertido', 'Inspirador', 'Explicativo', 'Retos de preguntas'])}
      <button id="hxGo" style="width:100%;margin-top:10px">🔮 Crear ideas y guion</button>`,
    sopa: `<input id="hxTema" placeholder="Tema. Ej.: la célula">
      <textarea id="hxT" rows="3" placeholder="Palabras separadas por coma (opcional; si las dejas vacías, Aura las propone)" style="margin-top:6px"></textarea>
      <div class="row" style="gap:6px;margin-top:10px"><button id="hxGo">🔤 Crear sopa</button><button class="sec" id="hxImp">🖨️ Para imprimir</button></div>
      <div style="margin-top:6px">${tSelMateria('hxMat', '')}</div><small class="muted">O elige una materia y usa sus palabras.</small>`
  };
  view.innerHTML = cab + `<div class="card">${F[id]}</div><div id="hxR"></div>`;
  const v = s => ($(s) ? $(s).value.trim() : '');
  let foto = null;
  if ($('#hxF')) $('#hxF').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { foto = await fotoA64(f); $('#hxFn').textContent = '✔ Foto lista'; } catch (x) { toast(x.message); } };
  const go = $('#hxGo');
  if (id === 'resumen') {
    go.onclick = () => { if (!v('#hxT') && !foto) return toast('Pega el texto o toma una foto'); tPedir(go, $('#hxR'), `Haz esto: ${v('#hxTipo')}. ${v('#hxTipo') === 'Mapa conceptual' ? 'Muéstralo como lista jerárquica (concepto central y ramas con conectores).' : ''}${v('#hxTipo') === 'Cuadro sinóptico' ? 'Usa una tabla HTML (<table>) si ayuda.' : ''} Al final, una frase de lo más importante.\n\nTexto:\n${v('#hxT') || '(en la foto)'}`, v('#hxTipo'), '', {foto}); };
    $('#hxLocal').onclick = () => { if (!v('#hxT')) return toast('Pega el texto primero'); tResultado($('#hxR'), tResumenLocal(v('#hxT')), 'Resumen', ''); };
  } else if (id === 'ensayo') {
    go.onclick = () => {
      if (!v('#hxTema')) return toast('Escribe el tema');
      const modo = v('#hxModo');
      const p = modo.startsWith('Guíame')
        ? `Quiero escribir un ensayo ${v('#hxTipo').toLowerCase()} sobre «${v('#hxTema')}»${v('#hxPos') ? ', mi postura es: ' + v('#hxPos') : ''}. Guíame: ayúdame a formular la tesis, dame 3 posibles argumentos con qué tipo de evidencia buscar, preguntas para escribir la introducción y la conclusión, conectores útiles y una lista de verificación final. No escribas el ensayo por mí.`
        : modo.startsWith('Hazme')
          ? `Haz el esquema detallado de un ensayo ${v('#hxTipo').toLowerCase()} de ${v('#hxLargo')} sobre «${v('#hxTema')}»${v('#hxPos') ? ' (postura: ' + v('#hxPos') + ')' : ''}: tesis, introducción, argumentos con evidencia sugerida, contraargumento, conclusión y fuentes confiables donde investigar. Formato ${v('#hxNorma')}.`
          : `Escribe un borrador de ensayo ${v('#hxTipo').toLowerCase()} de unas ${v('#hxLargo')} sobre «${v('#hxTema')}»${v('#hxPos') ? ' con esta postura: ' + v('#hxPos') : ''}. Título, introducción con tesis, desarrollo con argumentos y ejemplos, contraargumento, conclusión. ${v('#hxNorma') !== 'Sin normas' ? 'Incluye citas en el texto y una lista de referencias en formato ' + v('#hxNorma') + ' SOLO con fuentes reales y conocidas; si no estás seguro de una fuente, escribe [buscar fuente] en lugar de inventarla.' : ''} Al final agrega una nota corta: «Revisa, cambia con tus palabras y verifica las fuentes».`;
      tPedir(go, $('#hxR'), p, 'Ensayo: ' + v('#hxTema'), '', {max: 6000}).then(() => { if (TAR_DOC) TAR_DOC.estilo = v('#hxNorma') === 'APA 7' ? 'apa' : v('#hxNorma') === 'ICONTEC' ? 'icontec' : 'normal'; });
    };
  } else if (id === 'redaccion') {
    go.onclick = () => {
      if (!v('#hxT')) return toast('Escribe tu texto o los datos');
      const corr = v('#hxTipo').startsWith('Corregir');
      tPedir(go, $('#hxR'), corr
        ? `Corrige este texto. Primero muestra el texto corregido completo. Después, una lista de los errores encontrados (ortografía, tildes, puntuación, concordancia, repeticiones) explicando cada regla en una línea. Respeta el estilo de quien lo escribió.\n\nTexto:\n${v('#hxT')}`
        : `Redacta un(a) ${v('#hxTipo').toLowerCase()} con estos datos: ${v('#hxT')}. Usa la estructura correcta de ese tipo de texto y al final explica en 3 viñetas las partes que tiene.`, corr ? 'Texto corregido' : v('#hxTipo'), '');
    };
  } else if (id === 'cuento') {
    $('#hxAzar').onclick = () => { const a = l => l[Math.floor(Math.random() * l.length)]; $('#hxPer').value = a(TAR_CUENTO.personajes); $('#hxLug').value = a(TAR_CUENTO.lugares); $('#hxVal').value = a(TAR_CUENTO.valores); toast('Problema: ' + a(TAR_CUENTO.problemas)); };
    go.onclick = () => {
      const datos = `Tipo: ${v('#hxTipo')}. Personajes: ${v('#hxPer') || 'libre'}. Lugar: ${v('#hxLug') || 'libre'}. Mensaje: ${v('#hxVal') || 'libre'}.`;
      tPedir(go, $('#hxR'), v('#hxModo').startsWith('Escríbelo')
        ? `Escribe un texto original. ${datos} Con título, inicio, nudo y desenlace (si es poema: versos con imágenes y ritmo). Apto para una estudiante.`
        : `Ayúdame a escribir yo mismo un texto. ${datos} Dame: 3 ideas de trama, la estructura (inicio, nudo, desenlace), cómo describir a los personajes, 5 frases para empezar y consejos de estilo. No lo escribas completo.`, v('#hxTipo') + (v('#hxPer') ? ': ' + v('#hxPer') : ''), '');
    };
  } else if (id === 'oratoria') {
    go.onclick = () => {
      if (!v('#hxTema')) return toast('Escribe el tema');
      tPedir(go, $('#hxR'), `Escribe un discurso para decirlo en voz alta en ${v('#hxLargo')} (unas ${parseInt(v('#hxLargo')) * 130} palabras). Tema: ${v('#hxTema')}. Propósito: ${v('#hxTipo')}. Público: ${v('#hxPub') || 'compañeros de clase'}. Con saludo, inicio que atrape, 3 ideas, cierre memorable. Marca las pausas con (pausa) y en negrita las palabras para enfatizar. Al final da 3 consejos para presentarlo.`, 'Discurso: ' + v('#hxTema'), '')
        .then(html => { if (html) $('#hxR').insertAdjacentHTML('beforeend', `<div class="card"><button style="width:100%" onclick="tPractica()">🎤 Practicar con cronómetro</button></div>`); });
    };
  } else if (id === 'presentacion') {
    go.onclick = () => {
      if (!v('#hxTema')) return toast('Escribe el tema');
      TAR_ACTIVO = true;
      conIA(() => pensando(go, async () => {
        const j = await IA.json(`Crea una presentación de ${v('#hxLargo')} diapositivas sobre «${v('#hxTema')}» para ${v('#hxPub') || 'una clase'}. Responde SOLO JSON: {"titulo":"...","diapositivas":[{"titulo":"...","puntos":["frase corta", "..."],"notas":"lo que se dice al presentarla (2-4 frases)"}]}. Máximo 5 puntos por diapositiva y 15 palabras por punto. La última diapositiva: conclusiones; y una de referencias reales para consultar (sin inventar).`, {max: 5000});
        const ds = (j && j.diapositivas || []).filter(d => d && d.titulo).map(d => ({titulo: String(d.titulo), puntos: (d.puntos || []).map(String).slice(0, 6), notas: String(d.notas || '')}));
        if (!ds.length) throw new Error('Aura no pudo armar las diapositivas');
        const html = ds.map((d, i) => `<p><b>${i + 1}. ${esc(d.titulo)}</b></p><ul>${d.puntos.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>${d.notas ? '<p><i>🗣️ ' + esc(d.notas) + '</i></p>' : ''}`).join('');
        tResultado($('#hxR'), html, j.titulo || v('#hxTema'), '', {diapos: ds});
        $('#hxR').insertAdjacentHTML('afterbegin', '<div class="owlm" style="background:#DDF5E8;margin-bottom:8px">✅ Toca <b>📤 Exportar → PowerPoint</b> para descargar las diapositivas (con las notas del presentador).</div>');
        tRacha(); stars(1);
      }));
    };
  } else if (id === 'video') {
    go.onclick = () => {
      if (!v('#hxTema')) return toast('Escribe el tema');
      tPedir(go, $('#hxR'), `Escribe el guion de un video tipo «${v('#hxTipo')}» de ${v('#hxLargo')} sobre «${v('#hxTema')}». Incluye: idea central, materiales, y una TABLA HTML (<table>) con columnas Escena | Tiempo | Imagen o toma | Texto o narración | Sonido. Después, consejos de grabación y edición. Nada de datos personales en el video.`, 'Guion: ' + v('#hxTema'), '');
    };
  } else if (id === 'contenido') {
    go.onclick = () => {
      if (!v('#hxTema')) return toast('Escribe el tema');
      tPedir(go, $('#hxR'), `Soy una estudiante creadora de contenido EDUCATIVO. Tema: ${v('#hxTema')}. Formato: ${v('#hxTipo')}. Estilo: ${v('#hxModo').toLowerCase()}. Dame: 5 ideas de publicación con gancho inicial, el guion completo de la mejor (tiempos en segundos), un título atractivo, texto para la descripción, 5 hashtags educativos, y una lista de verificación de seguridad (sin datos personales, sin ubicación, con permiso de los papás, música libre de derechos). Nada de retos peligrosos.`, 'Contenido: ' + v('#hxTema'), '');
    };
  } else if (id === 'sopa') {
    const palabras = async (b) => {
      const mat = tMateria(v('#hxMat'));
      let ws = v('#hxT').split(/[,;\n]+/).map(tPalabraSopa).filter(Boolean);
      if (!ws.length && mat) ws = mat.sopa.slice();
      if (!ws.length) {
        if (!v('#hxTema')) { toast('Escribe un tema, palabras o elige una materia'); return null; }
        if (!IA.lista() || !IA.enLinea()) { toast('Sin Aura Inteligente: escribe las palabras separadas por coma'); return null; }
        const j = await pensando(b, () => IA.json(`Dame 10 palabras clave (una sola palabra cada una, máximo 10 letras, sin espacios) sobre «${v('#hxTema')}» para una sopa de letras. Responde SOLO JSON: {"palabras":["..."]}`, {max: 600}));
        ws = (j && j.palabras || []).map(tPalabraSopa).filter(Boolean);
      }
      ws = [...new Set(ws)].filter(w => w.length >= 3 && w.length <= 12).slice(0, 12);
      if (ws.length < 3) { toast('Necesito al menos 3 palabras de 3 a 12 letras'); return null; }
      return {tema: v('#hxTema') || (mat ? mat.n : 'Mi sopa'), ws};
    };
    go.onclick = async () => { const r = await palabras(go); if (!r) return; const cortas = r.ws.filter(w => w.length <= 10); if (cortas.length < 3) return toast('Para jugar aquí usa palabras de hasta 10 letras (o imprímela)'); SOPAS[r.tema] = cortas; R.sopa(r.tema); };
    $('#hxImp').onclick = async e => { const r = await palabras(e.target); if (!r) return; tSopaImprimir(r.tema, r.ws); };
  }
}
function tPalabraSopa(w) { return norm(String(w || '').trim().replace(/ñ/gi, '§')).toUpperCase().replace(/§/g, 'Ñ').replace(/[^A-ZÑ]/g, ''); }
function tSopaMateria(id) { const m = tMateria(id); SOPAS[m.n] = m.sopa.filter(w => w.length <= 10); R.sopa(m.n); }
// Sopa de letras grande para imprimir o exportar (con solucionario)
function tSopaArmar(ws) {
  const N = Math.max(12, Math.min(16, Math.max(...ws.map(w => w.length)) + 3)), ABC = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const D = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [1, -1]];
  let g, puestas;
  for (let intento = 0; intento < 40; intento++) {
    g = Array.from({length: N}, () => Array(N).fill('')); puestas = [];
    for (const w of ws.slice().sort((a, b) => b.length - a.length)) {
      for (let k = 0; k < 200; k++) {
        const [dr, dc] = D[Math.floor(Math.random() * D.length)], r0 = Math.floor(Math.random() * N), c0 = Math.floor(Math.random() * N);
        const cs = [...w].map((ch, i) => [r0 + dr * i, c0 + dc * i]);
        if (cs.every(([r, c], i) => r >= 0 && c >= 0 && r < N && c < N && (g[r][c] === '' || g[r][c] === w[i]))) { cs.forEach(([r, c], i) => g[r][c] = w[i]); puestas.push({w, cs}); break; }
      }
    }
    if (puestas.length === ws.length) break;
  }
  const sol = g.map(f => f.slice());
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!g[r][c]) g[r][c] = ABC[Math.floor(Math.random() * ABC.length)];
  return {N, g, sol, puestas};
}
function tSopaImprimir(tema, ws) {
  const s = tSopaArmar(ws);
  const tabla = (m, solo) => `<table style="border-collapse:collapse;margin:10px auto">${m.map(f => `<tr>${f.map(ch => `<td style="border:1px solid #bbb;width:28px;height:28px;text-align:center;font:bold 16px Arial;${solo && !ch ? 'color:#fff' : ''}">${ch || '·'}</td>`).join('')}</tr>`).join('')}</table>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(tema)}</title></head><body style="font-family:Arial">
    <h1 style="text-align:center">🔤 ${esc(tema)}</h1>${tabla(s.g)}<p style="text-align:center;font-size:18px">${s.puestas.map(p => p.w).join(' · ')}</p>
    <div style="page-break-before:always"><h2 style="text-align:center">Solucionario</h2>${tabla(s.sol, true)}</div></body></html>`;
  if (window.Android && Android.printHtml) { Android.printHtml(html, 'Sopa de letras ' + tema); toast('Elige «Guardar como PDF» o tu impresora'); }
  else { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.appendChild(f); f.srcdoc = html; f.onload = () => { f.contentWindow.print(); setTimeout(() => f.remove(), 60000); }; }
  if (s.puestas.length < ws.length) toast('Algunas palabras no cupieron');
}
// Resumen sin internet: escoge las oraciones con las palabras más importantes
function tResumenLocal(texto) {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  const oraciones = limpio.match(/[^.!?¡¿]+[.!?]+|[^.!?]+$/g) || [limpio];
  const frec = {};
  tTok(limpio).forEach(w => { if (w.length > 3) frec[w] = (frec[w] || 0) + 1; });
  const punt = oraciones.map((o, i) => { const ws = tTok(o); return {o: o.trim(), i, s: ws.reduce((a, w) => a + (frec[w] || 0), 0) / Math.sqrt(ws.length + 1)}; });
  const n = Math.max(2, Math.min(8, Math.round(oraciones.length / 4)));
  const elegidas = punt.slice().sort((a, b) => b.s - a.s).slice(0, n).sort((a, b) => a.i - b.i);
  const claves = Object.entries(frec).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
  return `<p><b>Resumen rápido</b></p><p>${elegidas.map(x => esc(x.o)).join(' ')}</p><p><b>Palabras clave</b></p><p>${claves.map(esc).join(', ')}</p><p><i>Hecho sin internet: revísalo y complétalo con tus palabras.</i></p>`;
}
// Práctica de oratoria: teleprónter con cronómetro y ritmo
function tPractica() {
  const txt = $('#tarTxt') ? $('#tarTxt').innerText : '';
  const palabras = (txt.match(/\S+/g) || []).length;
  let t0 = 0, reloj = null;
  modal(`<h2>🎤 Practica tu discurso</h2><p class="muted">${palabras} palabras · tiempo ideal ≈ ${Math.round(palabras / 130 * 60)} s</p>
    <div id="prT" style="max-height:45vh;overflow:auto;font-size:20px;line-height:1.5;background:#fff;border-radius:12px;padding:10px;border:2px solid #E9E1FF">${esc(txt).replace(/\n/g, '<br>')}</div>
    <div style="text-align:center;font:bold 34px monospace;margin:10px" id="prR">0:00</div>
    <div class="row"><button id="prG">▶️ Empezar</button><button class="sec" data-cerrar>Cerrar</button></div><div id="prM" class="muted"></div>`, m => {
    const b = m.querySelector('#prG'), caja = m.querySelector('#prT');
    b.onclick = () => {
      if (!reloj) {
        t0 = Date.now(); b.textContent = '⏹️ Terminé';
        reloj = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); m.querySelector('#prR').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); caja.scrollTop += 0.6; }, 100);
      } else {
        clearInterval(reloj); reloj = null; b.textContent = '🔁 Otra vez';
        const s = (Date.now() - t0) / 1000, ppm = Math.round(palabras / (s / 60));
        m.querySelector('#prM').innerHTML = `<b>${ppm} palabras por minuto.</b> ${ppm > 165 ? 'Vas muy rápido: respira y haz pausas.' : ppm < 100 ? 'Vas lento: practica para soltarte un poco más.' : '¡Buen ritmo! 👏'}`;
        stars(1); tRacha();
      }
    };
  });
}

// ---------- Fe católica ----------
function tFe() {
  tLimpiar(); TAR_ACTIVO = true;
  view.innerHTML = tCab('✝️ Fe católica') + `<div class="card"><p class="muted" style="margin-top:0">Pasajes de la Biblia por tema con su idea principal explicada. Lee siempre el texto completo en tu Biblia o en el sitio oficial del Vaticano.</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">
      <a class="link" href="https://www.vatican.va/archive/ESL0506/_INDEX.HTM" target="_blank" rel="noopener"><button class="sec sm">📖 Biblia (Vaticano)</button></a>
      <a class="link" href="https://www.vaticannews.va/es/evangelio-de-hoy.html" target="_blank" rel="noopener"><button class="sec sm">🕊️ Evangelio del día</button></a>
      <a class="link" href="https://www.vatican.va/archive/catechism_sp/index_sp.html" target="_blank" rel="noopener"><button class="sec sm">⛪ Catecismo</button></a>
      <button class="sec sm" onclick="tOraciones()">🙏 Oraciones</button></div>
    <div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:10px"><input id="feQ" placeholder="Busca un tema o una necesidad. Ej.: exámenes, miedo"><button id="feB">🔎</button></div></div>
    <div id="feR"></div>
    <div class="grid">${TAR_BIBLIA.map((t, i) => `<button class="tile" onclick="tFeTema(${i})"><span class="em" style="background:#EEE9FF">${t.e}</span>${esc(t.tema)}<small>${t.citas.length} pasajes</small></button>`).join('')}</div>`;
  const buscar = () => {
    const q = $('#feQ').value.trim(); if (!q) return;
    const ws = tTok(q);
    const loc = TAR_BIBLIA.flatMap((t, i) => t.citas.map(c => ({t, i, c, s: ws.reduce((a, w) => a + (tTok(t.tema + ' ' + c[1]).includes(w) ? 1 : 0), 0)}))).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 6);
    $('#feR').innerHTML = `<div class="card"><h3 style="margin-top:0">Pasajes para «${esc(q)}»</h3>${loc.length ? loc.map(x => tCitaHtml(x.c, x.t.tema)).join('') : '<p class="muted">No encontré en mi lista.</p>'}
      <button class="sec" id="feIA" style="width:100%;margin-top:6px">🔮 Pídele a Aura más pasajes sobre esto</button><div id="feIR"></div></div>`;
    $('#feIA').onclick = e => tPedir(e.target, $('#feIR'), `Sugiere 5 pasajes de la Biblia católica sobre «${q}». Para cada uno: la cita exacta (libro capítulo, versículos), la idea principal explicada con tus palabras en 1-2 frases y cómo aplicarla en la vida de una estudiante. No copies el texto bíblico; si no estás seguro de una cita, no la pongas. Termina recordando leer cada pasaje en una Biblia católica.`, 'Pasajes sobre ' + q, 'Educación religiosa');
  };
  $('#feB').onclick = buscar; $('#feQ').onkeydown = e => { if (e.key === 'Enter') buscar(); };
}
function tCitaHtml(c, tema) {
  const busca = 'https://www.google.com/search?q=' + encodeURIComponent(c[0] + ' Biblia católica');
  return `<div class="owlm" style="background:#fff;border:2px solid #E9E1FF;margin-bottom:8px"><b>📖 ${esc(c[0])}</b><p style="margin:6px 0">${esc(c[1])}</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><a class="link" href="${busca}" target="_blank" rel="noopener"><button class="sec sm">🔎 Leer el pasaje</button></a>
    <button class="sec sm" onclick="tFeExplica(this, ${esc(JSON.stringify(c[0]))}, ${esc(JSON.stringify(tema || ''))})">🔮 Explícamelo</button>
    <button class="sec sm" onclick="tFeReflexion(this, ${esc(JSON.stringify(c[0]))}, ${esc(JSON.stringify(tema || ''))})">📝 Reflexión para la tarea</button></div><div class="feX"></div></div>`;
}
function tFeTema(i) {
  tLimpiar(); TAR_ACTIVO = true;
  const t = TAR_BIBLIA[i];
  view.innerHTML = tCab(`${t.e} ${esc(t.tema)}`, 'tFe()') + `<div class="card">${t.citas.map(c => tCitaHtml(c, t.tema)).join('')}</div>
    <div class="card"><b>📝 Lectio divina con este tema</b><ol style="margin:6px 0 0"><li>Leer despacio el pasaje.</li><li>Meditar: ¿qué me dice a mí hoy?</li><li>Orar: hablar con Dios de eso.</li><li>Contemplar en silencio un minuto.</li><li>Actuar: un compromiso pequeño para esta semana.</li></ol></div>`;
}
function tFeExplica(b, cita, tema) {
  const caja = b.closest('.owlm').querySelector('.feX'); caja.innerHTML = '<div></div>';
  tPedir(b, caja.firstChild, `Explica el pasaje bíblico ${cita} (tema: ${tema}) para una estudiante católica: contexto (quién habla, cuándo y a quién), mensaje principal con tus palabras, qué enseña la Iglesia sobre él y una aplicación concreta para su vida. No copies el texto bíblico completo; puedes citar una frase muy corta. Termina con una pregunta para reflexionar.`, cita, 'Educación religiosa', {max: 2000});
}
function tFeReflexion(b, cita, tema) {
  const caja = b.closest('.owlm').querySelector('.feX'); caja.innerHTML = '<div></div>';
  tPedir(b, caja.firstChild, `Ayúdame con una tarea de religión sobre ${cita} (tema: ${tema}). Haz una reflexión escrita de unas 300 palabras con: título, cita bíblica (solo la referencia), contexto, mensaje, relación con la vida de un joven hoy, compromiso personal y una oración final breve escrita por ti. No copies el texto bíblico.`, 'Reflexión: ' + cita, 'Educación religiosa', {max: 2500});
}
function tOraciones() {
  modal(`<h2>🙏 Oraciones</h2>${TAR_ORACIONES.map(o => `<details style="margin:8px 0"><summary><b>${esc(o[0])}</b></summary><p>${esc(o[1])}</p><button class="sec sm" onclick="speak(${esc(JSON.stringify(o[1]))})">🔊 Escuchar</button></details>`).join('')}<div class="row"><button class="sec" data-cerrar>Cerrar</button></div>`);
}

// ---------- Documento nuevo (mini procesador de texto) ----------
function tDocNuevo() {
  tLimpiar(); TAR_ACTIVO = true;
  view.innerHTML = tCab('📝 Documento nuevo') + `<div class="card">
    <input id="dnT" maxlength="90" placeholder="Título del trabajo" value="Mi trabajo">
    <div style="margin-top:6px">${tSelMateria('dnM', '')}</div>
    <div class="row" style="gap:4px;flex-wrap:wrap;margin:8px 0" id="dnBar">
      <button class="sec sm" data-c="bold" title="Negrita"><b>B</b></button><button class="sec sm" data-c="italic" title="Cursiva"><i>I</i></button>
      <button class="sec sm" data-c="underline" title="Subrayado"><u>U</u></button><button class="sec sm" data-c="h3" title="Subtítulo">T</button>
      <button class="sec sm" data-c="p" title="Párrafo">¶</button><button class="sec sm" data-c="insertUnorderedList" title="Viñetas">• Lista</button>
      <button class="sec sm" data-c="insertOrderedList" title="Numerada">1. Lista</button><button class="sec sm" data-c="tabla" title="Tabla">▦ Tabla</button>
      <button class="sec sm" data-c="undo" title="Deshacer">↩</button><button class="sec sm" data-c="owl" title="Pedir ayuda a Aura">🔮 Mejorar</button>
    </div><div id="dnR"></div></div>`;
  tResultado($('#dnR'), '<p>Escribe aquí tu trabajo…</p>', 'Mi trabajo', '');
  const el = $('#tarTxt'); el.contentEditable = 'true'; el.style.minHeight = '45vh'; el.style.outline = '2px dashed #C9BDFB';
  const borrador = tGet('borrador', null);
  if (borrador && borrador.html) { el.innerHTML = borrador.html; $('#dnT').value = borrador.titulo || 'Mi trabajo'; toast('Abrí tu último borrador'); }
  el.addEventListener('focus', () => { if (el.innerText.trim() === 'Escribe aquí tu trabajo…') el.innerHTML = '<p><br></p>'; }, {once: true});
  const sincroniza = () => { TAR_DOC.titulo = $('#dnT').value.trim() || 'Mi trabajo'; const m = tMateria($('#dnM').value); TAR_DOC.materia = m ? m.n : ''; tSet('borrador', {titulo: TAR_DOC.titulo, html: el.innerHTML}); };
  el.addEventListener('input', sincroniza); $('#dnT').oninput = sincroniza; $('#dnM').onchange = sincroniza;
  $('#dnBar').querySelectorAll('[data-c]').forEach(b => b.onmousedown = e => e.preventDefault());
  $('#dnBar').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const c = b.dataset.c; el.focus();
    if (c === 'h3' || c === 'p') document.execCommand('formatBlock', false, c);
    else if (c === 'tabla') document.execCommand('insertHTML', false, '<table><tr><th>Columna 1</th><th>Columna 2</th></tr><tr><td>…</td><td>…</td></tr><tr><td>…</td><td>…</td></tr></table><p><br></p>');
    else if (c === 'owl') {
      const txt = el.innerText.trim(); if (txt.length < 20) return toast('Escribe un poco más para que Aura te ayude');
      modal(`<h2>🔮 ¿Qué hago con tu texto?</h2><div class="grid"><button class="tile" data-o="corrige">✍️ Corregir ortografía</button><button class="tile" data-o="mejora">✨ Mejorar la redacción</button><button class="tile" data-o="ideas">💡 Darme ideas para seguir</button><button class="tile" data-o="apa">📝 Revisar citas y referencias</button></div><div class="row" style="margin-top:8px"><button class="sec" data-cerrar>Cerrar</button></div>`, m => {
        m.querySelectorAll('[data-o]').forEach(x => x.onclick = () => {
          cerrarModal();
          const pedidos = {corrige: 'Corrige ortografía, tildes y puntuación de este texto. Devuélvelo corregido completo con el mismo formato y, al final, una lista corta de los errores.', mejora: 'Mejora la redacción de este texto manteniendo las ideas y la voz de la estudiante. Devuélvelo completo y al final explica en 3 viñetas qué cambiaste.', ideas: 'Lee este trabajo y dame ideas concretas para continuarlo y mejorarlo (estructura, argumentos, ejemplos). No lo reescribas.', apa: 'Revisa si este trabajo cita sus fuentes y cómo mejorar las citas y referencias en normas APA 7. No inventes fuentes.'};
          const caja = document.createElement('div'); $('#dnR').appendChild(caja);
          TAR_ACTIVO = true;
          conIA(() => pensando(b, async () => {
            caja.innerHTML = '<div class="owlm">🔮 Pensando…</div>';
            const h = limpiarHtml(await IA.llamar([{text: pedidos[x.dataset.o] + '\n\nTexto:\n' + txt}], {max: 4000, onText: t => { caja.innerHTML = '<div class="owlm">' + limpiarHtml(t) + '</div>'; }}));
            caja.innerHTML = `<div class="owlm" style="background:#FFF8E6">${h}</div>${x.dataset.o === 'corrige' || x.dataset.o === 'mejora' ? '<button class="sm" id="dnUsar" style="margin-top:6px">Usar este texto en mi documento</button>' : ''}`;
            const u = caja.querySelector('#dnUsar'); if (u) u.onclick = () => { el.innerHTML = h; sincroniza(); caja.remove(); toast('Listo, ya está en tu documento'); };
          }));
        });
      });
    } else document.execCommand(c, false, null);
    sincroniza();
  });
  sincroniza();
}

// ---------- Mis documentos ----------
function tDocs() {
  tLimpiar();
  const l = tGet('docs', []);
  view.innerHTML = tCab('🗂️ Mis documentos') + (l.length ? l.map(d => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>📄 ${esc(d.titulo)}</b><small class="muted">${new Date(d.fecha).toLocaleDateString('es-CO')}</small></div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="sm" onclick="tDocAbrir('${d.id}')">Abrir</button><button class="sec sm" onclick="tDocExportar('${d.id}')">📤 Exportar</button><button class="sec sm" onclick="tDocBorrar('${d.id}')">🗑️</button></div></div>`).join('')
    : '<div class="card muted">Cuando Aura te haga un resumen, ensayo o presentación, toca «💾 Guardar en Mis documentos» y aparecerá aquí.</div>');
}
function tDocDe(id) { const d = tGet('docs', []).find(x => x.id === id); if (!d) return null; return {...TEXP.desdeHtml(d.html, d.titulo, d.materia), diapos: d.diapos || undefined}; }
function tDocAbrir(id) {
  const d = tGet('docs', []).find(x => x.id === id); if (!d) return;
  tLimpiar(); TAR_ACTIVO = true;
  view.innerHTML = tCab('📄 ' + esc(d.titulo), 'tDocs()') + '<div class="card" id="dcR"></div>';
  tResultado($('#dcR'), limpiarHtml(d.html), d.titulo, d.materia, {diapos: d.diapos || undefined});
  // Guardar los cambios hechos al editar
  cleanup = () => { TAR_ACTIVO = false; const el = $('#tarTxt'); if (!el) return; const l = tGet('docs', []), x = l.find(y => y.id === id); if (x && x.html !== el.innerHTML) { x.html = el.innerHTML; tSet('docs', l); } };
}
function tDocExportar(id) { const d = tDocDe(id); if (d) TEXP.dialogo(d); }
function tDocBorrar(id) {
  const d = tGet('docs', []).find(x => x.id === id); if (!d) return;
  modal(`<h2>🗑️ ¿Borrar el documento?</h2><p>«${esc(d.titulo)}»</p><div class="row"><button id="bdSi" style="background:#E5484D">Sí, borrar</button><button class="sec" data-cerrar>No</button></div>`, m => {
    m.querySelector('#bdSi').onclick = () => { tSet('docs', tGet('docs', []).filter(x => x.id !== id)); cerrarModal(); tDocs(); };
  });
}

// ---------- Modo estudio (pomodoro) ----------
function tEstudio() {
  tLimpiar();
  let fin = 0, tiempo = null, min = 25;
  view.innerHTML = tCab('⏱️ Modo estudio') + `<div class="card" style="text-align:center"><p class="muted">Guarda el celular boca abajo, estudia sin distracciones y descansa 5 minutos al terminar.</p>
    <div style="font:bold 64px monospace;margin:14px 0" id="esR">25:00</div>
    <div class="row" style="justify-content:center;gap:6px">${[15, 25, 45].map(x => `<button class="sec sm" data-min="${x}">${x} min</button>`).join('')}</div>
    <button id="esG" style="margin-top:12px;width:100%">▶️ Empezar</button></div>`;
  const pinta = s => { $('#esR').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  view.querySelectorAll('[data-min]').forEach(b => b.onclick = () => { if (tiempo) return; min = +b.dataset.min; pinta(min * 60); });
  $('#esG').onclick = () => {
    if (tiempo) { clearInterval(tiempo); tiempo = null; $('#esG').textContent = '▶️ Empezar'; pinta(min * 60); return; }
    fin = Date.now() + min * 60000; $('#esG').textContent = '⏹️ Detener';
    tiempo = setInterval(() => {
      const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); if (!$('#esR')) return; pinta(s);
      if (!s) { clearInterval(tiempo); tiempo = null; $('#esG').textContent = '▶️ Otra vez'; speak('¡Muy bien' + (tNombre() ? ', ' + tNombre() : '') + '! Terminaste. Descansa cinco minutos.'); stars(2); tRacha(); }
    }, 500);
  };
  cleanup = () => { if (tiempo) clearInterval(tiempo); };
}

// ---------- Conexión con Google (Apps Script de la cuenta de Jana) ----------
function tGoogle() {
  pedirPin(() => {
    const c = TGOOGLE.cfg();
    modal(`<h2>☁️ Google de ${esc(tNombre() || 'la estudiante')}</h2>
      <p class="muted">Con la cuenta de Google de la estudiante se publica el código «Tareas de Jana» en Apps Script. Pega aquí la URL de la aplicación web y el token que muestra el script.</p>
      <input id="ggU" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(c.url || '')}" autocomplete="off">
      <input id="ggT" type="password" placeholder="Token" value="${esc(c.token || '')}" autocomplete="off" style="margin-top:6px">
      <div id="ggM" class="muted" style="margin:8px 0"></div>
      <div class="row" style="gap:6px"><button id="ggOk">Guardar y probar</button><button class="sec" data-cerrar>Cerrar</button></div>
      ${c.url ? '<button class="sec sm" id="ggX" style="margin-top:10px">Desconectar</button>' : ''}`, m => {
      m.querySelector('#ggOk').onclick = async () => {
        const url = m.querySelector('#ggU').value.trim(), token = m.querySelector('#ggT').value.trim();
        if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) return toast('La URL debe ser la de la aplicación web y terminar en /exec');
        if (token.length < 16) return toast('El token es muy corto');
        tSet('google', {url, token}); m.querySelector('#ggM').textContent = 'Probando…';
        try { const r = await TGOOGLE.llamar('ping'); m.querySelector('#ggM').innerHTML = '✅ Conectado' + (r.correo ? ' con <b>' + esc(r.correo) + '</b>' : ''); }
        catch (e) { m.querySelector('#ggM').textContent = '⚠️ ' + e.message; }
      };
      const x = m.querySelector('#ggX'); if (x) x.onclick = () => { tSet('google', null); cerrarModal(); toast('Google desconectado'); };
    });
  });
}

// ---------- Aura reconoce a la estudiante en el inicio ----------
{
  const inicioAntes = R.home;
  R.home = function () {
    inicioAntes();
    const p = PERFIL.actual(); if (!p) return;
    const pend = tTareas().filter(t => t.estado !== 'lista');
    if (!pend.length && !tEst().nivel) return;
    const pronto = pend.filter(t => t.entrega && tDias(t.entrega) <= 1).length;
    view.insertAdjacentHTML('afterbegin', `<div class="card" style="background:linear-gradient(135deg,#E9E1FF,#fff);cursor:pointer" onclick="go('tareas')">
      <div class="row" style="flex-wrap:nowrap">${auraAv(38)}<div style="flex:1"><b>¡Hola, ${esc(p.nombre)}!</b><br><small class="muted">${pend.length ? `Tienes ${pend.length} tarea${pend.length > 1 ? 's' : ''} pendiente${pend.length > 1 ? 's' : ''}${pronto ? ` · ⏰ ${pronto} para hoy o mañana` : ''}. ¿Te ayudo?` : '¿Tienes tareas hoy? Estoy listo para ayudarte.'}</small></div><span>➜</span></div></div>`);
  };
}

// ---------- Aura sin internet responde con las fichas de las materias ----------
if (typeof OWL_CHAT === 'function') {
  const OWL_CHAT_ANTES_TAREAS = OWL_CHAT;
  OWL_CHAT = function (q) {
    const r = OWL_CHAT_ANTES_TAREAS(q);
    if (r && !r.noEntiende && !/No encontré|Puedo ayudarte con/.test(r.html || '')) return r;
    const fs = tBuscarFichas(q);
    if (fs.length && fs[0].s >= 3) {
      const x = fs[0];
      return {html: `<b>${x.m.e} ${esc(x.f[0])}</b> <small class="muted">(${esc(x.m.n)})</small><br>${esc(x.f[1])}<br><br><small>📚 Para más ayuda abre <a href="#" onclick="go('tareas');return false">Tareas con Aura</a>.</small>`, voz: x.f[0] + '. ' + x.f[1], noEntiende: false};
    }
    if (/\b(tarea|deber|ensayo|resumen|exposici|cuento|oratoria|discurso|biblia|versiculo)/.test(norm(q))) {
      return {html: `¡Claro que te ayudo! 📚 Abre <a href="#" onclick="go('tareas');return false"><b>Tareas con Aura</b></a>: ahí tengo materias, ensayos, resúmenes, cuentos, oratoria, pasajes bíblicos y exporto tu trabajo a Word, PDF o PowerPoint.`, voz: 'Claro que te ayudo. Abre Tareas con Aura.', noEntiende: false};
    }
    return r;
  };
}
