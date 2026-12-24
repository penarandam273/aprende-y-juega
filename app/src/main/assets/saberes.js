// Aprende y Juega · «Saberes de Haci»: léxico, refranes, historia, datos curiosos, gimnasio mental y guías.
// Datos en saberes-datos.js (funcionan sin internet).
'use strict';

SECCIONES.splice(3, 0, {id: 'saberes', t: 'Saberes de Haci', e: '🧠', c: '#E0FAFF', d: 'Léxico, refranes, historia, datos curiosos, retos y guías'});

const sbAzar = l => l[Math.floor(Math.random() * l.length)];
const sbMezcla = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const sbDia = () => Math.floor(Date.now() / 86400000);
const sbQ = s => esc(JSON.stringify(String(s)));
const sbVoz = t => `<button class="sec sm" onclick="speak(${sbQ(t)})" aria-label="Escuchar">🔊</button>`;
const sbCab = (titulo, volver = 'R.saberes()') => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${titulo}</h2><button class="sec sm" onclick="${volver}">← Volver</button></div></div>`;
function sbLimpiar() { stopSpeak(); window.scrollTo(0, 0); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } }
function sbRegistra(bien, tema, q) { if (bien) stars(1); if (window.HACI && HACI.registrar) { try { HACI.registrar(bien ? 'acierto' : 'error', {tema, q}); } catch (e) {} } }
const sbAño = a => (a < 0 ? -a + ' a. C.' : String(a));

// ---------- inicio ----------
R.saberes = function () {
  sbLimpiar();
  const dato = SAB_CURIOSOS[sbDia() % SAB_CURIOSOS.length], pal = SAB_LEXICO[(sbDia() * 7) % SAB_LEXICO.length];
  view.innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#E0FAFF,#fff)">
      <b>🧠 Saberes de Haci</b><div class="muted">Busca palabras, refranes, historia, datos curiosos y guías.</div>
      <div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:8px"><input id="sbQ" placeholder="Ej.: ¿qué significa efímero?"><button id="sbB">🔎</button></div>
      <div id="sbR"></div>
    </div>
    <div class="card"><b>💡 Dato del día</b> ${sbVoz(dato[0])}<p style="margin:6px 0 0">${esc(dato[0])}</p><small class="muted">${esc(dato[1])}</small></div>
    <div class="card" id="sbPal"><b>📖 Palabra del día: ${esc(pal[0])}</b> ${sbVoz(pal[0] + ': ' + pal[1])}<p style="margin:6px 0 0">${esc(pal[1])}</p><small class="muted">${esc(pal[2])}</small></div>
    <div class="grid">
      <button class="tile" onclick="sbLexico()"><span class="em" style="background:#DCEFFF">📖</span>Léxico<small>${(typeof LEXICO !== 'undefined' ? LEXICO.TOTAL : SAB_LEXICO.length).toLocaleString('es-CO')} palabras</small></button>
      <button class="tile" onclick="sbRefranes()"><span class="em" style="background:#FFF1CC">🗣️</span>Refranes<small>${SAB_REFRANES.length} dichos</small></button>
      <button class="tile" onclick="sbPensadores()"><span class="em" style="background:#F3E5F5">🏛️</span>Pensadores<small>${typeof SAB_PENSADORES !== 'undefined' ? SAB_PENSADORES.length : 0} frases de filósofos</small></button>
      <button class="tile" onclick="sbHistoria()"><span class="em" style="background:#FFE3D8">🏛️</span>Línea de tiempo<small>${SAB_HISTORIA.length} hechos</small></button>
      <button class="tile" onclick="sbCuriosos()"><span class="em" style="background:#DDF5E8">🌍</span>Datos curiosos<small>${SAB_CURIOSOS.length} datos</small></button>
      <button class="tile" onclick="sbGimnasio()"><span class="em" style="background:#FFDDEE">🏋️</span>Gimnasio mental<small>Acertijos y retos</small></button>
      <button class="tile" onclick="sbGuias()"><span class="em" style="background:#E9E1FF">🧭</span>Guías<small>Office, Google, Android, arte…</small></button>
    </div>`;
  if (typeof LEXICO !== 'undefined') LEXICO.delDia().then(x => { const c = $('#sbPal'); if (c && x) c.innerHTML = `<b>📖 Palabra del día: ${esc(x.palabra)}</b> <small class="muted">${esc(x.cat)}</small> ${sbVoz(x.palabra + ': ' + x.def)}<p style="margin:6px 0 0">${esc(x.def)}</p>${x.sin ? `<small class="muted">🔁 ${esc(x.sin)}</small>` : ''}`; });
  const buscar = async () => {
    const q = $('#sbQ').value.trim(), r = q ? SABERES_BUSCAR(q, 8) : [];
    const w = typeof LEXICO !== 'undefined' && q ? (LEXICO.palabraPedida(q) || (/^[a-záéíóúüñ]+$/i.test(q) ? q : null)) : null;
    const d = w ? await LEXICO.buscar(w) : null;
    $('#sbR').innerHTML = !q ? '' : (d ? `<div class="owlm" style="background:#fff;border:2px solid #DCEFFF;margin-top:8px">${LEXICO.html(d)} ${sbVoz(d.palabra + ': ' + d.def)}</div>` : '') + (r.length ? r.map(x => `<div class="owlm" style="background:#fff;border:2px solid #E0FAFF;margin-top:8px"><small class="muted">${esc(x.de)}</small> ${sbVoz(x.t)}<br>${esc(x.t)}</div>`).join('') : (d ? '' : '<p class="muted">No encontré nada. Prueba con otras palabras.</p>'));
  };
  $('#sbB').onclick = buscar; $('#sbQ').onkeydown = e => { if (e.key === 'Enter') buscar(); };
};

