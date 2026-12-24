// Aprende y Juega · Haci: la burbuja con avatar de aura que acompaña a la estudiante en toda la app.
// - Está en todas las pantallas (burbuja que se puede mover). Al tocarla se abre el chat.
// - Sabe en qué pantalla estás y ayuda con ella; abre secciones por ti («abre ajedrez», «quiero hacer la tarea»).
// - Aprende sola con quien estudia: recuerda temas, aciertos, errores y palabras de inglés (repaso espaciado),
//   arma el plan del día y, con Gemini, resume cómo aprende la estudiante para adaptarse.
// - Es la profesora de inglés: palabras del día, escucha y elige, pronunciación con el micrófono y conversación.
// - Busca y guarda bibliotecas gratuitas para usar sin internet: enciclopedia, libros clásicos, diccionario y trivia.
// - Usa el Apps Script de la estudiante para guardar su memoria en Drive, traer libros y activar recordatorios.
// - Si algo falla en una pantalla, Haci lo avisa con calma y ofrece cómo seguir.
'use strict';

const HACI = (() => {
  // ---------- memoria por perfil (aprendizaje autónomo) ----------
  const MEM0 = () => ({temas: {}, errores: [], aciertos: 0, fallos: 0, ingles: {palabras: {}, aprendidas: 0, ultimaNueva: ''}, resumen: '', charlas: 0, dias: [], sync: 0, creada: Date.now()});
  const mem = () => Object.assign(MEM0(), PERFIL.get('haci_mem', {}) || {});
  const guardar = m => { m.act = Date.now(); PERFIL.set('haci_mem', m); };
  const nombre = () => { const p = PERFIL.actual(); return p ? p.nombre : ''; };
  const hoy = () => new Date().toISOString().slice(0, 10);
  function registrar(tipo, datos = {}) {
    const m = mem();
    if (!m.dias.includes(hoy())) m.dias = [...m.dias, hoy()].slice(-90);
    if (datos.tema) m.temas[datos.tema] = (m.temas[datos.tema] || 0) + 1;
    if (tipo === 'acierto') m.aciertos++;
    if (tipo === 'error') { m.fallos++; m.errores = [{tema: datos.tema || '', q: String(datos.q || '').slice(0, 120), t: Date.now()}, ...m.errores].slice(0, 40); }
    guardar(m);
  }
  const temasTop = (m, n = 6) => Object.entries(m.temas).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);

  // ---------- inglés: repaso espaciado (cajas de Leitner) ----------
  const CAJAS = [0, 1, 3, 7, 16, 35]; // días hasta el siguiente repaso
  const NIVELES = [[0, 'A0 · Primeras palabras'], [50, 'A1 · Principiante'], [300, 'A2 · Básico'], [800, 'B1 · Intermedio'], [2000, 'B2 · Intermedio alto']];
  const nivelIngles = n => NIVELES.filter(x => n >= x[0]).pop()[1];
  const diaN = () => Math.floor(Date.now() / 86400000);
  async function palabrasDeHoy(nuevas = 5) {
    await BIB.cargar();
    const B = window.BIBLIO, m = mem(), P = m.ingles.palabras;
    const repaso = Object.entries(P).filter(([, v]) => v.prox <= diaN() && v.caja < CAJAS.length).map(([w]) => w).slice(0, 12);
    const lista = [];
    if (m.ingles.ultimaNueva !== hoy()) {
      for (const w of B._lista) {
        if (lista.length >= nuevas) break;
        const d = B.en[w]; if (!d || P[w] || w.length < 3 || !/^[a-z]+$/.test(w)) continue;
        if (!['s', 'v', 'adj', 'adv'].includes(d[2])) continue;
        lista.push(w);
      }
    }
    return {nuevas: lista, repaso};
  }
  function calificar(w, bien) {
    const m = mem(), P = m.ingles.palabras, v = P[w] || {caja: 0, prox: 0, vistas: 0};
    v.vistas++;
    v.caja = bien ? Math.min(v.caja + 1, CAJAS.length - 1) : 0;
    v.prox = diaN() + CAJAS[v.caja];
    if (bien && v.caja >= 3 && !v.sabe) { v.sabe = 1; m.ingles.aprendidas++; }
    P[w] = v; guardar(m);
    registrar(bien ? 'acierto' : 'error', {tema: 'inglés', q: w});
  }

  // ---------- voz de Haci ----------
  // el texto se prepara para la voz (prepararVoz en voz.js): sin símbolos ni citas, con pausas naturales y cortado en una oración
  const limpiarVoz = h => typeof prepararVoz === 'function' ? prepararVoz(h, 1e9) : String(h || '').replace(/<[^>]+>/g, ' ').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
  function habla(texto, idioma = 'es-CO') {
    const t = typeof prepararVoz === 'function' ? prepararVoz(texto, 1400) : limpiarVoz(texto); if (!t) return;
    avatarHabla(Math.min(12000, 600 + t.length * 60));
    // con Azure (o con un audio de Azure ya guardado en la tablet) habla con voz natural; si no, la voz de Android
    if (typeof AZURE !== 'undefined') { AZURE.hablar(t, idioma).then(ok => { if (!ok) hablaLocal(t, idioma); }, () => hablaLocal(t, idioma)); return; }
    hablaLocal(t, idioma);
  }
  function hablaLocal(t, idioma) {
    if (window.Android && Android.speakAura) { try { Android.speakAura(t, idioma); return; } catch (e) {} }
    if (idioma.startsWith('en') && typeof speakEn0 === 'function') speakEn0(t); else if (idioma.startsWith('en') && typeof speakEn === 'function') speakEn(t); else speak(t);
  }

  // ---------- burbuja y panel ----------
  const CSS = `
  #modal{z-index:1000!important}
  #haciB{position:fixed;z-index:900;width:64px;height:64px;border-radius:50%;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 6px 14px rgba(108,75,244,.45))}
  #haciB .orb,.haciAv .orb{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#8B5CF6,#22D3EE,#F472B6,#A78BFA,#8B5CF6);animation:haciGira 6s linear infinite}
  #haciB .halo,.haciAv .halo{position:absolute;inset:-6px;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,.55),rgba(34,211,238,0) 70%);animation:haciLate 2.6s ease-in-out infinite}
  #haciB .cara,.haciAv .cara{position:absolute;inset:7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#F5F3FF 45%,#E9E1FF 100%);display:flex;align-items:center;justify-content:center;flex-direction:column}
  .haciOjos{display:flex;gap:9px;margin-top:4px}.haciOjos i{width:7px;height:9px;border-radius:50%;background:#3B2A8A;animation:haciParpadea 5s infinite}
  .haciBoca{width:14px;height:6px;border-radius:0 0 10px 10px;background:#EC4899;margin-top:5px;transition:height .1s}
  .habla .haciBoca{animation:haciBoca .22s ease-in-out infinite alternate}
  #haciB .punto{position:absolute;right:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#FF5A5F;border:2px solid #fff;display:none}
  #haciB.aviso .punto{display:block}
  @keyframes haciGira{to{transform:rotate(360deg)}}@keyframes haciLate{50%{transform:scale(1.12);opacity:.65}}
  @keyframes haciParpadea{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes haciBoca{to{height:11px}}
  @media(prefers-reduced-motion:reduce){#haciB .orb,#haciB .halo,.haciAv .orb,.haciAv .halo{animation:none}}
  #haciP{position:fixed;z-index:950;left:0;right:0;bottom:0;max-height:82vh;display:none;flex-direction:column;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -10px 40px rgba(31,27,77,.25)}
  #haciP.abierto{display:flex}
  #haciP .cab{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#EEE9FF,#E0FAFF);border-radius:22px 22px 0 0}
  .haciAv{position:relative;width:44px;height:44px;flex:none}
  .haciAv .cara{inset:5px}.haciAv .haciOjos{gap:6px}.haciAv .haciOjos i{width:5px;height:6px}.haciAv .haciBoca{width:10px;height:4px;margin-top:3px}
  #haciP .cuerpo{flex:1;overflow:auto;padding:10px 12px}
  #haciP .chips{display:flex;gap:6px;overflow-x:auto;padding:6px 12px}
  #haciP .chips button{flex:none;white-space:nowrap}
  #haciP .pie{display:flex;gap:6px;padding:8px 12px 12px;border-top:1px solid #EEE9FF}
  #haciP .pie input{flex:1}
  .hMsg{margin:6px 0;padding:9px 12px;border-radius:16px;max-width:88%;line-height:1.4;word-wrap:break-word}
  .hMsg.yo{margin-left:auto;background:#6C4BF4;color:#fff;border-bottom-right-radius:4px}
  .hMsg.ha{background:#F5F3FF;border-bottom-left-radius:4px}
  .hMsg.ha table{border-collapse:collapse;font-size:13px}.hMsg.ha td,.hMsg.ha th{border:1px solid #ddd;padding:3px}
  `;
  const AV = (cls = '') => `<div class="${cls}"><div class="halo"></div><div class="orb"></div><div class="cara"><div class="haciOjos"><i></i><i></i></div><div class="haciBoca"></div></div></div>`;
  let elB = null, elP = null, chat = [], historial = [], ocultoHasta = 0;

  function montar() {
    if (elB) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    elB = document.createElement('div'); elB.id = 'haciB'; elB.setAttribute('role', 'button'); elB.setAttribute('aria-label', 'Hablar con Haci');
    elB.innerHTML = AV() + '<div class="punto"></div>';
    document.body.appendChild(elB);
    const pos = store.get('haci_pos', null);
    const ubicar = (x, y) => { const W = innerWidth - 70, H = innerHeight - 70; elB.style.left = Math.max(6, Math.min(W, x)) + 'px'; elB.style.top = Math.max(60, Math.min(H, y)) + 'px'; };
    ubicar(pos ? pos.x : innerWidth - 80, pos ? pos.y : innerHeight - 160);
    // arrastrar
    let ini = null, movio = false;
    elB.addEventListener('pointerdown', e => { ini = {x: e.clientX, y: e.clientY, l: elB.offsetLeft, t: elB.offsetTop}; movio = false; elB.setPointerCapture(e.pointerId); });
    elB.addEventListener('pointermove', e => { if (!ini) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (Math.abs(dx) + Math.abs(dy) > 8) movio = true; if (movio) ubicar(ini.l + dx, ini.t + dy); });
    elB.addEventListener('pointerup', () => { if (!ini) return; ini = null; if (movio) store.set('haci_pos', {x: elB.offsetLeft, y: elB.offsetTop}); else abrir(); });
    // Toque largo (tablet lenta): abre igual
    elB.addEventListener('contextmenu', e => { e.preventDefault(); if (!movio) { ini = null; abrir(); } });
    addEventListener('resize', () => ubicar(elB.offsetLeft, elB.offsetTop));

    elP = document.createElement('div'); elP.id = 'haciP'; elP.setAttribute('role', 'dialog'); elP.setAttribute('aria-label', 'Chat con Haci');
    elP.innerHTML = `<div class="cab">${AV('haciAv')}<div style="flex:1"><b>Haci</b><br><small class="muted" id="haciSub">Tu compañera de estudio</small></div>
      <button class="sec sm" id="haciMas" aria-label="Más opciones">⋯</button><button class="sec sm" id="haciX" aria-label="Cerrar">✕</button></div>
      <div class="cuerpo" id="haciC"></div><div class="chips" id="haciChips"></div>
      <div class="pie"><button class="sec sm" id="haciMic" aria-label="Hablar">🎤</button><input id="haciQ" placeholder="Escríbele a Haci…" autocomplete="off"><button id="haciEnv" aria-label="Enviar">➤</button></div>`;
    document.body.appendChild(elP);
    elP.querySelector('#haciX').onclick = cerrar;
    elP.querySelector('#haciEnv').onclick = enviar;
    elP.querySelector('#haciQ').onkeydown = e => { if (e.key === 'Enter') enviar(); };
    elP.querySelector('#haciMic').onclick = dictar;
    elP.querySelector('#haciMas').onclick = opciones;
    visibilidad();
    setInterval(visibilidad, 30000);
    setTimeout(revisarAviso, 1500);
  }
  function visibilidad() { if (elB) elB.style.display = store.get('haci_off', false) || Date.now() < ocultoHasta ? 'none' : 'block'; }
  let bocaT = null;
  function avatarHabla(ms) {
    document.querySelectorAll('#haciB,.haciAv').forEach(x => x.classList.add('habla'));
    clearTimeout(bocaT); bocaT = setTimeout(() => document.querySelectorAll('#haciB,.haciAv').forEach(x => x.classList.remove('habla')), ms);
  }

  // ---------- conversación ----------
  function pintar(html, quien) {
    const c = $('#haciC'); if (!c) return null;
    const d = document.createElement('div'); d.className = 'hMsg ' + (quien === 'yo' ? 'yo' : 'ha'); d.innerHTML = html; c.appendChild(d); c.scrollTop = c.scrollHeight;
    chat.push({quien, html, d}); if (chat.length > 60) chat = chat.slice(-60);
    return d;
  }
  const seccionActual = () => { const id = history.state || 'home'; return SECCIONES.find(s => s.id === id) || {id: 'home', t: 'Inicio', d: 'la pantalla principal'}; };
  function chips() {
    const s = seccionActual(), base = [
      ['📅 Mi plan de hoy', () => plan()], ['🇬🇧 Clase de inglés', () => { cerrar(); clase(); }], ['📚 Ayuda con una tarea', () => { cerrar(); go('tareas'); }],
      ['🔎 Bibliotecas gratis', () => { cerrar(); bibliotecas(); }], ['🧠 ¿Qué sabes de mí?', () => queSabes()]];
    if (s.id !== 'home') base.unshift([`❓ Ayuda con «${s.t}»`, () => ayudaPantalla()]);
    $('#haciChips').innerHTML = base.map((b, i) => `<button class="sec sm" data-i="${i}">${esc(b[0])}</button>`).join('');
    $('#haciChips').querySelectorAll('button').forEach(b => b.onclick = () => base[+b.dataset.i][1]());
  }
  function saludo() {
    const n = nombre(), h = new Date().getHours(), s = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
    const m = mem(), racha = m.dias.length;
    // con perfil (por ejemplo Jana) la saluda por su nombre y le cuenta cómo van sus tareas; sin perfil le pregunta quién es
    if (n) return `${s}, <b>${esc(n)}</b> ✨ Soy <b>Aura</b> (Haci). Estoy aquí para ayudarte en toda la app: tareas, inglés, juegos o lo que necesites.${resumenPersonal()}`;
    return `${s} ✨ Soy <b>Aura</b> (Haci). Estoy aquí para ayudarte en toda la app: tareas, inglés, juegos o lo que necesites.${racha > 1 ? ` Llevamos ${racha} días aprendiendo juntas.` : ''} ¿Quién eres? Dime «soy Jana» (o tu nombre) para reconocerte.`;
  }
  function abrir() {
    if (!elP) return;
    elP.classList.add('abierto'); elB.style.display = 'none'; elB.classList.remove('aviso');
    if (!chat.length) { const t = saludo(); pintar(t, 'ha'); habla(t); }
    $('#haciSub').textContent = `En: ${seccionActual().t}`;
    chips();
    setTimeout(() => { const q = $('#haciQ'); if (q && !('ontouchstart' in window)) q.focus(); }, 100);
  }
  function cerrar() { if (!elP) return; elP.classList.remove('abierto'); stopSpeak(); visibilidad(); }
  function dictar() {
    if (typeof escucharEn !== 'function') return toast('Este equipo no tiene micrófono disponible');
    const b = $('#haciMic'); b.textContent = '👂';
    escucharEn(l => { b.textContent = '🎤'; if (l && l[0]) { $('#haciQ').value = l[0]; enviar(); } }, msg => { b.textContent = '🎤'; toast(msg); }, 'es-CO');
  }
  async function enviar() {
    const inp = $('#haciQ'), q = inp.value.trim(); if (!q) return;
    inp.value = ''; pintar(esc(q), 'yo');
    let r;
    try { r = await responder(q); }
    catch (e) { console.log('responder', e); r = respuestaDeEmergencia(q); }   // Aura nunca se queda callada
    if (r) { const d = pintar(r.html, 'ha'); if (r.voz !== false) habla(r.voz || r.html, r.idioma); if (r.alPintar) r.alPintar(d); }
  }

  // Intenciones que Haci resuelve sola (sin internet)
  function buscarSeccion(q) {
    const ws = norm(q).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(abre|abrir|quiero|vamos|llevame|ir|ve|ponme|pon|jugar|juego|seccion|para|con|del|los|las|una|uno)$/.test(w));
    let mejor = null, punt = 0;
    for (const s of SECCIONES) {
      const t = norm(s.t + ' ' + (s.d || ''));
      const p = ws.reduce((a, w) => a + (t.includes(w.slice(0, Math.max(4, w.length - 1))) ? 1 : 0), 0);
      if (p > punt) { punt = p; mejor = s; }
    }
    return punt ? mejor : null;
  }
  // ---------- charla sin internet (español e inglés): Aura conversa aunque no haya red ni clave ----------
  const CHARLA = [
    [/^(what('?s| is) your name|who are you|your name)\b/, () => `My name is <b>Aura</b> 💜 (también me dicen Haci). I'm your study buddy. What's your name?`, 'en-US'],
    [/^(como te llamas|quien eres|cual es tu nombre|tu nombre)\b/, () => `Me llamo <b>Aura</b> 💜 (también me dicen Haci). Soy tu compañera de estudio en Aprende y Juega.${nombre() ? ' Y tú eres ' + esc(nombre()) + ', ¿verdad?' : ' ¿Cómo te llamas tú?'}`],
    [/^(how are you|how('?re| are) you doing|how is it going)\b/, () => `I'm great, thank you! 😊 And you? How are you today?`, 'en-US'],
    [/^(i('?m| am) (fine|good|great|ok|okay|happy|well))\b/, () => `That's wonderful! 🌟 Let's learn something new. Do you want to practice English or do homework?`, 'en-US'],
    [/^(i('?m| am) (sad|tired|bored|sick))\b/, () => `Oh, I'm sorry 💜. Let's take it easy. Do you want to play a game or listen to a song?`, 'en-US'],
    [/^(how old are you)\b/, () => `I'm a young digital friend, born in this app! 😄 How old are you?`, 'en-US'],
    [/^(where are you from)\b/, () => `I live inside this tablet, in Colombia 🇨🇴. Where are you from?`, 'en-US'],
    [/^(what('?s| is) your favou?rite colou?r)\b/, () => `My favorite color is <b>purple</b> 💜, like my aura! What's yours?`, 'en-US'],
    [/^(good (morning|afternoon|evening|night))\b/, (m) => `Good ${m[2]}! ☀️ How can I help you?`, 'en-US'],
    [/^(do you speak (spanish|english))\b/, () => `Yes! I speak English and Spanish. Sí, hablo español e inglés 😊`, 'en-US'],
    [/^(can you help me|help me)\b/, () => `Of course! 💪 Tell me what you need: homework, English, math…`, 'en-US'],
    [/^(i love you|you('?re| are) (the best|great|cool))\b/, () => `Aww, thank you! 💜 You are amazing too!`, 'en-US'],
    [/^(bye|goodbye|see you|good bye)\b/, () => `Bye bye! 👋 See you soon. Keep learning!`, 'en-US'],
    [/^(como estas|que tal|como vas|como te va)\b/, () => `¡Muy bien, gracias! 😊 ¿Y tú cómo estás hoy?`],
    [/^(estoy (bien|feliz|contenta|contento|super))\b/, () => `¡Qué alegría! 🌟 ¿Aprendemos algo hoy? Puedo ayudarte con una tarea o practicar inglés.`],
    [/^(estoy (triste|cansada|cansado|aburrida|aburrido|enferma|enfermo))\b/, () => `Te entiendo 💜. Vamos con calma: ¿quieres un juego, una canción o que te cuente un dato curioso?`],
    [/^(cuantos anos tienes|que edad tienes)\b/, () => `Soy jovencita: nací dentro de esta app 😄. ¿Y tú cuántos años tienes?`],
    [/^(que puedes hacer|que sabes hacer|en que me ayudas|para que sirves)\b/, () => `Puedo explicarte tus tareas de <b>todas las materias</b> (matemáticas, ciencias, sociales, lenguaje, inglés, programación…), practicar inglés contigo, hacer cálculos, buscar libros, abrir juegos y armar tu plan de estudio. ¡Pregúntame lo que quieras!`],
    [/^(chao|adios|hasta luego|nos vemos|bye)\b/, () => `¡Chao! 👋 Aquí estaré cuando me necesites.`],
  ];
  // Lo que Aura sabe de la persona: tareas pendientes, entregas cercanas y racha (para saludarla con su información)
  function resumenPersonal() {
    const partes = [];
    try {
      if (typeof tTareas === 'function') {
        const pend = tTareas().filter(t => t.estado !== 'lista');
        const pronto = pend.filter(t => t.entrega && typeof tDias === 'function' && tDias(t.entrega) <= 2);
        if (pronto.length) partes.push(`Tienes ${pronto.length === 1 ? 'una tarea que se entrega' : pronto.length + ' tareas que se entregan'} pronto: <b>${pronto.slice(0, 2).map(t => esc(t.titulo || t.materia || 'tarea')).join('</b> y <b>')}</b>.`);
        else if (pend.length) partes.push(`Tienes ${pend.length} ${pend.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} en tu agenda.`);
      }
    } catch (e) { }
    try { const m = mem(); if (m.dias && m.dias.length > 1) partes.push(`Llevamos ${m.dias.length} días aprendiendo juntas 🔥.`); } catch (e) { }
    return partes.length ? ' ' + partes.join(' ') + ' ¿Por dónde empezamos?' : ' ¿Qué hacemos hoy?';
  }
  function charla(q) {
    const n = norm(q).replace(/[¿?¡!.,]/g, '').trim();
    if (n.length > 60) return null;
    for (const [re, f, idioma] of CHARLA) { const m = n.match(re); if (m) { const html = f(m); return {html, voz: html, idioma: idioma || 'es-CO'}; } }
    // «me llamo X» / «my name is X»: Aura la saluda por su nombre (y si es el perfil activo, lo recuerda)
    const mn = n.match(/^(?:me llamo|mi nombre es|soy|my name is|i am|i'm)\s+([a-zñ]{2,20})$/);
    if (mn) {
      const x = mn[1][0].toUpperCase() + mn[1].slice(1), en = /^(my|i)/.test(n);
      // si hay un perfil con ese nombre (por ejemplo «Jana»), Aura lo reconoce, cambia a ese perfil y le cuenta cómo va
      const pf = PERFIL.todos().find(p => norm(p.nombre || '').split(' ')[0] === mn[1]);
      if (pf) {
        const antes = PERFIL.actual(); if (!antes || antes.id !== pf.id) PERFIL.elegir(pf.id);
        const html = `¡Hola, <b>${esc(pf.nombre)}</b>! 💜 Te reconocí.${resumenPersonal()}`;
        return {html, voz: html, idioma: en ? 'en-US' : 'es-CO'};
      }
      return {html: en ? `Nice to meet you, <b>${esc(x)}</b>! 💜` : `¡Mucho gusto, <b>${esc(x)}</b>! 💜 ¿En qué te ayudo hoy?${PERFIL.todos().length ? '' : ' Si quieres que te reconozca siempre, papá te crea un perfil en ⚙️ Ajustes.'}`, idioma: en ? 'en-US' : 'es-CO'};
    }
    return null;
  }
  async function responder(q) {
    const n = norm(q);
    registrar('charla', {tema: (tTemaDe(q) || '')});
    // Órdenes (buscar y descargar libros, varias tareas a la vez, habilidades…): las ejecuta Aura en modo agente
    if (typeof AGENTE !== 'undefined') { try { const a = await conTiempo(AGENTE.intentar(q, AGENTE.salidaHaci()), AGENTE.esOrden(q) ? 40000 : 8000); if (a !== undefined) return a; } catch (e) { console.log('agente', e); } }
    if (/^(abre|abrir|ll[eé]vame|vamos a|quiero (ir|jugar|ver|abrir)|ponme|ir a)\b/.test(n)) {
      const s = buscarSeccion(q);
      if (s) { setTimeout(() => { cerrar(); go(s.id); }, 700); return {html: `¡Vamos! Te abro <b>${esc(s.e || '')} ${esc(s.t)}</b>.`}; }
    }
    if (/(plan|que (hago|estudio|aprendo)) (de )?hoy|mi plan/.test(n)) { plan(); return null; }
    { const mi = n.match(/(aprender|practicar|clase de|ensename|enseñame|hablar|curso de) (el |en )?(ingles|frances|portugues|italiano|aleman)\b/); if (mi && typeof IDI !== 'undefined') { const cod = {ingles: 'en', frances: 'fr', portugues: 'pt', italiano: 'it', aleman: 'de'}[mi[3]]; setTimeout(() => { cerrar(); IDI.abrir(cod); }, 700); return {html: `🌍 ¡Vamos a aprender ${mi[3]}! Te abro <b>Idiomas con Aura</b>: lección de hoy, conversación, pronunciación y niveles.`}; } }
    if (/(actualiza(r)? (la )?app|busca(r)? actualizacion|version nueva|nueva version|hay actualizacion)/.test(n) && typeof ACTUALIZADOR !== 'undefined') { ACTUALIZADOR.revisar(true); return {html: `🔄 Estoy revisando si hay una versión nueva (tienes la ${esc(ACTUALIZADOR.instalada().nombre)}). Si la hay, te muestro las novedades para instalarla.`}; }
    if (/(respaldo|copia de seguridad|claro ?drive|guardar todo|pasar (todo )?a otra tablet)/.test(n)) { setTimeout(() => { cerrar(); go('respaldo'); }, 600); return {html: '☁️ Te abro el respaldo: ahí guardas una copia de todo en tu Claro drive o la cargas en otra tablet.'}; }
    if (/(ensename|enseñame|quiero aprender|aprender|clase de|como empiezo a) (a )?(programar|programacion|crear (un )?juegos?|hacer (un )?videojuegos?)/.test(n)) { setTimeout(() => { cerrar(); go('codigo'); }, 600); return {html: '🕹️ ¡Me encanta! Te abro <b>Programa y crea juegos</b>: empezamos por variables, condiciones y bucles, y luego armamos tu propio juego. Pregúntame cualquier duda mientras programas.'}; }
    if (/clase de ingles|ensename ingles|practicar ingles|quiero aprender ingles|profe de ingles/.test(n)) { setTimeout(() => { cerrar(); clase(); }, 600); return {html: 'Let’s go! 🇬🇧 Abro tu clase de inglés.'}; }
    if (/(descarga|biblioteca|libro|enciclopedia|trivia)/.test(n) && /(gratis|descarg|bibliotec|libro|leer|enciclopedia|trivia)/.test(n) && !/tarea/.test(n)) { setTimeout(() => { cerrar(); bibliotecas(); }, 600); return {html: '📚 Te muestro las bibliotecas gratuitas que puedo buscar y guardar para ti.'}; }
    if (/(no funciona|se trabo|se pego|error|fallo|no carga|no sirve|ayuda con esta|no se como)/.test(n)) return ayudaPantalla(true);
    if (/(que sabes de mi|como aprendo|mi progreso)/.test(n)) { queSabes(); return null; }
    // respuestas instantáneas
    if (n.length < 30 && /^(hola|holi|buenos dias|buenas( tardes| noches)?|buen dia|hey|hi|hello|que mas|como estas)\b/.test(n)) return {html: `¡Hola${nombre() ? ', ' + esc(nombre()) : ''}! 💜 ¿En qué te ayudo? Puedo explicarte una tarea, practicar inglés o abrir lo que quieras.`};
    if (n.length < 30 && /^(gracias|muchas gracias|mil gracias|thank you|thanks|te quiero|eres la mejor)\b/.test(n)) return {html: '¡Con mucho gusto! 🌟 Me encanta aprender contigo. ¿Seguimos?'};
    const ch = charla(q); if (ch) return ch;
    const cache = cacheLeer(q);
    if (cache) return {html: cache + '<br><small class="muted">⚡ Respuesta guardada</small>', voz: cache};
    return pensar(q);
  }

  // ---------- caché de respuestas (pregunta normalizada → respuesta), 80 como máximo, 7 días ----------
  const claveCache = q => norm(q).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const cacheable = q => { const k = claveCache(q); return k.split(' ').filter(w => w.length > 2).length >= 3 && !/^(y|pero|entonces|eso|esto|otra|otro|mas)\b/.test(k); };
  function cacheLeer(q) {
    if (!cacheable(q)) return null;
    const k = claveCache(q), l = store.get('haci_cache', []), x = l.find(e => e.k === k);
    return x && Date.now() - x.t < 7 * 86400000 ? x.h : null;
  }
  function cacheGuardar(q, html) {
    if (!cacheable(q) || !html || html.length > 20000) return;
    const k = claveCache(q), l = store.get('haci_cache', []).filter(e => e.k !== k && Date.now() - e.t < 7 * 86400000);
    l.unshift({k, h: html, t: Date.now()}); store.set('haci_cache', l.slice(0, 80));
  }

  // ---------- motores de IA: Groq (rápido, opcional) y Gemini ----------
  const GROQ_PREF = ['openai/gpt-oss-120b', 'qwen/qwen3.6-27b', 'openai/gpt-oss-20b'];
  const groqClave = () => String(AJ.get().groq || '');
  // si Groq o Gemini fallan o tardan, Aura no los vuelve a esperar durante 2 minutos (sigue con lo que sabe en la tablet)
  let motorDormidoHasta = 0;
  const motorDormido = () => Date.now() < motorDormidoHasta;
  const dormirMotor = () => { motorDormidoHasta = Date.now() + 120000; };
  const hayAzure = () => typeof AZCEREBRO !== 'undefined' && AZCEREBRO.usable();
  const hayMotor = () => navigator.onLine !== false && !motorDormido() && (hayAzure() || !!groqClave() || (IA.lista() && IA.enLinea()));
  async function groqModelos(forzar) {
    const c = store.get('haci_groq_mod', null);
    if (!forzar && c && c.l && c.l.length && Date.now() - c.t < 86400000) return c.l;
    const r = await conTiempo(fetch('https://api.groq.com/openai/v1/models', {headers: {Authorization: 'Bearer ' + groqClave()}}), 6000);
    if (!r.ok) throw new Error('Groq respondió ' + r.status + (r.status === 401 ? ' (clave no válida)' : ''));
    const ids = ((await r.json()).data || []).map(x => x.id);
    const l = GROQ_PREF.filter(x => ids.includes(x));
    store.set('haci_groq_mod', {t: Date.now(), l});
    if (!l.length) throw new Error('Groq no tiene ninguno de los modelos de Haci');
    return l;
  }
  // Groq responde en Markdown: se pasa a las etiquetas que usa la app
  function mdAHtml(t) {
    t = String(t || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
    if (/<(p|b|ul|ol|li|br|table)\b/i.test(t)) return t;
    const lineas = t.split('\n'), out = []; let lista = null;
    const inl = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<b>$1</b>');
    const cerrarLista = () => { if (lista) { out.push(`<${lista.t}>${lista.items.map(i => '<li>' + i + '</li>').join('')}</${lista.t}>`); lista = null; } };
    for (const l0 of lineas) {
      const l = l0.trim();
      if (!l) { cerrarLista(); continue; }
      let m;
      if ((m = l.match(/^[-*•]\s+(.*)/))) { if (!lista || lista.t !== 'ul') { cerrarLista(); lista = {t: 'ul', items: []}; } lista.items.push(inl(m[1])); continue; }
      if ((m = l.match(/^\d+[.)]\s+(.*)/))) { if (!lista || lista.t !== 'ol') { cerrarLista(); lista = {t: 'ol', items: []}; } lista.items.push(inl(m[1])); continue; }
      cerrarLista();
      if ((m = l.match(/^#{1,6}\s+(.*)/))) out.push('<p><b>' + inl(m[1]) + '</b></p>');
      else if (/^\|/.test(l) && /\|$/.test(l)) { if (!/^\|[\s:|-]+\|$/.test(l)) out.push('<p>' + inl(l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()).join(' · ')) + '</p>'); }
      else out.push('<p>' + inl(l) + '</p>');
    }
    cerrarLista();
    return out.join('');
  }
  async function groqLlamar(texto, op = {}) {
    const l = await groqModelos();
    const modelo = op.compleja ? l[0] : (l.includes('openai/gpt-oss-20b') ? 'openai/gpt-oss-20b' : l[l.length - 1]);
    const messages = [{role: 'system', content: IA.reglas() + '\nResponde en Markdown sencillo (negritas, listas).'},
      ...(op.historial || []).map(h => ({role: h.role === 'model' ? 'assistant' : 'user', content: limpiarVoz((h.parts || []).map(p => p.text || '').join('\n')).slice(0, 4000)})),
      {role: 'user', content: texto}];
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + groqClave()},
      body: JSON.stringify(Object.assign({model: modelo, messages, stream: true, max_tokens: op.max || 1500, temperature: 0.6}, /gpt-oss/.test(modelo) && !groqLlamar.sinEsfuerzo ? {reasoning_effort: op.compleja ? 'medium' : 'low'} : {}))});
    if (r.status === 400 && !groqLlamar.sinEsfuerzo) { groqLlamar.sinEsfuerzo = true; return groqLlamar(texto, op); }
    if (!r.ok) { if (r.status === 404) store.set('haci_groq_mod', null); throw new Error('Groq respondió ' + r.status); }
    const lector = r.body.getReader(), dec = new TextDecoder();
    let buf = '', out = '';
    for (;;) {
      const {done, value} = await lector.read(); if (done) break;
      buf += dec.decode(value, {stream: true});
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const linea = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!linea.startsWith('data:')) continue;
        const dato = linea.slice(5).trim(); if (dato === '[DONE]') continue;
        try { const j = JSON.parse(dato), c = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (c) { out += c; if (op.onText) op.onText(op.crudo ? out : (typeof SEGURIDAD !== 'undefined' && SEGURIDAD.limpiarSalida ? SEGURIDAD.limpiarSalida(mdAHtml(out)) : mdAHtml(out))); } } catch (e) {}
      }
    }
    if (op.crudo) { if (!out.trim()) throw new Error('Groq no respondió'); return out.trim(); }   // código de juegos: sin convertir
    out = mdAHtml(out).trim();
    if (!out) throw new Error('Groq no respondió');
    // La respuesta de Groq también pasa por el filtro de seguridad para niñas y niños
    if (typeof SEGURIDAD !== 'undefined' && SEGURIDAD.limpiarSalida) out = SEGURIDAD.limpiarSalida(out);
    return out;
  }
  // Usa Groq si hay clave (más rápido); si falla, Gemini; si tampoco, lanza error y Haci responde sin internet
  async function llamarMotor(texto, op) {
    // ctl.vivo = false cuando Aura ya respondió de otra forma: lo que llegue tarde no pisa la respuesta
    const ctl = op.ctl || {vivo: true};
    // Azure responde todo de una vez (sin ir escribiendo): se le da más plazo para el primer texto
    const r = await conPrimerTexto(llamarMotor0(texto, {...op, onText: t => { if (ctl.vivo && op.onText) op.onText(t); }}, ctl), hayAzure() ? Math.max(op.primero || 12000, 30000) : (op.primero || 12000), () => ctl.llego)
      .then(x => { motorDormidoHasta = 0; return x; }, e => { if (/tiempo|fetch|network|Failed|internet|503|502|500|429/i.test(String(e && e.message))) dormirMotor(); throw e; });
    if (!ctl.vivo) throw new Error('tarde');
    return r;
  }
  // falla si en «ms» no ha llegado ni el primer pedazo de la respuesta
  const conPrimerTexto = (pr, ms, llego) => new Promise((ok, no) => { const t = setTimeout(() => { if (!llego()) no(new Error('tiempo')); }, ms); pr.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
  async function llamarMotor0(texto, op, ctl) {
    let ultimo = '';
    const onText = t => { ultimo = t; ctl.llego = true; if (op.onText) op.onText(t); };
    // 🧠 cerebro de Azure (mientras la cuenta esté activa); si falla o caducó, siguen Groq y Gemini
    if (hayAzure()) {
      try { const t = await AZCEREBRO.responder(texto, {...op, ms: Math.min(op.ms || 45000, 28000)}); onText(t); return {t, motor: 'Azure'}; }
      catch (e) { ctl.llego = false; }
    }
    if (groqClave() && navigator.onLine !== false) {
      try { return {t: await conTiempo(groqLlamar(texto, {...op, onText}), op.ms), motor: 'Groq'}; }
      catch (e) { if (ultimo && e.message === 'tiempo') return {t: ultimo, motor: 'Groq'}; ultimo = ''; }
    }
    if (IA.conGemini() && IA.enLinea()) {
      const t = await conTiempo(IA.llamar([{text: texto}], {historial: op.historial, max: op.max, onText}), op.ms).catch(e => { if (ultimo) return ultimo; throw e; });
      return {t, motor: 'Gemini'};
    }
    throw new Error('sin motor');
  }

  // ---------- razonamiento ante tareas complejas ----------
  // 1) busca en varias bibliotecas a la vez (con tiempo límite), 2) razona por pasos con Gemini usando esas fuentes,
  // 3) si algo tarda o falla, responde con lo que encontró: Haci nunca se queda colgada.
  const conTiempo = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), ms))]);
  const esCompleja = q => q.length > 70 || /(explica|analiza|compara|por que|porque|como funciona|resuelve|paso a paso|diferencia|ventajas|desventajas|causas|consecuencias|ensayo|argumenta|demuestra|calcula|planea|organiza|ayudame a)/.test(norm(q));
  async function buscarFuentes(q, estado, op = {}) {
    const fuentes = [], n = norm(q);
    const tareas = [];
    // a) fichas de materias (sin internet)
    let mejorFicha = 0;
    try { (typeof tBuscarFichas === 'function' ? tBuscarFichas(q) : []).slice(0, 3).forEach(x => { mejorFicha = Math.max(mejorFicha, x.s || 0); fuentes.push({de: 'Ficha de ' + x.m.n, t: x.f[0] + ': ' + x.f[1]}); }); } catch (e) {}
    // a2) Saberes de Haci: léxico, refranes, historia, datos curiosos y guías (sin internet)
    try { if (typeof SABERES_BUSCAR === 'function') SABERES_BUSCAR(q, 4).forEach(x => fuentes.push({de: x.de, t: String(x.t).slice(0, 900)})); } catch (e) {}
    // b) lo guardado sin internet
    tareas.push(fichasGuardadas(q).then(h => { if (h) fuentes.push({de: 'Guardado en la tablet', t: limpiarVoz(h).slice(0, 1200)}); }).catch(() => {}));
    // c) calculadora (sin internet)
    const c = calcular(q); if (c) fuentes.push({de: 'Calculadora de Haci', t: c});
    // d) diccionario de inglés (sin internet)
    if (/(ingles|english|como se dice|que significa|traduce)/.test(n) && window.BIBLIO && typeof bibBuscarEn === 'function') {
      const w = (q.match(/["«]([^"»]+)["»]/) || [])[1] || q.trim().split(/\s+/).pop();
      const r = bibBuscarEn(w); if (r) fuentes.push({de: 'Diccionario de inglés', t: w + ' = ' + String(r.d[1]).replace(/\|/g, ', ')});
    }
    // h) bibliotecas comprimidas en el Drive de la estudiante (búsqueda en la nube, máximo 4 s)
    if (op.red !== false && navigator.onLine !== false && typeof TGOOGLE !== 'undefined' && TGOOGLE.lista()) {
      tareas.push(conTiempo(TGOOGLE.llamar('bib_buscar', {q: q.slice(0, 200), max: 3}), 4000).then(r => {
        (r.resultados || []).slice(0, 3).forEach(x => fuentes.push({de: 'Biblioteca en Drive: ' + x.titulo, t: String(x.t).slice(0, 1200)}));
      }).catch(() => {}));
    }
    if (op.red !== false && navigator.onLine !== false) {
      // e) Wikipedia en español (o en inglés si la pregunta está en inglés)
      const idioma = /\b(the|what|how|why|is|are)\b/i.test(q) ? 'en' : 'es';
      tareas.push(conTiempo(traer(`https://${idioma}.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=2&srsearch=` + encodeURIComponent(q.slice(0, 120))), 6000).then(async s => {
        for (const r of ((s.query && s.query.search) || []).slice(0, 2)) {
          try { const d = await conTiempo(traer(`https://${idioma}.wikipedia.org/api/rest_v1/page/summary/` + encodeURIComponent(r.title.replace(/ /g, '_'))), 5000); if (d.extract) fuentes.push({de: 'Wikipedia: ' + d.title, t: d.extract.slice(0, 1200)}); } catch (e) {}
        }
      }).catch(() => {}));
      // f) países del mundo (REST Countries)
      const pais = (q.match(/\b(?:de|en|sobre)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/) || [])[1];
      if (pais && /(capital|poblacion|pais|moneda|idioma|bandera|continente)/.test(n)) tareas.push(conTiempo(traer('https://restcountries.com/v3.1/translation/' + encodeURIComponent(pais) + '?fields=name,translations,capital,population,currencies,languages,region,subregion'), 6000).then(d => {
        const x = d && d[0]; if (!x) return;
        fuentes.push({de: 'REST Countries', t: `${(x.translations && x.translations.spa && x.translations.spa.common) || x.name.common}: capital ${(x.capital || []).join(', ')}; población ${x.population}; región ${x.region}/${x.subregion}; idiomas ${Object.values(x.languages || {}).join(', ')}; moneda ${Object.values(x.currencies || {}).map(c => c.name).join(', ')}`});
      }).catch(() => {}));
      // g) libros (Open Library)
      if (/(libro|autor|novela|escribio|obra)/.test(n)) tareas.push(conTiempo(traer('https://openlibrary.org/search.json?limit=3&q=' + encodeURIComponent(q.slice(0, 100))), 6000).then(d => {
        (d.docs || []).slice(0, 3).forEach(b => fuentes.push({de: 'Open Library', t: `${b.title} — ${(b.author_name || []).join(', ')} (${b.first_publish_year || 's. f.'})`}));
      }).catch(() => {}));
    }
    if (estado) estado.innerHTML = '<span class="muted">🔎 Buscando en las bibliotecas…</span>';
    // Si ya hay buenas fuentes locales (calculadora o ficha muy parecida), no se espera a internet más de 2,5 s
    const buenas = c || mejorFicha >= 6;
    await conTiempo(Promise.allSettled(tareas), buenas ? 1500 : (op.red === false ? 1200 : 3500)).catch(() => {});
    return fuentes.slice();
  }
  // Respuesta con lo que hay en la tablet (fichas, saberes, calculadora, diccionario, «Pregúntale»): sin esperar a internet
  async function respuestaLocal(q, fuentes) {
    const calc = fuentes.find(f => f.de === 'Calculadora de Haci');
    if (calc) return {html: `🧮 <b>${esc(calc.t)}</b>`, voz: calc.t.replace(/\*/g, ' por ').replace(/\//g, ' entre ')};
    // 📖 diccionario de 42.000 palabras (Wikcionario): «qué significa efímero», «definición de ubicuo»
    if (typeof LEXICO !== 'undefined') {
      const w = LEXICO.palabraPedida(q), d = w ? await LEXICO.buscar(w).catch(() => null) : null;
      if (d) return {html: LEXICO.html(d) + '<br><small class="muted">Diccionario de Haci (Wikcionario)</small>', voz: d.palabra + '. ' + d.def + (d.sin ? '. Sinónimos: ' + d.sin : ''), completa: true};
    }
    // 🧠 lo que Aura aprendió con Azure (u otro motor): se guarda para siempre y no necesita internet
    if (typeof AZCEREBRO !== 'undefined' && !/(como se dice|traduce|traducir)/.test(norm(q))) {
      const ap = await AZCEREBRO.recordar(q).catch(() => null);
      if (ap) return {html: ap.h + '<br><small class="muted">🧠 Lo aprendí ' + (/Azure/.test(ap.de) ? 'con Azure' : 'antes') + ' · sin internet</small>', voz: limpiarVoz(ap.h).slice(0, 900), completa: true};
    }
    // una ficha de materia que coincide muy bien gana (salvo que pida traducir una palabra)
    if (!/(como se dice|traduce|traducir|que significa|significado de|how do you say)/.test(norm(q)) && typeof tBuscarFichas === 'function') {
      const fx = (tBuscarFichas(q) || [])[0];
      if (fx && fx.s >= 6) return {html: `${fx.m.e || '📚'} <b>${esc(fx.f[0])}</b> <small class="muted">(${esc(fx.m.n)})</small><br>${esc(fx.f[1])}`, voz: fx.f[0] + '. ' + fx.f[1]};
    }
    if (/(ingl|english|como se dice|significa|traduc)/.test(norm(q))) await conTiempo(BIB.cargar(), 4000).catch(() => {});
    let r = null; try { r = OWL_CHAT(q); } catch (e) {}
    if (r && r.html && !r.noEntiende && !/No encontré|Puedo ayudarte con/.test(r.html)) return {html: r.html, voz: r.voz || r.html};
    const buenas = fuentes.filter(f => f.de !== 'Calculadora de Haci');
    if (buenas.length) return {html: `Esto encontré para ti 📚:<br>${buenas.slice(0, 3).map(f => `<b>${esc(f.de)}</b><br>${esc(f.t)}`).join('<br><br>')}`, voz: buenas[0].t.slice(0, 500)};
    return null;
  }
  function respuestaDeEmergencia(q) {
    return {html: 'Ups, algo se me enredó 😅, pero aquí sigo. Pregúntame de otra forma o di «abre tareas». Puedo ayudarte con inglés, tus materias, cálculos o abrir una sección.'};
  }
  async function pensar(q) {
    const d = pintar('<span class="muted">🔎 Buscando en las bibliotecas…</span>', 'ha');
    // 1) lo que sabe en la tablet: responde de una vez
    const locales = await buscarFuentes(q, d, {red: false});
    const local = await respuestaLocal(q, locales);
    const fijar0 = html => { d.innerHTML = html; chat[chat.length - 1].html = html; };
    if (local) {
      fijar0(local.html + (hayMotor() && !local.completa ? '<div class="muted haciMejora" style="margin-top:6px;font-size:.85em">✨ Buscando una explicación más completa…</div>' : ''));
      habla(local.voz);
      if (!hayMotor() || local.completa) return null;
      // 2) con internet, la mejora llega después y reemplaza la respuesta (si tarda o falla, se queda la de la tablet)
      mejorar(q, d, local).catch(() => {});
      return null;
    }
    // 3) no hay nada en la tablet: se espera a internet (con plazo)
    return pensarConMotor(q, d, locales);
  }
  async function mejorar(q, d, local) {
    const quitarAviso = () => { const a = d.querySelector('.haciMejora'); if (a) a.remove(); };
    try {
      const fuentes = await buscarFuentes(q, null);
      const html = await razonar(q, fuentes, null, {primero: 10000, total: esCompleja(q) ? 45000 : 25000});
      if (!html) return quitarAviso();
      d.innerHTML = html + '<br><small class="muted">✨ Respuesta ampliada</small>'; const e = chat.find(x => x.d === d); if (e) e.html = d.innerHTML;
      const c0 = $('#haciC'); if (c0) c0.scrollTop = 1e9;
    } catch (e) { quitarAviso(); }
  }
  // Groq o Gemini razonan con las fuentes; devuelve el HTML (d = burbuja donde va saliendo el texto, o null para hacerlo en silencio)
  async function razonar(q, fuentes, d, lim) {
    const compleja = esCompleja(q);
    const lista = fuentes.map((f, i) => `[${i + 1}] ${f.de}: ${f.t}`).join('\n');
    const pie = fuentes.length ? `<br><small class="muted">Fuentes: ${[...new Set(fuentes.map(f => f.de))].map(esc).join(' · ')}</small>` : '';
    const fijar = html => { d.innerHTML = html; chat[chat.length - 1].html = html; };
        const m = mem(), s = seccionActual();
        const contexto = `[Contexto para Haci — no lo repitas] Eres Haci, la compañera de estudio con avatar de aura de la app Aprende y Juega. Hablas cálida, cercana, alegre y paciente, como Aura: tuteas, animas y celebras los logros. Te diriges a ${nombre() || 'la estudiante'} por su nombre de vez en cuando. Estás en la pantalla «${s.t}». Secciones de la app: ${SECCIONES.map(x => x.t).join(', ')}. Eres también su profesora de inglés: si habla en inglés o pide practicar, responde en inglés sencillo, corrige con cariño y da la traducción breve. Lo que sabes de cómo aprende: ${m.resumen || 'aún poco'}. Temas frecuentes: ${temasTop(m).join(', ') || 'ninguno'}.
${compleja ? 'Es una tarea compleja. Razona así: 1) entiende qué se pide y divídelo en partes, 2) resuelve cada parte en orden mostrando los pasos importantes, 3) revisa que el resultado tenga sentido (comprueba cálculos, fechas y datos), 4) termina con la respuesta final clara bajo el título «Respuesta». Si faltan datos, di qué supones.' : 'Responde claro y breve.'}
Usa estas fuentes cuando sirvan y cítalas con [número]; si no alcanzan, usa tu conocimiento, pero no inventes datos, fechas, citas ni referencias; si no estás segura, dilo.
FUENTES:
${lista || '(ninguna)'}

Mensaje: ${q}`;
        const r0 = await llamarMotor(contexto, {historial, compleja, max: compleja ? 4000 : 1500, ms: lim.total, primero: lim.primero, onText: t => { if (!d) return; d.innerHTML = limpiarHtml(t); const c0 = $('#haciC'); if (c0) c0.scrollTop = 1e9; }});
        const html = limpiarHtml(r0.t);
        if (d) fijar(html + pie);
        cacheGuardar(q, html + pie);
        // lo que responde el cerebro de Azure queda aprendido para siempre (sirve cuando la cuenta caduque)
        if (r0.motor === 'Azure' && typeof AZCEREBRO !== 'undefined') AZCEREBRO.aprender(q, html + pie);
        historial.push({role: 'user', parts: [{text: q}]}, {role: 'model', parts: [{text: html}]}); historial = historial.slice(-16);
        const mm = mem(); mm.charlas++; guardar(mm);
        if (mm.charlas % 6 === 0) aprenderDeLaCharla();
        return html + (d ? '' : pie);
  }
  async function pensarConMotor(q, d, locales) {
    const fuentes = hayMotor() || navigator.onLine !== false ? await buscarFuentes(q, d) : locales;
    const lista = fuentes.map((f, i) => `[${i + 1}] ${f.de}: ${f.t}`).join('\n');
    const pie = fuentes.length ? `<br><small class="muted">Fuentes: ${[...new Set(fuentes.map(f => f.de))].map(esc).join(' · ')}</small>` : '';
    const fijar = html => { d.innerHTML = html; chat[chat.length - 1].html = html; };
    if (hayMotor()) {
      d.innerHTML = `<span class="muted">🧠 ${esCompleja(q) ? 'Razonando paso a paso…' : 'Pensando…'}</span>`;
      try { const html = await razonar(q, fuentes, d, {primero: 12000, total: esCompleja(q) ? 90000 : 45000}); if (html) { habla(html.split(/Respuesta/i).pop(), /\b(the|is|are|you|what|how|i)\b/i.test(q) ? 'en-US' : 'es-CO'); return null; } } catch (e) { /* sigue sin IA */ }
    }
    // Sin Gemini (o si tardó): calculadora, el «Pregúntale» de Aura y lo que encontró en las bibliotecas
    const calc = fuentes.find(f => f.de === 'Calculadora de Haci');
    if (calc) { fijar(`🧮 <b>${esc(calc.t)}</b>`); habla(calc.t.replace(/\*/g, ' por ').replace(/\//g, ' entre ')); return null; }
    if (/(ingl|english|como se dice|significa|traduc)/.test(norm(q))) await conTiempo(BIB.cargar(), 5000).catch(() => {});
    let r = null; try { r = OWL_CHAT(q); } catch (e) {}
    if (r && r.html && !r.noEntiende && !/No encontré|Puedo ayudarte con/.test(r.html)) { fijar(r.html); habla(r.voz || r.html); return null; }
    if (fuentes.length) {
      fijar(`Esto encontré para ti 📚:<br>${fuentes.slice(0, 4).map(f => `<b>${esc(f.de)}</b><br>${esc(f.t)}`).join('<br><br>')}${hayMotor() ? '' : '<br><br><small class="muted">Con la clave de Gemini, de Groq o el cerebro de Azure puedo razonarlo contigo paso a paso.</small>'}`);
      habla(fuentes[0].t);
      return null;
    }
    const html = 'Hmm, eso no lo tengo sin internet 🤔. Puedo ayudarte con inglés («¿cómo se dice mariposa?»), tus materias («¿qué es la fotosíntesis?»), cálculos («cuánto es 15% de 80000»), abrir secciones («abre ajedrez») o tu plan de hoy. Con internet y la clave de Gemini puedo responder todo lo demás.';
    fijar(html); habla(html);
    return null;
  }

  // ---------- calculadora de Haci (sin internet y sin eval) ----------
  function calcular(q) {
    let t = String(q).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/cuanto es|cuanto da|calcula|resultado de|\?|¿|=/g, ' ').trim();
    const pct = t.match(/(\d+(?:[.,]\d+)?)\s*(?:%|por ciento)\s*de\s*(\d+(?:[.,]\d+)?)/);
    if (pct) { const a = +pct[1].replace(',', '.'), b = +pct[2].replace(',', '.'); return `${a}% de ${b} = ${+(a * b / 100).toFixed(6)}`; }
    t = t.replace(/\bpor\b|x(?=\s*\d)/g, '*').replace(/\bentre\b|dividido( por)?/g, '/').replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '-').replace(/elevado a|a la/g, '^').replace(/raiz( cuadrada)?( de)?/g, 'sqrt').replace(/(\d),(\d{1,2})\b/g, '$1.$2').replace(/(\d)\.(\d{3})\b/g, '$1$2');
    if (!/^[\d\s+\-*/^().a-z]+$/.test(t) || !/\d/.test(t) || !/[+\-*/^]|sqrt|sin|cos|tan|log|ln/.test(t)) return null;
    let i = 0; const s = t.replace(/\s+/g, '');
    const fns = {sqrt: Math.sqrt, sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180), tan: x => Math.tan(x * Math.PI / 180), log: Math.log10, ln: Math.log};
    const num = () => { const m = s.slice(i).match(/^(\d+(\.\d+)?|pi)/); if (!m) throw 0; i += m[0].length; return m[0] === 'pi' ? Math.PI : +m[0]; };
    function prim() {
      if (s[i] === '-') { i++; return -prim(); }
      for (const f in fns) if (s.startsWith(f, i)) { i += f.length; return fns[f](prim()); }
      if (s[i] === '(') { i++; const v = suma(); if (s[i] !== ')') throw 0; i++; return v; }
      return num();
    }
    const pot = () => { const b = prim(); if (s[i] === '^') { i++; return Math.pow(b, pot()); } return b; };
    function prod() { let v = pot(); while (s[i] === '*' || s[i] === '/') { const o = s[i++]; const w = pot(); v = o === '*' ? v * w : v / w; } return v; }
    function suma() { let v = prod(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const w = prod(); v = o === '+' ? v + w : v - w; } return v; }
    try { const v = suma(); if (i !== s.length || !isFinite(v)) return null; return `${s} = ${+v.toFixed(8)}`; } catch (e) { return null; }
  }
  const tTemaDe = q => { try { const f = typeof tBuscarFichas === 'function' ? tBuscarFichas(q) : []; return f.length ? f[0].m.n : ''; } catch (e) { return ''; } };

  // Con Gemini, Haci resume cómo aprende la estudiante (sin datos personales) para adaptarse
  async function aprenderDeLaCharla() {
    try {
      const m = mem();
      const j = await IA.json(`Eres Haci, tutora. Con esta conversación reciente y lo que ya sabías, escribe un resumen corto (máximo 500 caracteres) de cómo aprende la estudiante: temas que le interesan, lo que domina, lo que le cuesta y cómo le gusta que le expliquen. NO incluyas datos personales (dirección, colegio, teléfonos, nombres de terceros). Lo que ya sabías: «${m.resumen}». Conversación: ${historial.slice(-12).map(h => h.role + ': ' + limpiarVoz(h.parts[0].text).slice(0, 300)).join(' | ')}. Responde SOLO JSON: {"resumen":"...","temas":["..."]}`, {max: 700});
      if (j && j.resumen) {
        const mm = mem(); mm.resumen = String(j.resumen).slice(0, 600);
        (j.temas || []).slice(0, 6).forEach(t => { const k = String(t).slice(0, 40); mm.temas[k] = (mm.temas[k] || 0) + 1; });
        guardar(mm); sincronizar();
      }
    } catch (e) {}
  }
  async function sincronizar(forzar) {
    if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) return;
    const m = mem(); if (!forzar && Date.now() - (m.sync || 0) < 6 * 3600e3) return;
    try { await TGOOGLE.llamar('haci_memoria', {perfil: nombre() || 'estudiante', memoria: m}); const mm = mem(); mm.sync = Date.now(); guardar(mm); } catch (e) {}
  }
  async function recuperarDeDrive() {
    if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) return toast('Primero conecta Google en Tareas con Aura → ☁️ Google');
    try {
      const r = await TGOOGLE.llamar('haci_memoria_leer', {perfil: nombre() || 'estudiante'});
      if (r.memoria && r.memoria.creada) { PERFIL.set('haci_mem', r.memoria); toast('Haci recuperó su memoria desde Drive 🧠'); }
      else toast('No hay memoria guardada en Drive todavía');
    } catch (e) { toast(e.message); }
  }

  function queSabes() {
    const m = mem();
    const html = `<b>🧠 Lo que he aprendido contigo</b><br>
      ${m.resumen ? esc(m.resumen) + '<br>' : ''}
      • Días que hemos estudiado: <b>${m.dias.length}</b><br>
      • Respuestas bien: <b>${m.aciertos}</b> · por repasar: <b>${m.fallos}</b><br>
      • Inglés: <b>${m.ingles.aprendidas}</b> palabras aprendidas · nivel <b>${nivelIngles(m.ingles.aprendidas)}</b><br>
      ${temasTop(m).length ? '• Temas que más vemos: ' + temasTop(m).map(esc).join(', ') + '<br>' : ''}
      ${m.errores.length ? '• Para repasar: ' + [...new Set(m.errores.slice(0, 5).map(e => e.q))].map(esc).join(', ') : ''}
      <br><small class="muted">Solo guardo cómo aprendes, nunca datos personales.</small>`;
    pintar(html, 'ha'); habla(`Esto es lo que he aprendido contigo. Llevamos ${m.dias.length} días y ya sabes ${m.ingles.aprendidas} palabras en inglés.`);
  }
  function ayudaPantalla(problema) {
    const s = seccionActual();
    const html = `${problema ? 'Tranquila, lo resolvemos juntas 💜. ' : ''}Estás en <b>${esc(s.e || '')} ${esc(s.t)}</b>${s.d ? ': ' + esc(s.d) : ''}.<br>
      ${problema ? 'Prueba esto: 1) toca <b>Volver</b> arriba a la izquierda, 2) entra otra vez, 3) si sigue igual, toca <b>Recargar</b>.' : 'Dime qué quieres hacer aquí y te guío paso a paso.'}
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm" onclick="HACI.cerrar();go('home')">🏠 Ir al inicio</button><button class="sec sm" onclick="location.reload()">🔄 Recargar</button></div>`;
    pintar(html, 'ha'); habla(limpiarVoz(html).split('Ir al inicio')[0]);
    return null;
  }

  // ---------- plan del día ----------
  async function plan() {
    const p = await palabrasDeHoy(5), m = mem();
    const est = typeof tEst === 'function' ? tEst() : {};
    const mats = TAR_MATERIAS.filter(x => est.nivel === 'uni' ? true : x.nivel !== 'uni');
    const mat = mats[diaN() % mats.length], ficha = mat.fichas[diaN() % mat.fichas.length];
    const pend = typeof tTareas === 'function' ? tTareas().filter(t => t.estado !== 'lista') : [];
    const html = `<b>📅 Tu plan de hoy</b><br>
      1. 🇬🇧 Inglés: <b>${p.nuevas.length}</b> palabras nuevas${p.repaso.length ? ` y <b>${p.repaso.length}</b> de repaso` : ''}.<br>
      2. ${mat.e} Ficha del día de <b>${esc(mat.n)}</b>: «${esc(ficha[0])}».<br>
      3. ${pend.length ? `📚 Avanzar en tu tarea: «${esc(pend[0].titulo)}».` : '🧩 Un reto mental o un juego para descansar.'}<br>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm" onclick="HACI.cerrar();HACI.clase()">Empezar inglés</button><button class="sec sm" id="hFicha">Ver la ficha</button></div>`;
    pintar(html, 'ha').querySelector('#hFicha').onclick = () => { pintar(`<b>${mat.e} ${esc(ficha[0])}</b><br>${esc(ficha[1])}`, 'ha'); habla(ficha[0] + '. ' + ficha[1]); registrar('ficha', {tema: mat.n}); };
    habla(`Tu plan de hoy: ${p.nuevas.length} palabras nuevas en inglés, la ficha de ${mat.n} y ${pend.length ? 'avanzar en tu tarea' : 'un reto para descansar'}.`);
  }
  async function revisarAviso() {
    if (!elB || !PERFIL.actual()) return;
    const m = mem();
    if (!m.dias.includes(hoy())) elB.classList.add('aviso');
    sincronizar();
  }

  // ---------- clase de inglés (pantalla completa) ----------
  async function clase() {
    if (typeof tLimpiar === 'function') tLimpiar(); else { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } }
    if (history.state !== 'haciIngles') history.pushState('haciIngles', '');
    $('#title').textContent = 'Inglés con Haci'; $('#back').style.display = 'inline-block';
    view.innerHTML = '<div class="card">Cargando tu clase…</div>';
    let p;
    try { p = await palabrasDeHoy(5); } catch (e) { view.innerHTML = '<div class="card">No pude abrir la biblioteca de inglés.</div>'; return; }
    const m = mem(), B = window.BIBLIO;
    view.innerHTML = `<div class="card" style="background:linear-gradient(135deg,#EEE9FF,#E0FAFF)"><div class="row" style="flex-wrap:nowrap;gap:10px">${AV('haciAv')}
      <div><b>Hi${nombre() ? ', ' + esc(nombre()) : ''}! I'm Haci, your English teacher.</b><br><small class="muted">Nivel ${esc(nivelIngles(m.ingles.aprendidas))} · ${m.ingles.aprendidas} palabras aprendidas</small></div></div></div>
      <div class="grid">
        <button class="tile" id="ciPal"><span class="em" style="background:#DCEFFF">🃏</span>Palabras de hoy<small>${p.nuevas.length} nuevas · ${p.repaso.length} repaso</small></button>
        <button class="tile" id="ciEsc"><span class="em" style="background:#FFF1CC">👂</span>Escucha y elige<small>Entrena el oído</small></button>
        <button class="tile" id="ciDi"><span class="em" style="background:#DDF5E8">🎤</span>Dilo en voz alta<small>Pronunciación</small></button>
        <button class="tile" id="ciCon"><span class="em" style="background:#FFDDEE">💬</span>Conversa con Haci<small>${IA.lista() || groqClave() ? 'En inglés, con correcciones' : 'Necesita la clave de Gemini o Groq'}</small></button>
        <button class="tile" onclick="go('bibingles')"><span class="em" style="background:#E9E1FF">📚</span>Biblioteca de inglés<small>Gramática y diccionario</small></button>
        <button class="tile" id="ciTri"><span class="em" style="background:#FFE3D8">🏆</span>Trivia en inglés<small>Preguntas reales (internet)</small></button>
      </div><div id="ciR"></div>`;
    const R0 = $('#ciR');
    $('#ciPal').onclick = () => tarjetas([...p.repaso, ...p.nuevas], R0);
    $('#ciEsc').onclick = () => escucha(R0);
    $('#ciDi').onclick = () => pronuncia([...p.nuevas, ...p.repaso, ...Object.keys(m.ingles.palabras)].slice(0, 10), R0);
    $('#ciCon').onclick = () => { abrir(); pintar("Let's talk! 💬 Write or say something in English. I'll help you and correct you kindly.", 'ha'); habla("Let's talk! Write or say something in English.", 'en-US'); };
    $('#ciTri').onclick = () => trivia(R0);
    cleanup = () => stopSpeak();
    habla(`Hi${nombre() ? ' ' + nombre() : ''}! Let's learn English.`, 'en-US');
    if (!B) return;
  }
  function tarjetas(lista, cont) {
    const B = window.BIBLIO;
    if (!lista.length) { cont.innerHTML = '<div class="card">🎉 ¡Hoy ya repasaste todo! Vuelve mañana por palabras nuevas.</div>'; return; }
    let i = 0, ver = false;
    const m0 = mem(); m0.ingles.ultimaNueva = hoy(); guardar(m0);
    const pinta = () => {
      if (i >= lista.length) { cont.innerHTML = `<div class="card">🌟 ¡Terminaste las palabras de hoy! ${esc(nivelIngles(mem().ingles.aprendidas))}.</div>`; habla('Great job! You finished today’s words.', 'en-US'); stars(2); return; }
      const w = lista[i], d = B.en[w] || ['', '', '', []], fr = (d[3] || []).map(k => B.fr[k]).filter(Boolean)[0];
      cont.innerHTML = `<div class="card" style="text-align:center"><small class="muted">${i + 1} de ${lista.length}</small>
        <div style="font-size:38px;font-weight:700;margin:8px 0">${esc(w)}</div><div class="muted">${esc(d[0] || '')}</div>
        <button class="sec sm" id="tjV">🔊 Escuchar</button>
        ${ver ? `<div class="owlm" style="margin-top:10px"><b>${esc(String(d[1]).split('|').slice(0, 3).join(', '))}</b>${fr ? `<br><i>${esc(fr[0])}</i><br><small class="muted">${esc(fr[1])}</small>` : ''}</div>
          <div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="sec" id="tjNo">🔁 Repasar</button><button id="tjSi">✅ La sabía</button></div>`
        : '<button id="tjMostrar" style="margin-top:10px;width:100%">¿Qué significa? Toca para ver</button>'}</div>`;
      $('#tjV').onclick = () => habla(w + (fr ? '. ' + fr[0] : ''), 'en-US');
      if (!ver) { $('#tjMostrar').onclick = () => { ver = true; pinta(); habla(w, 'en-US'); }; habla(w, 'en-US'); }
      else { $('#tjSi').onclick = () => { calificar(w, true); i++; ver = false; pinta(); }; $('#tjNo').onclick = () => { calificar(w, false); i++; ver = false; pinta(); }; }
    };
    pinta();
  }
  function opcionesDe(w) {
    const B = window.BIBLIO, ok = String(B.en[w][1]).split('|')[0];
    const otros = new Set([ok]);
    while (otros.size < 4) { const x = B._lista[Math.floor(Math.random() * 600)]; const t = B.en[x] && String(B.en[x][1]).split('|')[0]; if (t) otros.add(t); }
    return {ok, ops: [...otros].sort(() => Math.random() - .5)};
  }
  function escucha(cont) {
    const B = window.BIBLIO, m = mem();
    const base = Object.keys(m.ingles.palabras).concat(B._lista.slice(20, 400).filter(w => /^[a-z]{3,}$/.test(w)));
    let n = 0, bien = 0;
    const ronda = () => {
      if (n >= 8) { cont.innerHTML = `<div class="card">👂 ${bien} de 8. ${bien >= 6 ? '¡Excelente oído! 🌟' : '¡Sigue practicando!'}</div>`; stars(bien >= 6 ? 2 : 1); return; }
      const w = base[Math.floor(Math.random() * base.length)]; if (!B.en[w]) return ronda();
      const {ok, ops} = opcionesDe(w);
      cont.innerHTML = `<div class="card"><b>👂 Escucha y elige qué significa</b> <small class="muted">(${n + 1}/8)</small><br><button class="sec" id="esO" style="margin:8px 0">🔊 Otra vez</button><div class="opts">${ops.map(o => `<button class="sec" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="esM" class="muted"></div></div>`;
      $('#esO').onclick = () => habla(w, 'en-US'); habla(w, 'en-US');
      cont.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const si = b.dataset.o === ok; if (si) bien++;
        b.style.background = si ? '#C9F2DA' : '#FFD6D6';
        $('#esM').innerHTML = (si ? '✅ ¡Bien! ' : '❌ Era: <b>' + esc(ok) + '</b>. ') + `«${esc(w)}»`;
        calificar(w, si); n++; setTimeout(ronda, 1300);
      });
    };
    ronda();
  }
  function pronuncia(lista, cont) {
    if (typeof escucharEn !== 'function' || !(window.Android && Android.canListen && Android.canListen())) { cont.innerHTML = '<div class="card">Este equipo no permite usar el micrófono aquí.</div>'; return; }
    const B = window.BIBLIO;
    if (!lista.length) lista = B._lista.slice(30, 60).filter(w => /^[a-z]{3,}$/.test(w));
    let i = 0;
    const pinta = (msg = '') => {
      const w = lista[i % lista.length];
      cont.innerHTML = `<div class="card" style="text-align:center"><b>🎤 Di esta palabra en inglés</b><div style="font-size:36px;font-weight:700;margin:8px">${esc(w)}</div>
        <div class="row" style="justify-content:center;gap:8px"><button class="sec" id="prE">🔊 Escuchar</button><button id="prD">🎤 Decirla</button>${typeof AZURE !== 'undefined' && AZURE.usable() ? '<button id="prAz">🎯 Calificar (Azure)</button>' : ''}<button class="sec" id="prS">▶ Siguiente</button></div><div id="prM" style="margin-top:8px">${msg}</div></div>`;
      $('#prE').onclick = () => habla(w, 'en-US');
      $('#prS').onclick = () => { i++; pinta(); };
      const az = $('#prAz'); if (az) az.onclick = async () => { const M = $('#prM'); try { const r = await AZURE.evaluar(w, M); calificar(w, r.total >= 70); } catch (e) { M.textContent = '😕 ' + e.message; } };
      $('#prD').onclick = () => {
        $('#prM').textContent = '👂 Te escucho…';
        escucharEn(l => {
          const oyo = (l || []).map(x => normEn ? normEn(x) : x.toLowerCase());
          const bien = oyo.some(x => x === w || x.split(' ').includes(w));
          calificar(w, bien);
          pinta(bien ? '✅ ¡Perfect! Se entendió muy bien.' : `🔁 Escuché «${esc((l || [])[0] || '…')}». Escúchala y prueba otra vez.`);
          if (bien) { habla('Perfect!', 'en-US'); stars(1); }
        }, e => pinta('😕 ' + esc(e)), 'en-US');
      };
    };
    pinta();
  }

  // ---------- bibliotecas gratuitas que Haci busca y guarda ----------
  const DB = {
    _db: null,
    abrir() { return this._db || (this._db = new Promise((ok, no) => { const r = indexedDB.open('haci', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('items')) d.createObjectStore('items', {keyPath: 'id'}); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
    async put(x) { const d = await this.abrir(); return new Promise((ok, no) => { const t = d.transaction('items', 'readwrite'); t.objectStore('items').put(x); t.oncomplete = ok; t.onerror = () => no(t.error); }); },
    async todos() { const d = await this.abrir(); return new Promise(ok => { const r = d.transaction('items').objectStore('items').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); },
    async get(id) { const d = await this.abrir(); return new Promise(ok => { const r = d.transaction('items').objectStore('items').get(id); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); }
  };
  // Trae una dirección de internet directamente desde el equipo
  async function traer(url, comoTexto) {
    try {
      const r = await fetch(url, {mode: 'cors'});
      if (r.ok) return comoTexto ? r.text() : r.json();
    } catch (e) {}
    throw new Error('No se pudo descargar. Revisa el internet e intenta de nuevo.');
  }
  async function fichasGuardadas(q) {
    try {
      const ws = norm(q).split(/\s+/).filter(w => w.length > 3);
      if (!ws.length) return null;
      const items = (await DB.todos()).filter(x => x.tipo === 'wiki');
      const it = items.find(x => ws.some(w => norm(x.titulo).includes(w)));
      return it ? `<b>📚 ${esc(it.titulo)}</b> <small class="muted">(guardado de Wikipedia)</small><br>${esc(it.texto)}` : null;
    } catch (e) { return null; }
  }
  // Compresión gzip con las herramientas del navegador (si no existen, se guarda sin comprimir)
  const puedeComprimir = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  const aB64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const deB64 = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  async function comprimir(txt) { return new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); }
  async function descomprimir(bytes) { return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
  async function subirBibliotecas(est) {
    if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) throw new Error('Primero conecta Google en Tareas con Aura → ☁️ Google');
    const items = await DB.todos(); if (!items.length) throw new Error('Aún no hay bibliotecas guardadas en este equipo');
    const MAX = 4 * 1024 * 1024, gz = puedeComprimir(), paquetes = [];
    for (const tipo of ['wiki', 'libro', 'dic']) {
      let grupo = [], tam = 0, n = 1;
      for (const it of items.filter(x => x.tipo === tipo)) {
        const t = JSON.stringify(it).length;
        if (grupo.length && tam + t > MAX) { paquetes.push({tipo, n: n++, items: grupo}); grupo = []; tam = 0; }
        grupo.push(it); tam += t;
      }
      if (grupo.length) paquetes.push({tipo, n, items: grupo});
    }
    let i = 0;
    for (const p of paquetes) {
      i++; est(`⏳ Subiendo paquete ${i} de ${paquetes.length}…`);
      const txt = JSON.stringify({v: 1, tipo: p.tipo, items: p.items});
      const nombre = `haci-${p.tipo}-${p.n}.json${gz ? '.gz' : ''}`;
      const b64 = gz ? aB64(await comprimir(txt)) : aB64(new TextEncoder().encode(txt));
      await TGOOGLE.llamar('bib_subir', {nombre, b64});
    }
    est(`✅ ${items.length} elementos guardados en Drive en ${paquetes.length} paquete${paquetes.length > 1 ? 's' : ''}${gz ? ' comprimidos' : ''}.`);
    toast('Bibliotecas guardadas en Drive ☁️');
  }
  async function traerBibliotecas(est) {
    if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) throw new Error('Primero conecta Google en Tareas con Aura → ☁️ Google');
    est('⏳ Buscando bibliotecas en Drive…');
    const lista = ((await TGOOGLE.llamar('bib_lista', {})).archivos || []).filter(a => /\.json(\.gz)?$/i.test(a.nombre));
    if (!lista.length) { est('No hay bibliotecas en Drive todavía.'); return; }
    let total = 0, i = 0;
    for (const a of lista) {
      i++; est(`⏳ Trayendo ${esc(a.nombre)} (${i} de ${lista.length})…`);
      const r = await TGOOGLE.llamar('bib_bajar', {nombre: a.nombre});
      const bytes = deB64(r.b64);
      const txt = /\.gz$/i.test(a.nombre) ? (puedeComprimir() ? await descomprimir(bytes) : null) : new TextDecoder().decode(bytes);
      if (txt === null) continue;
      let paq; try { paq = JSON.parse(txt); } catch (e) { continue; }
      for (const it of (paq.items || [])) if (it && it.id && it.tipo && it.titulo) { await DB.put(it); total++; }
    }
    est(`✅ Listo: ${total} elementos traídos desde Drive.`);
    toast('Bibliotecas traídas desde Drive 📥');
    setTimeout(bibliotecas, 1200);
  }
  async function bibliotecas() {
    if (typeof tLimpiar === 'function') tLimpiar();
    if (history.state !== 'haciBib') history.pushState('haciBib', '');
    $('#title').textContent = 'Bibliotecas de Haci'; $('#back').style.display = 'inline-block';
    const guardados = await DB.todos().catch(() => []);
    view.innerHTML = `<div class="card"><div class="row" style="flex-wrap:nowrap;gap:10px">${AV('haciAv')}<div>Busco contenido <b>gratuito</b> en bibliotecas abiertas y lo guardo en la tablet para usarlo <b>sin internet</b>.</div></div></div>
      <div class="card"><b>📖 Enciclopedia (Wikipedia en español)</b><div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:6px"><input id="bwQ" placeholder="Ej.: sistema solar"><button id="bwB">🔎</button></div><div id="bwR"></div></div>
      <div class="card"><b>📚 Libros clásicos gratis (Proyecto Gutenberg)</b><div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:6px"><input id="bgQ" placeholder="Ej.: cuentos, Andersen, Quijote"><select id="bgL" style="width:auto"><option value="es">Español</option><option value="en">Inglés</option></select><button id="bgB">🔎</button></div><div id="bgR"></div></div>
      <div class="card"><b>🔤 Diccionario de inglés en línea</b> <small class="muted">(para palabras que no están en la biblioteca)</small><div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:6px"><input id="bdQ" placeholder="Ej.: rainbow"><button id="bdB">🔎</button></div><div id="bdR"></div></div>
      <div class="card"><b>☁️ Mis bibliotecas en Drive</b><p class="muted" style="margin:4px 0">Guarda comprimido lo que descargaste en el Drive de la estudiante y tráelo a cualquier equipo. Haci también busca ahí cuando le preguntas.</p>
        <div class="row" style="gap:6px"><button class="sm" id="bdSub">☁️ Guardar mis bibliotecas en Drive</button><button class="sec sm" id="bdBaj">📥 Traer bibliotecas desde Drive</button></div><div id="bdEst" class="muted" style="margin-top:6px"></div></div>
      <div class="card"><b>💾 Guardado sin internet (${guardados.length})</b><div id="bsL">${guardados.length ? guardados.sort((a, b) => b.fecha - a.fecha).map(x => `<button class="sec" style="width:100%;text-align:left;margin:4px 0" data-id="${esc(x.id)}">${x.tipo === 'libro' ? '📚' : x.tipo === 'dic' ? '🔤' : '📖'} ${esc(x.titulo)}</button>`).join('') : '<p class="muted">Aún no hay nada guardado.</p>'}</div></div>
      <div class="card muted" style="font-size:13px">Fuentes libres: Wikipedia (CC BY-SA), Proyecto Gutenberg (dominio público), Free Dictionary API, Open Trivia DB (CC BY-SA). Haci solo guarda contenido para leer y estudiar; la app se mejora con las actualizaciones.</div>`;
    const cargando = el => { el.innerHTML = '<p class="muted">Buscando…</p>'; };
    $('#bwB').onclick = async () => {
      const q = $('#bwQ').value.trim(), R0 = $('#bwR'); if (!q) return; cargando(R0);
      try {
        const s = await traer('https://es.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=5&srsearch=' + encodeURIComponent(q));
        const res = (s.query && s.query.search) || [];
        R0.innerHTML = res.length ? res.map(r => `<button class="sec" style="width:100%;text-align:left;margin:4px 0" data-t="${esc(r.title)}">${esc(r.title)}</button>`).join('') : '<p class="muted">No encontré resultados.</p>';
        R0.querySelectorAll('[data-t]').forEach(b => b.onclick = async () => {
          cargando(R0);
          try {
            const d = await traer('https://es.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(b.dataset.t.replace(/ /g, '_')));
            const texto = d.extract || '';
            R0.innerHTML = `<div class="owlm" style="background:#fff;border:2px solid #E9E1FF;margin-top:6px"><b>${esc(d.title)}</b><p>${esc(texto)}</p><small class="muted">Fuente: Wikipedia</small><div class="row" style="gap:6px;margin-top:6px"><button class="sm" id="bwG">💾 Guardar sin internet</button><button class="sec sm" id="bwL">🔊 Leer</button></div></div>`;
            $('#bwL').onclick = () => habla(texto);
            $('#bwG').onclick = async () => { await DB.put({id: 'wiki:' + d.title, tipo: 'wiki', titulo: d.title, texto, fecha: Date.now()}); registrar('lectura', {tema: d.title}); toast('Guardado. Haci lo usará sin internet 💾'); };
          } catch (e) { R0.innerHTML = '<p>😕 ' + esc(e.message) + '</p>'; }
        });
      } catch (e) { R0.innerHTML = '<p>😕 ' + esc(e.message) + '</p>'; }
    };
    $('#bgB').onclick = async () => {
      const q = $('#bgQ').value.trim(), R0 = $('#bgR'); if (!q) return; cargando(R0);
      try {
        const d = await traer('https://gutendex.com/books/?languages=' + $('#bgL').value + '&search=' + encodeURIComponent(q));
        const libros = (d.results || []).slice(0, 8);
        R0.innerHTML = libros.length ? libros.map(l => {
          const txt = Object.entries(l.formats || {}).find(([k]) => k.startsWith('text/plain'));
          return `<div style="margin:6px 0"><b>${esc(l.title)}</b><br><small class="muted">${esc((l.authors || []).map(a => a.name).join(', '))}</small><br>${txt ? `<button class="sm" data-u="${esc(txt[1])}" data-t="${esc(l.title)}">💾 Descargar para leer</button>` : '<small class="muted">Sin versión de texto</small>'}</div>`;
        }).join('') : '<p class="muted">No encontré libros con esa búsqueda.</p>';
        R0.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => {
          b.disabled = true; b.textContent = '⏳ Descargando…';
          try {
            let t = await traer(b.dataset.u, true);
            t = String(t).replace(/\r/g, '');
            const ini = t.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i), fin = t.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
            if (ini >= 0) t = t.slice(t.indexOf('\n', ini) + 1, fin > ini ? fin : undefined);
            await DB.put({id: 'libro:' + b.dataset.u, tipo: 'libro', titulo: b.dataset.t, texto: t.trim().slice(0, 1500000), fecha: Date.now()});
            b.textContent = '✅ Guardado'; toast('Libro guardado para leer sin internet 📚');
          } catch (e) { b.disabled = false; b.textContent = '💾 Descargar para leer'; toast(e.message); }
        });
      } catch (e) { R0.innerHTML = '<p>😕 ' + esc(e.message) + '</p>'; }
    };
    $('#bdB').onclick = async () => {
      const q = $('#bdQ').value.trim().toLowerCase(), R0 = $('#bdR'); if (!q) return; cargando(R0);
      try {
        const d = await traer('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q));
        const e = d[0] || {}, fon = (e.phonetics || []).find(p => p.text) || {};
        const defs = (e.meanings || []).slice(0, 3).map(mm => `<li><i>${esc(mm.partOfSpeech)}</i>: ${esc((mm.definitions[0] || {}).definition || '')}${(mm.definitions[0] || {}).example ? `<br><small>“${esc(mm.definitions[0].example)}”</small>` : ''}</li>`).join('');
        R0.innerHTML = `<div class="owlm" style="background:#fff;border:2px solid #E9E1FF;margin-top:6px"><b>${esc(e.word || q)}</b> <span class="muted">${esc(fon.text || '')}</span> <button class="sec sm" id="bdV">🔊</button><ul>${defs}</ul><button class="sm" id="bdG">💾 Guardar</button></div>`;
        $('#bdV').onclick = () => habla(q, 'en-US');
        $('#bdG').onclick = async () => { await DB.put({id: 'dic:' + q, tipo: 'dic', titulo: q, texto: R0.innerText, fecha: Date.now()}); toast('Guardado 💾'); };
      } catch (e) { R0.innerHTML = '<p>😕 No encontré esa palabra.</p>'; }
    };
    view.querySelectorAll('#bsL [data-id]').forEach(b => b.onclick = () => leer(b.dataset.id));
    const est = t => { const e = $('#bdEst'); if (e) e.innerHTML = t; };
    $('#bdSub').onclick = async e => { const b = e.target; b.disabled = true; try { await subirBibliotecas(est); } catch (x) { est('😕 ' + esc(x.message)); } finally { b.disabled = false; } };
    $('#bdBaj').onclick = async e => { const b = e.target; b.disabled = true; try { await traerBibliotecas(est); } catch (x) { est('😕 ' + esc(x.message)); } finally { b.disabled = false; } };
  }
  async function leer(id) {
    const x = await DB.get(id); if (!x) return;
    if (history.state !== 'haciLeer') history.pushState('haciLeer', '');
    $('#title').textContent = x.titulo;
    const pag = store.get('haci_pag_' + id, 0), TAM = 3000, total = Math.max(1, Math.ceil(x.texto.length / TAM));
    let p = Math.min(pag, total - 1), letra = store.get('haci_letra', 18);
    const pinta = () => {
      const trozo = x.texto.slice(p * TAM, (p + 1) * TAM);
      view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(x.titulo)}</b><button class="sec sm" onclick="HACI.bibliotecas()">← Bibliotecas</button></div>
        <div class="row" style="gap:6px;margin:6px 0"><button class="sec sm" id="lA">A−</button><button class="sec sm" id="lB">A+</button><button class="sec sm" id="lV">🔊 Leer en voz</button><span class="muted">Página ${p + 1} de ${total}</span></div>
        <div style="font-size:${letra}px;line-height:1.6;white-space:pre-wrap">${esc(trozo)}</div>
        <div class="row" style="justify-content:space-between;margin-top:10px"><button class="sec" id="lP" ${p ? '' : 'disabled'}>◀ Anterior</button><button id="lS" ${p < total - 1 ? '' : 'disabled'}>Siguiente ▶</button></div></div>`;
      $('#lA').onclick = () => { letra = Math.max(14, letra - 2); store.set('haci_letra', letra); pinta(); };
      $('#lB').onclick = () => { letra = Math.min(30, letra + 2); store.set('haci_letra', letra); pinta(); };
      $('#lV').onclick = () => habla(trozo.slice(0, 3000), /[áéíóúñ¿¡]/i.test(trozo) ? 'es-CO' : 'en-US');
      $('#lP').onclick = () => { p--; store.set('haci_pag_' + id, p); pinta(); scrollTo(0, 0); };
      $('#lS').onclick = () => { p++; store.set('haci_pag_' + id, p); pinta(); scrollTo(0, 0); registrar('lectura', {tema: x.titulo}); };
    };
    pinta(); cleanup = () => stopSpeak();
  }
  async function trivia(cont) {
    cont.innerHTML = '<div class="card">Buscando preguntas…</div>';
    try {
      const d = await traer('https://opentdb.com/api.php?amount=6&type=multiple&difficulty=easy&category=' + [9, 17, 22, 27][Math.floor(Math.random() * 4)]);
      const dec = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
      const ps = (d.results || []).map(q => ({p: dec(q.question), ok: dec(q.correct_answer), ops: [...q.incorrect_answers.map(dec), dec(q.correct_answer)].sort(() => Math.random() - .5)}));
      if (!ps.length) throw new Error('sin preguntas');
      let bien = 0, hechas = 0;
      cont.innerHTML = `<div class="card"><b>🏆 Trivia in English</b> <small class="muted">(Open Trivia DB)</small>${ps.map((q, i) => `<div style="margin:10px 0"><b>${i + 1}. ${esc(q.p)}</b> <button class="sec sm" data-v="${i}">🔊</button><div class="opts" data-q="${i}">${q.ops.map(o => `<button class="sec" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`).join('')}<div id="trT"></div></div>`;
      cont.querySelectorAll('[data-v]').forEach(b => b.onclick = () => habla(ps[+b.dataset.v].p, 'en-US'));
      cont.querySelectorAll('[data-q]').forEach(c => c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        if (c.dataset.h) return; c.dataset.h = 1; hechas++;
        const q = ps[+c.dataset.q], si = b.dataset.o === q.ok; if (si) bien++;
        b.style.background = si ? '#C9F2DA' : '#FFD6D6';
        if (!si) [...c.children].find(x => x.dataset.o === q.ok).style.background = '#C9F2DA';
        registrar(si ? 'acierto' : 'error', {tema: 'inglés', q: q.p});
        if (hechas === ps.length) { $('#trT').innerHTML = `<div class="owlm">Score: <b>${bien}/${ps.length}</b> ${bien >= 4 ? '🌟 Amazing!' : '💪 Keep going!'}</div>`; stars(bien >= 4 ? 2 : 1); }
      }));
    } catch (e) { cont.innerHTML = '<div class="card">😕 No pude traer la trivia ahora. Revisa el internet.</div>'; }
  }

  // ---------- opciones ----------
  function opciones() {
    const g = typeof TGOOGLE !== 'undefined' && TGOOGLE.lista();
    modal(`<h2>${AV('haciAv')} Haci</h2>
      <button class="sec" style="width:100%;margin:4px 0" id="opO">🙈 Esconder la burbuja 10 minutos</button>
      <button class="sec" style="width:100%;margin:4px 0" id="opS">${g ? '☁️ Guardar mi memoria en Drive ahora' : '☁️ Conecta Google en Tareas con Aura para guardar la memoria'}</button>
      ${g ? '<button class="sec" style="width:100%;margin:4px 0" id="opR">📥 Recuperar la memoria desde Drive</button><button class="sec" style="width:100%;margin:4px 0" id="opA">⏰ Activar recordatorios de tareas por correo</button>' : ''}
      <button class="sec" style="width:100%;margin:4px 0" id="opV">🔊 Probar la voz de Haci</button>
      <button class="sec" style="width:100%;margin:4px 0" id="opG">⚡ Clave de Groq (opcional, respuestas más rápidas)${groqClave() ? ' ✅' : ''}</button>
      <button class="sec" style="width:100%;margin:4px 0" id="opApagar">⛔ Apagar la burbuja (papá)</button>
      <p class="muted" style="font-size:13px">Haci solo guarda cómo aprendes (temas, aciertos y palabras de inglés), nunca datos personales. Papá puede apagar la burbuja en ⚙️ Ajustes.</p>
      <div class="row"><button class="sec" data-cerrar>Cerrar</button></div>`, m => {
      m.querySelector('#opO').onclick = () => { ocultoHasta = Date.now() + 600000; cerrarModal(); cerrar(); visibilidad(); toast('Vuelvo en 10 minutos 👋'); };
      m.querySelector('#opS').onclick = () => { if (!g) { cerrarModal(); cerrar(); go('tareas'); return; } sincronizar(true).then(() => toast('Memoria guardada en Drive ☁️')); };
      const r = m.querySelector('#opR'); if (r) r.onclick = () => { cerrarModal(); recuperarDeDrive(); };
      const a = m.querySelector('#opA'); if (a) a.onclick = async () => { try { const x = await TGOOGLE.llamar('recordatorios_activar', {}); toast(x.mensaje || 'Recordatorios activados ⏰'); } catch (e) { toast(e.message); } };
      m.querySelector('#opApagar').onclick = () => { cerrarModal(); pedirPin(() => { store.set('haci_off', true); cerrar(); visibilidad(); toast('Burbuja apagada. Se enciende desde el inicio.'); }); };
      m.querySelector('#opG').onclick = () => { cerrarModal(); pedirPin(ajustesGroq); };
      m.querySelector('#opV').onclick = () => habla(`Hola${nombre() ? ' ' + nombre() : ''}, soy Haci. Hello! I'm your English teacher.`);
    });
  }

  // Clave de Groq: la pega papá; se guarda solo en este equipo y nunca se muestra completa
  function ajustesGroq() {
    const k = groqClave();
    modal(`<h2>⚡ Clave de Groq</h2>
      <p class="muted">Opcional. Con ella Haci responde mucho más rápido. Se consigue gratis en <a class="link" href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com</a> → API Keys → Create API Key. Se guarda solo en este equipo.</p>
      ${k ? `<p>✅ Clave guardada: <b>${esc(k.slice(0, 4))}…${esc(k.slice(-4))}</b></p>` : ''}
      <input id="gqK" type="password" autocomplete="off" placeholder="${k ? 'Pega otra clave para cambiarla' : 'Pega aquí la clave (empieza por gsk_)'}">
      <div id="gqM" class="muted" style="margin:8px 0;word-break:break-word"></div>
      <div class="row" style="gap:6px"><button id="gqOk">💾 Guardar y probar</button>${k ? '<button class="sec" id="gqX">Quitar clave</button>' : ''}<button class="sec" data-cerrar>Cerrar</button></div>`, m => {
      m.querySelector('#gqOk').onclick = async () => {
        const v = m.querySelector('#gqK').value.replace(/[\s"'`]/g, '');
        const msg = m.querySelector('#gqM');
        if (v) {
          if (!/^gsk_[A-Za-z0-9]{20,}$/.test(v)) { msg.textContent = 'Esa no parece una clave de Groq: debe empezar por «gsk_».'; return; }
          const a = AJ.get(); a.groq = v; AJ.set(a); store.set('haci_groq_mod', null); m.querySelector('#gqK').value = '';
        }
        if (!groqClave()) { msg.textContent = 'Pega la clave primero.'; return; }
        msg.textContent = 'Probando…';
        try { const l = await groqModelos(true); msg.innerHTML = '✅ Groq listo. Modelos: ' + l.map(esc).join(', '); toast('Haci ahora responde con Groq ⚡'); }
        catch (e) { msg.textContent = '⚠️ ' + e.message; }
      };
      const x = m.querySelector('#gqX'); if (x) x.onclick = () => { const a = AJ.get(); delete a.groq; AJ.set(a); store.set('haci_groq_mod', null); cerrarModal(); toast('Clave de Groq quitada'); };
    });
  }

  // ---------- Haci se hace cargo de los errores de la app ----------
  let ultimoError = 0;
  function errorGlobal(msg) {
    if (Date.now() - ultimoError < 15000 || !elP) return;
    ultimoError = Date.now();
    registrar('falla', {});
    if (elB) elB.classList.add('aviso');
    try { const l = store.get('haci_fallas', []); l.unshift({t: Date.now(), en: history.state || 'home', m: String(msg || '').slice(0, 160)}); store.set('haci_fallas', l.slice(0, 30)); } catch (e) {}
    toast('Haci: algo no salió bien en esta pantalla. Tócame y te ayudo 💜');
  }
  addEventListener('error', e => { if (e && e.filename && !/assets\//.test(e.filename)) return; errorGlobal(e && e.message); });
  addEventListener('unhandledrejection', e => errorGlobal(e && e.reason && e.reason.message));

  return {montar, abrir, cerrar, clase, bibliotecas, plan, registrar, habla, mem, sincronizar, leer,
    // herramientas internas para Aura en modo agente (haci-agente.js)
    _: {DB, llamarMotor, hayMotor, traer, pintar, groqModelos, groqClave, mdAHtml, conTiempo, nombre, seccionActual, pensar: q => pensar(q), limpiarVoz}};
})();

// Rutas para que «Volver» funcione en las pantallas de Haci
R.haciIngles = () => HACI.clase();
R.haciBib = () => HACI.bibliotecas();
R.haciLeer = () => HACI.bibliotecas();

// Haci aprende también de los quiz de Tareas con Aura
if (typeof tQuizVer === 'function') {
  const quizAntes = tQuizVer;
  tQuizVer = function (titulo, ps, materia) {
    quizAntes(titulo, ps, materia);
    const m = typeof tMateria === 'function' && tMateria(materia);
    document.querySelectorAll('#ayR [data-q]').forEach(c => c.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-k]'); if (!b) return;
      const q = ps[+c.dataset.q]; HACI.registrar(+b.dataset.k === q.r ? 'acierto' : 'error', {tema: m ? m.n : titulo, q: q.p});
    }, {once: true}));
  };
}

// Si papá apagó la burbuja, en el inicio aparece un botón para encender a Haci
{
  const inicioAntesHaci = R.home;
  R.home = function () {
    inicioAntesHaci();
    if (store.get('haci_off', false)) view.insertAdjacentHTML('beforeend', `<div class="card"><button class="sec" style="width:100%" onclick="store.set('haci_off',false);HACI.montar();document.getElementById('haciB').style.display='block';this.closest('.card').remove()">✨ Encender a Haci</button></div>`);
  };
}

// La burbuja aparece al cargar la app (papá puede apagarla en Ajustes con haci_off)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => HACI.montar()); else HACI.montar();