// ---------- léxico ----------
function sbLexico() {
  sbLimpiar();
  const grande = typeof LEXICO !== 'undefined';
  view.innerHTML = sbCab('📖 Léxico') + (grande ? `<div class="card" style="background:linear-gradient(135deg,#DCEFFF,#fff)"><b>🔎 Diccionario: ${LEXICO.TOTAL.toLocaleString('es-CO')} palabras</b>
      <div class="muted" style="font-size:.9em">Escribe una palabra (también plurales y verbos conjugados: «fuimos», «corrió»).</div>
      <input id="dxQ" placeholder="Ej.: efímero, resiliencia, ubicuo" autocomplete="off" style="margin-top:6px">
      <label class="row" style="flex-wrap:nowrap;gap:6px;margin-top:4px"><input type="checkbox" id="dxSig" style="width:auto"><small>Buscar también dentro de los significados (más lento)</small></label>
      <div id="dxR" style="margin-top:8px"></div>
      <small class="muted">Definiciones: Wikcionario en español (CC BY-SA 4.0), limpiadas por reader.dict.</small></div>
    <div class="card"><b>❓ Quiz: ¿qué significa?</b><div class="row" style="gap:6px;margin-top:8px"><button onclick="sbLexQuiz(1)">🟢 Fácil</button><button onclick="sbLexQuiz(2)">🟡 Medio</button><button onclick="sbLexQuiz(3)">🔴 Difícil</button><button class="sec" onclick="sbLexQuiz()">🎒 Del colegio</button></div></div>` : '') +
    `<div class="card"><b>🎒 Palabras para el colegio (${SAB_LEXICO.length}, con ejemplo)</b><input id="lxQ" placeholder="Busca una palabra o un significado" style="margin-top:6px"><div id="lxL" style="margin-top:8px"></div>${grande ? '' : '<button style="width:100%;margin-top:10px" onclick="sbLexQuiz()">❓ Quiz: ¿qué significa?</button>'}</div>`;
  const pinta = () => {
    const q = norm($('#lxQ').value.trim());
    const l = SAB_LEXICO.filter(x => !q || norm(x[0]).includes(q) || norm(x[1]).includes(q));
    $('#lxL').innerHTML = l.slice(0, 40).map(x => `<details style="margin:4px 0"><summary><b>${esc(x[0])}</b></summary><p style="margin:4px 0">${esc(x[1])} ${sbVoz(x[0] + ': ' + x[1])}</p><small class="muted">${esc(x[2])}</small></details>`).join('') + (l.length > 40 ? `<p class="muted">… y ${l.length - 40} más. Escribe para filtrar.</p>` : '') + (l.length ? '' : '<p class="muted">No está en esta lista: búscala en el diccionario de arriba.</p>');
  };
  $('#lxQ').oninput = pinta; pinta();
  if (!grande) return;
  let reloj = 0, vez = 0;
  const tarjeta = x => `<div class="owlm" style="background:#fff;border:2px solid #DCEFFF;margin:6px 0">${LEXICO.html(x)} ${sbVoz(x.palabra + ': ' + x.def)}</div>`;
  const dx = async () => {
    const q = $('#dxQ').value.trim().toLowerCase(), yo = ++vez, R = $('#dxR');
    if (!q) { R.innerHTML = ''; return; }
    R.innerHTML = '<small class="muted">⏳ Buscando…</small>';
    if ($('#dxSig').checked && q.length >= 3) {
      const l = await LEXICO.enSignificados(q, 30, (i, n) => { if (yo === vez) R.innerHTML = `<small class="muted">⏳ Abriendo el diccionario… ${i} de ${n}</small>`; });
      if (yo !== vez) return;
      R.innerHTML = l.length ? `<small class="muted">${l.length} palabras tienen «${esc(q)}» en su significado:</small>` + l.map(tarjeta).join('') : '<p class="muted">Ningún significado tiene esas letras.</p>';
      return;
    }
    const [exacta, lista] = await Promise.all([LEXICO.buscar(q), LEXICO.empiezan(q, 25)]);
    if (yo !== vez) return;
    const otras = lista.filter(x => !exacta || x.palabra !== exacta.palabra);
    R.innerHTML = (exacta ? tarjeta(exacta) : '') + (otras.length ? `<div class="row" style="gap:4px;margin-top:6px">${otras.map(x => `<button class="sec sm" data-dx="${esc(x.palabra)}">${esc(x.palabra)}</button>`).join('')}</div>` : '') + (!exacta && !otras.length ? '<p class="muted">No encontré esa palabra. Revisa cómo se escribe.</p>' : '');
    R.querySelectorAll('[data-dx]').forEach(b => b.onclick = () => { $('#dxQ').value = b.dataset.dx; dx(); });
  };
  $('#dxQ').oninput = () => { clearTimeout(reloj); reloj = setTimeout(dx, 250); };
  $('#dxSig').onchange = dx;
}
async function sbLexQuiz(nivel) {
  sbLimpiar();
  let ps, todos = SAB_LEXICO;
  if (nivel && typeof LEXICO !== 'undefined') {
    view.innerHTML = sbCab('❓ Quiz de léxico', 'sbLexico()') + '<div class="card muted">⏳ Preparando palabras…</div>';
    const l = (await LEXICO.azar(40, nivel)).map(x => [x.palabra, x.def, x.sin ? 'Sinónimos: ' + x.sin : (x.def2 || '')]);
    todos = l; ps = l.slice(0, 10);
  } else ps = sbMezcla(SAB_LEXICO).slice(0, 10);
  let i = 0, bien = 0;
  const ronda = () => {
    if (i >= ps.length) { view.innerHTML = sbCab('❓ Quiz de léxico', 'sbLexico()') + `<div class="card" style="text-align:center"><div style="font-size:42px">${bien >= 8 ? '🏆' : bien >= 5 ? '👏' : '💪'}</div><b>${bien} de ${ps.length}</b><br><button style="margin-top:10px" onclick="sbLexQuiz(${nivel || ''})">Otra vez</button>${nivel && nivel < 3 && bien >= 8 ? `<button style="margin-top:10px" onclick="sbLexQuiz(${nivel + 1})">⬆️ Subir de nivel</button>` : ''}</div>`; return; }
    const p = ps[i], ops = sbMezcla([p, ...sbMezcla(todos.filter(x => x !== p)).slice(0, 3)]);
    view.innerHTML = sbCab('❓ Quiz de léxico', 'sbLexico()') + `<div class="card"><small class="muted">${i + 1} de ${ps.length} · ✅ ${bien}</small><h3>¿Qué significa «${esc(p[0])}»?</h3>
      <div class="opts">${ops.map((o, k) => `<button class="sec" data-k="${k}" style="text-align:left">${esc(o[1])}</button>`).join('')}</div><div id="lqM" class="muted" style="margin-top:8px"></div></div>`;
    view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (view.dataset.hecho) return; view.dataset.hecho = 1;
      const si = ops[+b.dataset.k] === p; if (si) bien++;
      b.style.background = si ? '#C9F2DA' : '#FFD6D6';
      view.querySelectorAll('[data-k]')[ops.indexOf(p)].style.background = '#C9F2DA';
      $('#lqM').innerHTML = (si ? '✅ ¡Bien! ' : '❌ ') + (p[2] ? (nivel ? '' : 'Ejemplo: ') + esc(p[2]) : '');
      sbRegistra(si, 'léxico', p[0]);
      setTimeout(() => { delete view.dataset.hecho; i++; ronda(); }, 1600);
    });
  };
  ronda();
}

// ---------- pensadores y filósofos ----------
const sbAutor = a => String(a).replace(/\s*\(.*?\)\s*/g, ' ').replace(/,.*$/, '').trim();
function sbPensadores() {
  sbLimpiar();
  const L = SAB_PENSADORES, hoy = L[(sbDia() * 11) % L.length];
  const tarjeta = x => `<div class="owlm" style="background:#fff;border:2px solid #F3E5F5;margin:6px 0"><b>«${esc(x[0])}»</b> ${sbVoz(x[0] + '. ' + sbAutor(x[1]))}<br><small>— ${esc(x[1])} · <span class="muted">${esc(x[2])}</span></small><br><small class="muted">💭 ${esc(x[3])}</small></div>`;
  view.innerHTML = sbCab('🏛️ Pensadores y filósofos') + `<div class="card" style="background:linear-gradient(135deg,#F3E5F5,#fff)"><b>💬 Frase del día</b>${tarjeta(hoy)}</div>
    <div class="card"><button style="width:100%" onclick="sbPensQuiz()">🎯 ¿Quién lo dijo?</button></div>
    <div class="card"><input id="pnQ" placeholder="Busca una idea o un autor (ej.: tiempo, Séneca, aprender)"><div id="pnL" style="margin-top:8px"></div>
    <small class="muted">«(atribuida)»: la tradición se la asigna, pero no hay una fuente segura de que la dijera así. Las citas antiguas van en traducción libre.</small></div>`;
  const pinta = () => { const q = norm($('#pnQ').value.trim()); const l = L.filter(x => !q || norm(x.join(' ')).includes(q)); $('#pnL').innerHTML = l.slice(0, 50).map(tarjeta).join('') || '<p class="muted">No encontré frases con eso.</p>'; };
  $('#pnQ').oninput = pinta; pinta();
}
function sbPensQuiz() {
  sbLimpiar();
  const lista = sbMezcla(SAB_PENSADORES).slice(0, 8), autores = [...new Set(SAB_PENSADORES.map(x => sbAutor(x[1])))];
  let i = 0, bien = 0;
  const ronda = () => {
    if (i >= lista.length) { view.innerHTML = sbCab('🎯 ¿Quién lo dijo?', 'sbPensadores()') + `<div class="card" style="text-align:center"><b>${bien} de ${lista.length}</b> ${bien >= 6 ? '🏆' : '👏'}<br><button style="margin-top:10px" onclick="sbPensQuiz()">Otra vez</button></div>`; return; }
    const x = lista[i], a = sbAutor(x[1]), ops = sbMezcla([a, ...sbMezcla(autores.filter(y => y !== a)).slice(0, 3)]);
    view.innerHTML = sbCab('🎯 ¿Quién lo dijo?', 'sbPensadores()') + `<div class="card"><small class="muted">${i + 1} de ${lista.length} · ✅ ${bien}</small><h3>«${esc(x[0])}»</h3>
      <div class="opts">${ops.map((o, k) => `<button class="sec" data-k="${k}" style="text-align:left">${esc(o)}</button>`).join('')}</div><div id="pqM" class="muted" style="margin-top:8px"></div></div>`;
    view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (view.dataset.hecho) return; view.dataset.hecho = 1;
      const si = ops[+b.dataset.k] === a; if (si) bien++;
      b.style.background = si ? '#C9F2DA' : '#FFD6D6'; view.querySelectorAll('[data-k]')[ops.indexOf(a)].style.background = '#C9F2DA';
      $('#pqM').innerHTML = (si ? '✅ ¡Bien! ' : '❌ ') + `${esc(x[1])} · ${esc(x[2])}<br>💭 ${esc(x[3])}`;
      sbRegistra(si, 'pensadores', a);
      setTimeout(() => { delete view.dataset.hecho; i++; ronda(); }, 2600);
    });
  };
  ronda();
}

// ---------- refranes ----------
function sbRefranes() {
  sbLimpiar();
  view.innerHTML = sbCab('🗣️ Refranes') + `<div class="card"><button style="width:100%" onclick="sbRefQuiz()">🧩 Completa el refrán</button></div>
    <div class="card"><input id="rfQ" placeholder="Busca un refrán o una idea (ej.: amistad, tiempo)"><div id="rfL" style="margin-top:8px"></div></div>`;
  const pinta = () => {
    const q = norm($('#rfQ').value.trim());
    const l = SAB_REFRANES.filter(x => !q || norm(x[0]).includes(q) || norm(x[1]).includes(q));
    $('#rfL').innerHTML = l.map(x => `<div class="owlm" style="background:#fff;border:2px solid #FFF1CC;margin:6px 0"><b>${esc(x[0])}</b> ${sbVoz(x[0])}<br><small class="muted">${esc(x[1])}</small></div>`).join('') || '<p class="muted">No encontré ese refrán.</p>';
  };
  $('#rfQ').oninput = pinta; pinta();
}
function sbPartir(r) {
  const p = r[0].replace(/[.!¡¿?]+$/, '').split(/,\s*/);
  if (p.length >= 2) return [p.slice(0, -1).join(', ') + ',', p[p.length - 1]];
  const w = p[0].split(' '), m = Math.ceil(w.length / 2);
  return [w.slice(0, m).join(' '), w.slice(m).join(' ')];
}
function sbRefQuiz() {
  sbLimpiar();
  const lista = sbMezcla(SAB_REFRANES.filter(r => r[0].split(' ').length >= 4)).slice(0, 8);
  let i = 0, bien = 0;
  const ronda = () => {
    if (i >= lista.length) { view.innerHTML = sbCab('🧩 Completa el refrán', 'sbRefranes()') + `<div class="card" style="text-align:center"><b>${bien} de ${lista.length}</b> ${bien >= 6 ? '🏆' : '👏'}<br><button style="margin-top:10px" onclick="sbRefQuiz()">Otra vez</button></div>`; return; }
    const r = lista[i], [a, b] = sbPartir(r);
    const ops = sbMezcla([b, ...sbMezcla(SAB_REFRANES.filter(x => x !== r)).slice(0, 3).map(x => sbPartir(x)[1])]);
    view.innerHTML = sbCab('🧩 Completa el refrán', 'sbRefranes()') + `<div class="card"><small class="muted">${i + 1} de ${lista.length} · ✅ ${bien}</small><h3>${esc(a)} …</h3>
      <div class="opts">${ops.map((o, k) => `<button class="sec" data-k="${k}" style="text-align:left">… ${esc(o)}</button>`).join('')}</div><div id="rqM" class="muted" style="margin-top:8px"></div></div>`;
    let hecho = false;
    view.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => {
      if (hecho) return; hecho = true;
      const si = ops[+btn.dataset.k] === b; if (si) bien++;
      btn.style.background = si ? '#C9F2DA' : '#FFD6D6';
      view.querySelectorAll('[data-k]')[ops.indexOf(b)].style.background = '#C9F2DA';
      $('#rqM').innerHTML = `«${esc(r[0])}» — ${esc(r[1])}`;
      sbRegistra(si, 'refranes', r[0]);
      setTimeout(() => { i++; ronda(); }, 2200);
    });
  };
  ronda();
}

// ---------- historia ----------
const SB_EPOCAS = [['todas', 'Todas las épocas', -1e9, 1e9], ['antigua', 'Edad Antigua (hasta 476)', -1e9, 475], ['media', 'Edad Media (476-1452)', 476, 1452], ['moderna', 'Edad Moderna (1453-1788)', 1453, 1788], ['contemp', 'Edad Contemporánea (desde 1789)', 1789, 1e9]];
function sbHistoria() {
  sbLimpiar();
  const regiones = ['Todas', ...new Set(SAB_HISTORIA.map(h => h.r))];
  view.innerHTML = sbCab('🏛️ Línea de tiempo') + `<div class="card"><button style="width:100%" onclick="sbHistQuiz()">⏳ Quiz: ¿qué pasó primero?</button>
    <div class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap"><select id="hsR">${regiones.map(r => `<option>${esc(r)}</option>`).join('')}</select>
    <select id="hsE">${SB_EPOCAS.map(e => `<option value="${e[0]}">${esc(e[1])}</option>`).join('')}</select></div></div><div id="hsL"></div>`;
  const pinta = () => {
    const r = $('#hsR').value, e = SB_EPOCAS.find(x => x[0] === $('#hsE').value);
    const l = SAB_HISTORIA.filter(h => (r === 'Todas' || h.r === r) && h.a >= e[2] && h.a <= e[3]).sort((a, b) => a.a - b.a);
    $('#hsL').innerHTML = `<div class="card">${l.map(h => `<div style="border-left:4px solid ${h.r === 'Colombia' ? '#FFB020' : h.r === 'América' ? '#2BB673' : '#6C4BF4'};padding:4px 10px;margin:8px 0"><b>${esc(sbAño(h.a))}</b> · <span class="pill">${esc(h.r)}</span><br><b>${esc(h.t)}</b> ${sbVoz(sbAño(h.a) + '. ' + h.t + '. ' + h.d)}<br><small class="muted">${esc(h.d)}</small></div>`).join('') || '<p class="muted">No hay hechos con ese filtro.</p>'}</div>`;
  };
  $('#hsR').onchange = pinta; $('#hsE').onchange = pinta; pinta();
}
function sbHistQuiz() {
  sbLimpiar();
  let i = 0, bien = 0;
  const N = 8;
  const ronda = () => {
    if (i >= N) { view.innerHTML = sbCab('⏳ ¿Qué pasó primero?', 'sbHistoria()') + `<div class="card" style="text-align:center"><b>${bien} de ${N}</b> ${bien >= 6 ? '🏆' : '👏'}<br><button style="margin-top:10px" onclick="sbHistQuiz()">Otra vez</button></div>`; return; }
    let a, b; do { a = sbAzar(SAB_HISTORIA); b = sbAzar(SAB_HISTORIA); } while (a === b || a.a === b.a);
    const primero = a.a < b.a ? a : b;
    view.innerHTML = sbCab('⏳ ¿Qué pasó primero?', 'sbHistoria()') + `<div class="card"><small class="muted">${i + 1} de ${N} · ✅ ${bien}</small><h3>Toca lo que pasó primero</h3>
      <div class="opts"><button class="sec" data-k="0" style="text-align:left">${esc(a.t)}</button><button class="sec" data-k="1" style="text-align:left">${esc(b.t)}</button></div><div id="hqM" class="muted" style="margin-top:8px"></div></div>`;
    let hecho = false;
    view.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => {
      if (hecho) return; hecho = true;
      const elegido = btn.dataset.k === '0' ? a : b, si = elegido === primero; if (si) bien++;
      btn.style.background = si ? '#C9F2DA' : '#FFD6D6';
      $('#hqM').innerHTML = `${esc(a.t)}: <b>${esc(sbAño(a.a))}</b><br>${esc(b.t)}: <b>${esc(sbAño(b.a))}</b>`;
      sbRegistra(si, 'historia', primero.t);
      setTimeout(() => { i++; ronda(); }, 2300);
    });
  };
  ronda();
}

// ---------- datos curiosos ----------
function sbCuriosos(cat) {
  sbLimpiar();
  const cats = [...new Set(SAB_CURIOSOS.map(x => x[1]))];
  const lista = SAB_CURIOSOS.filter(x => !cat || x[1] === cat);
  const d = sbAzar(lista);
  view.innerHTML = sbCab('🌍 Datos curiosos') + `<div class="card" style="text-align:center;background:linear-gradient(135deg,#DDF5E8,#fff)"><div style="font-size:40px">🤓</div>
    <p style="font-size:19px;margin:8px 0">${esc(d[0])}</p><span class="pill">${esc(d[1])}</span>
    <div class="row" style="justify-content:center;gap:8px;margin-top:10px">${sbVoz(d[0])}<button onclick="sbCuriosos(${cat ? sbQ(cat) : ''})">🎲 Otro dato</button></div></div>
    <div class="card"><b>Por categoría</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="${cat ? 'sec ' : ''}sm" onclick="sbCuriosos()">Todas</button>${cats.map(c => `<button class="${c === cat ? '' : 'sec '}sm" onclick="sbCuriosos(${sbQ(c)})">${esc(c)}</button>`).join('')}</div></div>
    <div class="card">${lista.map(x => `<p style="margin:6px 0">• ${esc(x[0])}</p>`).join('')}</div>`;
}

// ---------- gimnasio mental ----------
function sbGimnasio() {
  sbLimpiar();
  const r = store.get('sb_records', {});
  view.innerHTML = sbCab('🏋️ Gimnasio mental') + `<div class="grid">
    <button class="tile" onclick="sbAcertijos()"><span class="em" style="background:#FFF1CC">🧩</span>Acertijos<small>${SAB_ACERTIJOS.length} retos de lógica</small></button>
    <button class="tile" onclick="sbMemoria()"><span class="em" style="background:#DCEFFF">🎨</span>Memoria de colores<small>Récord: ${r.memoria || 0}</small></button>
    <button class="tile" onclick="sbCalculo()"><span class="em" style="background:#FFE3D8">⚡</span>Cálculo contra reloj<small>Récord: ${r.calculo || 0}</small></button>
    <button class="tile" onclick="sbSeries()"><span class="em" style="background:#DDF5E8">🔢</span>Series lógicas<small>¿Qué número sigue?</small></button></div>`;
}
function sbRecord(k, v) { const r = store.get('sb_records', {}); if (v > (r[k] || 0)) { r[k] = v; store.set('sb_records', r); return true; } return false; }
function sbAcertijos() {
  sbLimpiar();
  const l = sbMezcla(SAB_ACERTIJOS); let i = 0;
  const pinta = (ver) => {
    const a = l[i % l.length];
    view.innerHTML = sbCab('🧩 Acertijos', 'sbGimnasio()') + `<div class="card"><small class="muted">${(i % l.length) + 1} de ${l.length}</small><p style="font-size:19px">${esc(a.p)}</p>${sbVoz(a.p)}
      ${ver ? `<div class="owlm" style="margin-top:10px;background:#FFF8E6"><b>${esc(a.r)}</b><br><small>${esc(a.e)}</small></div>
        <div class="row" style="gap:6px;margin-top:10px"><button class="sec" id="acNo">🤔 No lo sabía</button><button id="acSi">✅ ¡Lo adiviné!</button></div>`
        : '<button style="width:100%;margin-top:10px" id="acVer">👀 Ver respuesta</button>'}</div>`;
    if (!ver) $('#acVer').onclick = () => pinta(true);
    else { $('#acSi').onclick = () => { sbRegistra(true, 'acertijos', a.p); i++; pinta(false); }; $('#acNo').onclick = () => { sbRegistra(false, 'acertijos', a.p); i++; pinta(false); }; }
  };
  pinta(false);
}
function sbMemoria() {
  sbLimpiar();
  const COL = [['#FF5A5F', 'rojo'], ['#2BB673', 'verde'], ['#1E9BF0', 'azul'], ['#FFB020', 'amarillo']];
  let sec = [], pos = 0, bloqueado = true, vivo = true;
  view.innerHTML = sbCab('🎨 Memoria de colores', 'sbGimnasio()') + `<div class="card" style="text-align:center"><p id="mmM">Mira la secuencia y repítela.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:280px;margin:0 auto">${COL.map((c, k) => `<button data-c="${k}" aria-label="${c[1]}" style="height:110px;border-radius:18px;background:${c[0]};opacity:.45;border:none"></button>`).join('')}</div>
    <p class="muted" id="mmN" style="margin-top:10px">Nivel 1</p></div>`;
  const btns = [...view.querySelectorAll('[data-c]')];
  const brilla = (k, ms = 420) => new Promise(ok => { btns[k].style.opacity = '1'; setTimeout(() => { btns[k].style.opacity = '.45'; setTimeout(ok, 160); }, ms); });
  const nueva = async () => {
    if (!vivo) return;
    sec.push(Math.floor(Math.random() * 4)); pos = 0; bloqueado = true;
    $('#mmN').textContent = 'Nivel ' + sec.length; $('#mmM').textContent = '👀 Mira…';
    await new Promise(r => setTimeout(r, 600));
    for (const k of sec) { if (!vivo) return; await brilla(k); }
    $('#mmM').textContent = '👆 ¡Tu turno!'; bloqueado = false;
  };
  btns.forEach(b => b.onclick = async () => {
    if (bloqueado) return;
    const k = +b.dataset.c; brilla(k, 200);
    if (k !== sec[pos]) {
      bloqueado = true; const logro = sec.length - 1;
      $('#mmM').innerHTML = `❌ ¡Uy! Llegaste al nivel <b>${logro}</b>. ${sbRecord('memoria', logro) ? '🏆 ¡Nuevo récord!' : ''} <button class="sm" id="mmOtra">Otra vez</button>`;
      $('#mmOtra').onclick = sbMemoria; sbRegistra(false, 'memoria', 'nivel ' + logro); if (logro >= 5) stars(2); return;
    }
    pos++;
    if (pos === sec.length) { bloqueado = true; $('#mmM').textContent = '✅ ¡Bien!'; sbRegistra(true, 'memoria', 'nivel ' + sec.length); setTimeout(nueva, 700); }
  });
  cleanup = () => { vivo = false; };
  nueva();
}
function sbCalculo() {
  sbLimpiar();
  let puntos = 0, fin = 0, reloj = null, actual = null;
  const nueva = () => {
    const op = sbAzar(['+', '-', '×']); let a, b;
    if (op === '×') { a = 2 + Math.floor(Math.random() * 9); b = 2 + Math.floor(Math.random() * 9); }
    else { a = 5 + Math.floor(Math.random() * 60); b = 1 + Math.floor(Math.random() * 40); if (op === '-' && b > a) [a, b] = [b, a]; }
    actual = {t: `${a} ${op} ${b}`, r: op === '+' ? a + b : op === '-' ? a - b : a * b};
    $('#ccP').textContent = actual.t + ' ='; $('#ccR').value = ''; $('#ccR').focus();
  };
  view.innerHTML = sbCab('⚡ Cálculo contra reloj', 'sbGimnasio()') + `<div class="card" style="text-align:center"><p class="muted">Resuelve todas las operaciones que puedas en 60 segundos.</p>
    <div style="font:bold 30px monospace" id="ccT">60</div><div style="font-size:34px;font-weight:700;margin:10px 0" id="ccP">¿Listo?</div>
    <div class="row" style="flex-wrap:nowrap;gap:6px;max-width:280px;margin:0 auto"><input id="ccR" inputmode="numeric" placeholder="Respuesta" disabled><button id="ccOk" disabled>✔</button></div>
    <p id="ccM" style="margin-top:8px">Puntos: 0</p><button id="ccG" style="width:100%">▶️ Empezar</button></div>`;
  const revisar = () => {
    if (!actual || $('#ccR').value.trim() === '') return;
    const si = +$('#ccR').value === actual.r; if (si) puntos++;
    $('#ccM').textContent = (si ? '✅ ' : `❌ Era ${actual.r}. `) + 'Puntos: ' + puntos;
    sbRegistra(si, 'cálculo mental', actual.t); nueva();
  };
  $('#ccOk').onclick = revisar; $('#ccR').onkeydown = e => { if (e.key === 'Enter') revisar(); };
  $('#ccG').onclick = () => {
    puntos = 0; fin = Date.now() + 60000; $('#ccR').disabled = false; $('#ccOk').disabled = false; $('#ccG').style.display = 'none'; nueva();
    reloj = setInterval(() => {
      const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); if (!$('#ccT')) return clearInterval(reloj);
      $('#ccT').textContent = s;
      if (!s) {
        clearInterval(reloj); reloj = null; actual = null; $('#ccR').disabled = true; $('#ccOk').disabled = true;
        $('#ccP').textContent = `⏰ ${puntos} puntos`; $('#ccM').textContent = sbRecord('calculo', puntos) ? '🏆 ¡Nuevo récord!' : '¡Buen trabajo!';
        $('#ccG').style.display = 'block'; $('#ccG').textContent = '🔁 Otra vez'; if (puntos >= 10) stars(2);
      }
    }, 250);
  };
  cleanup = () => { if (reloj) clearInterval(reloj); };
}
function sbSerie() {
  const t = Math.floor(Math.random() * 6), n = [];
  let a = 1 + Math.floor(Math.random() * 9), d = 2 + Math.floor(Math.random() * 7), pista = '';
  if (t === 0) { for (let k = 0; k < 5; k++) n.push(a + k * d); pista = `Se suma ${d} cada vez.`; }
  else if (t === 1) { const m = 2 + Math.floor(Math.random() * 2); a = 1 + Math.floor(Math.random() * 4); for (let k = 0; k < 5; k++) n.push(a * m ** k); pista = `Se multiplica por ${m}.`; }
  else if (t === 2) { const s = 1 + Math.floor(Math.random() * 4); for (let k = 0; k < 5; k++) n.push((k + s) ** 2); pista = 'Son números al cuadrado.'; }
  else if (t === 3) { let x = 1 + Math.floor(Math.random() * 3), y = x + 1 + Math.floor(Math.random() * 2); n.push(x, y); while (n.length < 6) n.push(n[n.length - 1] + n[n.length - 2]); pista = 'Cada número es la suma de los dos anteriores.'; }
  else if (t === 4) { a = 60 + Math.floor(Math.random() * 40); for (let k = 0; k < 5; k++) n.push(a - k * d); pista = `Se resta ${d} cada vez.`; }
  else { const s1 = 1 + Math.floor(Math.random() * 5), s2 = s1 + 1 + Math.floor(Math.random() * 5); n.push(a); for (let k = 1; k < 6; k++) n.push(n[k - 1] + (k % 2 ? s1 : s2)); pista = `Se suma ${s1} y luego ${s2}, alternando.`; }
  const r = n.pop();
  const ops = new Set([r]); while (ops.size < 4) ops.add(r + sbAzar([-3, -2, -1, 1, 2, 3, d, -d, 5, -5]));
  return {n, r, ops: sbMezcla([...ops]), pista};
}
function sbSeries() {
  sbLimpiar();
  let i = 0, bien = 0; const N = 8;
  const ronda = () => {
    if (i >= N) { view.innerHTML = sbCab('🔢 Series lógicas', 'sbGimnasio()') + `<div class="card" style="text-align:center"><b>${bien} de ${N}</b> ${bien >= 6 ? '🏆' : '👏'}<br><button style="margin-top:10px" onclick="sbSeries()">Otra vez</button></div>`; return; }
    const s = sbSerie();
    view.innerHTML = sbCab('🔢 Series lógicas', 'sbGimnasio()') + `<div class="card"><small class="muted">${i + 1} de ${N} · ✅ ${bien}</small><h3>¿Qué número sigue?</h3>
      <div style="font-size:26px;font-weight:700;margin:10px 0">${s.n.join(', ')}, ?</div>
      <div class="opts">${s.ops.map(o => `<button class="sec" data-v="${o}">${o}</button>`).join('')}</div><div id="srM" class="muted" style="margin-top:8px"></div></div>`;
    let hecho = false;
    view.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      if (hecho) return; hecho = true;
      const si = +b.dataset.v === s.r; if (si) bien++;
      b.style.background = si ? '#C9F2DA' : '#FFD6D6';
      $('#srM').innerHTML = (si ? '✅ ¡Correcto! ' : `❌ Era ${s.r}. `) + esc(s.pista);
      sbRegistra(si, 'series lógicas', s.n.join(','));
      setTimeout(() => { i++; ronda(); }, 1900);
    });
  };
  ronda();
}

// ---------- guías ----------
function sbGuias() {
  sbLimpiar();
  view.innerHTML = sbCab('🧭 Guías') + `<div class="grid">${SAB_GUIAS.map(g => `<button class="tile" onclick="sbGuia('${g.id}')"><span class="em" style="background:${g.c}">${g.e}</span>${esc(g.n)}<small>${g.fichas.length} fichas</small></button>`).join('')}</div>`;
}
function sbGuia(id) {
  sbLimpiar();
  const g = SAB_GUIAS.find(x => x.id === id); if (!g) return sbGuias();
  view.innerHTML = sbCab(`${g.e} ${esc(g.n)}`, 'sbGuias()') + `<div class="card">${g.fichas.map(([t, x], k) => `<details style="margin:6px 0" ${k ? '' : 'open'}><summary><b>${esc(t)}</b></summary><p style="margin:6px 0">${esc(x)}</p>${sbVoz(t + '. ' + x)}</details>`).join('')}</div>`;
}

// ---------- el «Pregúntale» de Aura también responde con los saberes ----------
if (typeof OWL_CHAT === 'function') {
  const OWL_CHAT_ANTES_SABERES = OWL_CHAT;
  OWL_CHAT = function (q) {
    const r = OWL_CHAT_ANTES_SABERES(q);
    if (r && !r.noEntiende && !/No encontré|Puedo ayudarte con/.test(r.html || '')) return r;
    const s = SABERES_BUSCAR(q, 2);
    if (s.length) return {html: s.map(x => `<small class="muted">${esc(x.de)}</small><br>${esc(x.t)}`).join('<br><br>') + `<br><br><small>🧠 Más en <a href="#" onclick="go('saberes');return false">Saberes de Haci</a>.</small>`, voz: s[0].t, noEntiende: false};
    return r;
  };
}
