// Aprende y Juega · 🌍 Idiomas con Aura: inglés, francés, portugués, italiano y alemán, de forma interactiva.
// - Lección de hoy: palabras nuevas y repasos (repaso espaciado), pronunciación y una conversación corta.
// - Pronunciación: escucha con el micrófono (Android) y califica palabra por palabra; con 🔷 Azure, nota de 0 a 100.
// - Conversación: guiada sin internet, o libre con el cerebro (Azure, Groq o Gemini), que corrige con cariño.
// - Niveles A1 → C1: se gana experiencia (XP) practicando y se sube con un examen corto.
'use strict';

SECCIONES.splice(1, 0, {id: 'idiomas', t: 'Idiomas con Aura', e: '🌍', c: '#E0F2FF', d: 'Conversa, pronuncia y sube de nivel'});

const IDI = (() => {
  const CAJAS = [0, 1, 2, 4, 8, 16, 32].map(d => d * 86400000);   // días para el siguiente repaso según la caja
  let L = store.get('idi_lengua', 'en');
  const lg = () => IDI_LENGUAS[L], col = () => lg().i, loc = () => lg().loc;
  const est = () => Object.assign({xp: 0, racha: 0, dia: 0, vistas: {}, examen: {}, pron: {n: 0, suma: 0}, charlas: 0}, store.get('idi_' + L, {}));
  const guardar = s => store.set('idi_' + L, s);
  const nivelIdx = s => { let i = 0; while (i < IDI_NIVELES.length - 1 && s.examen[IDI_NIVELES[i + 1].id]) i++; return i; };
  const nivel = s => IDI_NIVELES[nivelIdx(s)];
  const siguiente = s => IDI_NIVELES[nivelIdx(s) + 1] || null;
  const puedeExamen = s => { const n = siguiente(s); return !!n && s.xp >= n.xp; };
  const orden = id => IDI_NIVELES.findIndex(n => n.id === id);
  const azar = l => l[Math.floor(Math.random() * l.length)];
  const mezcla = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const q = s => esc(JSON.stringify(String(s)));
  const hoyN = () => Math.floor(Date.now() / 86400000);

  function ganar(n, por) {
    const s = est(), antes = puedeExamen(s), d = hoyN();
    s.xp += n; if (s.dia !== d) { s.racha = s.dia === d - 1 ? s.racha + 1 : 1; s.dia = d; }
    guardar(s);
    const b = $('#idiXP'); if (b) b.textContent = `⭐ ${s.xp} XP`;
    if (!antes && puedeExamen(s)) toast(`🎓 ¡Ya puedes presentar el examen para subir a ${siguiente(s).id}!`);
    try { if (window.HACI && HACI.registrar) HACI.registrar('acierto', {tema: 'idioma ' + lg().n, q: por}); } catch (e) { }
  }

  // ---------- voz y micrófono ----------
  async function habla(t, lento) {
    try { stopSpeak(); } catch (e) { }
    if (!lento && typeof AZURE !== 'undefined') { try { if (await AZURE.hablar(t, loc())) return; } catch (e) { } }
    if (window.Android && Android.speakLang) { Android.speakLang(String(t), loc(), lento ? 0.7 : 0.95); return; }
    if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t); u.lang = loc(); u.rate = lento ? 0.7 : 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  }
  const puedeOir = () => typeof escucharEn === 'function' && !!(window.Android && Android.canListen && Android.canListen());
  const oir = () => new Promise((ok, no) => escucharEn(l => ok(l || []), e => no(new Error(e)), loc()));
  const normal = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  // compara lo que dijo con la frase: palabras en orden (subsecuencia común más larga)
  function comparar(ref, dichos) {
    const R = normal(ref).split(' ').filter(Boolean); let mejor = null;
    for (const d of [].concat(dichos)) {
      const D = normal(d).split(' ').filter(Boolean), m = R.map(() => D.map(() => 0));
      for (let i = R.length - 1; i >= 0; i--) for (let j = D.length - 1; j >= 0; j--) m[i][j] = R[i] === D[j] ? 1 + ((m[i + 1] || [])[j + 1] || 0) : Math.max((m[i + 1] || [])[j] || 0, m[i][j + 1] || 0);
      const ok = new Array(R.length).fill(false); let i = 0, j = 0;
      while (i < R.length && j < D.length) { if (R[i] === D[j]) { ok[i] = true; i++; j++; } else if (((m[i + 1] || [])[j] || 0) >= (m[i][j + 1] || 0)) i++; else j++; }
      const nota = Math.round(100 * ok.filter(Boolean).length / Math.max(1, R.length));
      if (!mejor || nota > mejor.nota) mejor = {nota, ok, dicho: d};
    }
    const palabras = String(ref).split(/\s+/);
    return {nota: mejor ? mejor.nota : 0, dicho: mejor ? mejor.dicho : '', html: palabras.map((w, k) => `<span style="padding:1px 4px;border-radius:6px;background:${mejor && mejor.ok[k] ? '#C9F2DA' : '#FFD6D6'}">${esc(w)}</span>`).join(' ')};
  }
  // tarjeta para decir algo y recibir nota (Android, y Azure si está conectado)
  function bloqueDecir(ref, cont, alTerminar) {
    const az = typeof AZURE !== 'undefined' && AZURE.usable();
    cont.innerHTML = `<div class="row" style="gap:6px;justify-content:center"><button class="sec" data-o>🔊 Escuchar</button><button class="sec" data-l>🐢 Lento</button>${puedeOir() ? '<button data-d>🎤 Decirlo</button>' : ''}${az ? '<button data-a>🎯 Nota con Azure</button>' : ''}</div><div data-m style="margin-top:8px;text-align:center"></div>`;
    const M = cont.querySelector('[data-m]');
    cont.querySelector('[data-o]').onclick = () => habla(ref);
    cont.querySelector('[data-l]').onclick = () => habla(ref, true);
    const d = cont.querySelector('[data-d]');
    if (d) d.onclick = async () => {
      M.innerHTML = '👂 Te escucho…';
      try {
        const r = comparar(ref, await oir()), s = est();
        s.pron.n++; s.pron.suma += r.nota; guardar(s);
        M.innerHTML = `${r.html}<br><b>${r.nota >= 85 ? '✅ ¡Excelente!' : r.nota >= 60 ? '👍 ¡Bien! Repite las palabras en rojo.' : '🔁 Escucha y prueba otra vez.'}</b> <small class="muted">(${r.nota}/100 · entendí: «${esc(r.dicho)}»)</small>`;
        if (r.nota >= 60) ganar(r.nota >= 85 ? 10 : 5, 'pronunciación');
        if (r.nota >= 85) { try { stars(1); } catch (e) { } }
        if (alTerminar) alTerminar(r.nota);
      } catch (e) { M.textContent = '😕 ' + e.message; }
    };
    const a = cont.querySelector('[data-a]');
    if (a) a.onclick = async () => { try { const r = await AZURE.evaluar(ref, M, loc()); if (r.total >= 60) ganar(r.total >= 85 ? 12 : 6, 'pronunciación Azure'); if (alTerminar) alTerminar(r.total); } catch (e) { M.textContent = '😕 ' + e.message; } };
  }

  // ---------- inicio ----------
  const cab = (t, volver = 'IDI.inicio()') => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${t}</h2><button class="sec sm" onclick="${volver}">← Volver</button></div></div>`;
  function inicio() {
    try { stopSpeak(); } catch (e) { }
    window.scrollTo(0, 0);
    const s = est(), n = nivel(s), sg = siguiente(s), pct = sg ? Math.min(100, Math.round(100 * (s.xp - n.xp) / (sg.xp - n.xp))) : 100;
    const due = vocabNivel(s).filter(v => { const x = s.vistas[v.t[0]]; return x && x.t <= Date.now(); }).length;
    view.innerHTML = `<div class="card" style="background:linear-gradient(135deg,#E0F2FF,#fff)">
        <div class="row" style="gap:6px">${Object.entries(IDI_LENGUAS).map(([k, x]) => `<button class="${k === L ? '' : 'sec'} sm" data-lg="${k}">${x.b} ${x.n}</button>`).join('')}</div>
        <div class="row" style="flex-wrap:nowrap;margin-top:10px">${typeof auraAv === 'function' ? auraAv(44) : ''}<div style="flex:1"><b>${lg().b} ${lg().n} · Nivel ${n.id} ${n.e} ${n.n}</b>
          <div class="bar" style="margin-top:6px"><i style="width:${pct}%;background:#2196F3"></i></div>
          <small class="muted"><span id="idiXP">⭐ ${s.xp} XP</span>${sg ? ` · ${Math.max(0, sg.xp - s.xp)} XP para el examen de ${sg.id}` : ' · ¡Nivel máximo!'} · 🔥 racha ${s.racha} día${s.racha === 1 ? '' : 's'}</small></div></div>
        ${puedeExamen(s) ? `<button style="width:100%;margin-top:8px" onclick="IDI.examen()">🎓 Presentar examen para subir a ${sg.id}</button>` : ''}</div>
      <div class="grid">
        <button class="tile" onclick="IDI.leccion()"><span class="em" style="background:#FFF1CC">🎯</span>Lección de hoy<small>${due ? due + ' repasos + ' : ''}palabras, voz y charla</small></button>
        <button class="tile" onclick="IDI.charlas()"><span class="em" style="background:#DCEFFF">💬</span>Conversar<small>${typeof CEREBRO !== 'undefined' && CEREBRO.hay() ? 'Libre con Aura o guiada' : 'Conversaciones guiadas'}</small></button>
        <button class="tile" onclick="IDI.pronunciar()"><span class="em" style="background:#FFDDEE">🎤</span>Pronunciación<small>Frases de tu nivel</small></button>
        <button class="tile" onclick="IDI.vocabulario()"><span class="em" style="background:#DDF5E8">📚</span>Vocabulario<small>${vocabNivel(s).length} palabras hasta ${n.id}</small></button>
        <button class="tile" onclick="IDI.escuchar()"><span class="em" style="background:#E9E1FF">👂</span>Escucha y elige<small>Entrena el oído</small></button>
        <button class="tile" onclick="IDI.progreso()"><span class="em" style="background:#FFE3D8">📈</span>Mi progreso<small>Todos los idiomas</small></button>
      </div>`;
    view.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { L = b.dataset.lg; store.set('idi_lengua', L); inicio(); habla(lg().hola); });
  }
  const vocabNivel = s => IDI_VOCAB.filter(v => orden(v.nivel) <= nivelIdx(s));

  // ---------- lección de hoy ----------
  function leccion() {
    const s = est(), ahora = Date.now(), lista = vocabNivel(s);
    const repasos = mezcla(lista.filter(v => s.vistas[v.t[0]] && s.vistas[v.t[0]].t <= ahora)).slice(0, 5);
    const nuevas = lista.filter(v => !s.vistas[v.t[0]]).sort((a, b) => orden(a.nivel) - orden(b.nivel)).slice(0, 5);
    const palabras = repasos.concat(nuevas).slice(0, 8);
    const frases = mezcla(IDI_FRASES.filter(f => orden(f.nivel) <= nivelIdx(s))).slice(0, 2);
    const pasos = palabras.map(v => ({t: 'palabra', v})).concat(frases.map(f => ({t: 'frase', f}))).concat([{t: 'charla'}]);
    let k = 0, ganado0 = s.xp;
    const sigue = () => {
      k++; if (k < pasos.length) return paso();
      const s2 = est();
      view.innerHTML = cab('🎯 Lección de hoy') + `<div class="card" style="text-align:center"><div style="font-size:46px">🏆</div><b>¡Lección terminada!</b><p>Ganaste <b>${s2.xp - ganado0} XP</b> · 🔥 racha de ${s2.racha} día${s2.racha === 1 ? '' : 's'}</p>
        ${puedeExamen(s2) ? `<button onclick="IDI.examen()">🎓 Examen para subir a ${siguiente(s2).id}</button>` : `<button onclick="IDI.inicio()">Volver</button>`}</div>`;
      try { stars(2); } catch (e) { }
    };
    const paso = () => {
      const p = pasos[k], barra = `<div class="bar" style="margin:6px 0"><i style="width:${Math.round(100 * k / pasos.length)}%;background:#2196F3"></i></div>`;
      if (p.t === 'palabra') return tarjetaPalabra(p.v, barra, sigue);
      if (p.t === 'frase') {
        view.innerHTML = cab('🎯 Lección de hoy') + `<div class="card">${barra}<small class="muted">🎤 Di esta frase</small><h2 style="margin:6px 0">${esc(p.f.t[col()])}</h2><small class="muted">${esc(p.f.t[0])}</small><div id="ldD" style="margin-top:10px"></div><button class="sec" style="width:100%;margin-top:10px" id="ldS">Siguiente ➜</button></div>`;
        bloqueDecir(p.f.t[col()], $('#ldD'));
        $('#ldS').onclick = sigue; habla(p.f.t[col()]);
        return;
      }
      const c = IDI_CHARLAS.filter(x => orden(x.nivel) <= nivelIdx(est())); guiada(azar(c), sigue, barra);
    };
    if (!palabras.length && !frases.length) { view.innerHTML = cab('🎯 Lección de hoy') + '<div class="card">¡Repasaste todo por hoy! 🎉 Conversa con Aura o presenta el examen de nivel.</div>'; return; }
    paso();
  }
  function tarjetaPalabra(v, barra, sigue) {
    const s = est(), w = v.t[col()], nueva = !s.vistas[v.t[0]];
    const otras = mezcla(IDI_VOCAB.filter(x => x !== v && x.tema === v.tema).concat(mezcla(IDI_VOCAB.filter(x => x !== v)).slice(0, 6))).filter((x, i, a) => a.findIndex(y => y.t[0] === x.t[0]) === i).slice(0, 3);
    const ops = mezcla([v].concat(otras));
    view.innerHTML = cab('🎯 Lección de hoy') + `<div class="card" style="text-align:center">${barra || ''}<small class="muted">${nueva ? '✨ Palabra nueva' : '🔁 Repaso'} · ${esc(v.tema)}</small>
      <div style="font-size:54px">${v.e}</div><h2 style="margin:4px 0">${esc(w)} <button class="sec sm" onclick="IDI.habla(${q(w)})">🔊</button></h2>
      <b>¿Qué significa?</b><div class="opts" style="margin-top:6px">${ops.map((o, i) => `<button class="sec" data-k="${i}">${esc(o.t[0])}</button>`).join('')}</div>
      <div id="tpD" style="margin-top:10px"></div><button class="sec" id="tpS" style="width:100%;margin-top:10px;display:none">Siguiente ➜</button></div>`;
    habla(w);
    view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.parentNode.dataset.hecho) return; b.parentNode.dataset.hecho = 1;
      const si = ops[+b.dataset.k] === v, s2 = est(), x = s2.vistas[v.t[0]] || {c: 0, t: 0};
      x.c = si ? Math.min(CAJAS.length - 1, x.c + 1) : 0; x.t = Date.now() + (si ? CAJAS[x.c] : 60000); s2.vistas[v.t[0]] = x; guardar(s2);
      b.style.background = si ? '#C9F2DA' : '#FFD6D6'; view.querySelectorAll('[data-k]')[ops.indexOf(v)].style.background = '#C9F2DA';
      if (si) ganar(5, 'vocabulario');
      $('#tpD').innerHTML = '<small class="muted">Ahora dila en voz alta 👇</small><div id="tpB"></div>'; bloqueDecir(w, $('#tpB'));
      const sb = $('#tpS'); sb.style.display = 'block'; sb.onclick = sigue;
    });
  }

  // ---------- conversación guiada (sin internet) ----------
  function guiada(c, alFinal, barra) {
    let t = 0;
    const turno = () => {
      if (t >= c.turnos.length) { ganar(15, 'conversación'); const s = est(); s.charlas++; guardar(s); if (alFinal) return alFinal(); view.innerHTML = cab('💬 ' + c.e, 'IDI.charlas()') + '<div class="card" style="text-align:center"><div style="font-size:40px">🎉</div><b>¡Conversación completa!</b> +15 XP<br><button style="margin-top:10px" onclick="IDI.charlas()">Otra</button></div>'; return; }
      const [pregunta, resps] = c.turnos[t], pq = pregunta[col()];
      view.innerHTML = cab('💬 ' + c.e, alFinal ? 'IDI.inicio()' : 'IDI.charlas()') + `<div class="card">${barra || ''}<div class="owlm">🔮 <b>${esc(pq)}</b> <button class="sec sm" onclick="IDI.habla(${q(pq)})">🔊</button><br><small class="muted">${esc(pregunta[0])}</small></div>
        <p class="muted" style="margin:8px 0 4px">Responde diciendo o tocando una de estas (puedes cambiar los datos por los tuyos):</p>
        <div class="opts">${resps.map((r, i) => `<button class="sec" data-r="${i}" style="text-align:left">${esc(r[col()])}<br><small class="muted">${esc(r[0])}</small></button>`).join('')}</div>
        ${puedeOir() ? '<button id="gdD" style="width:100%;margin-top:8px">🎤 Responder hablando</button>' : ''}<div id="gdM" style="margin-top:8px"></div></div>`;
      habla(pq);
      const bien = txt => { $('#gdM').innerHTML = `✅ ${txt}`; ganar(6, 'charla guiada'); setTimeout(() => { t++; turno(); }, 1800); };
      view.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = resps[+b.dataset.r][col()]; habla(r); bien('¡Muy bien!'); });
      const d = $('#gdD'); if (d) d.onclick = async () => {
        $('#gdM').textContent = '👂 Te escucho…';
        try {
          const oido = await oir(), notas = resps.map(r => comparar(r[col()], oido)), mejor = notas.reduce((a, b) => b.nota > a.nota ? b : a);
          if (mejor.nota >= 50) bien(`Entendí: «${esc(mejor.dicho)}» ${mejor.nota >= 85 ? '¡Perfecto!' : '¡Bien!'}`);
          else $('#gdM').innerHTML = `🔁 Entendí «${esc((oido || [])[0] || '…')}». Escucha una respuesta (toca 🔊 en la pregunta) e inténtalo otra vez.`;
        } catch (e) { $('#gdM').textContent = '😕 ' + e.message; }
      };
    };
    turno();
  }
  function charlas() {
    const s = est(), ia = typeof CEREBRO !== 'undefined' && CEREBRO.hay(), n = nivel(s);
    const guiadas = IDI_CHARLAS.filter(x => orden(x.nivel) <= nivelIdx(s));
    view.innerHTML = cab('💬 Conversar en ' + lg().n) +
      (ia ? `<div class="card"><b>🧠 Conversación libre con Aura (nivel ${n.id})</b><p class="muted" style="margin:4px 0">Aura habla contigo en ${lg().n}, a tu nivel, y corrige tus errores con cariño.</p><div class="opts">${(IDI_ESCENAS[n.id] || IDI_ESCENAS.A1).map((e, i) => `<button class="sec" data-e="${i}" style="text-align:left">🎭 ${esc(e)}</button>`).join('')}<button class="sec" data-e="libre" style="text-align:left">💭 Tema libre</button></div></div>` : `<div class="card muted">🧠 Con internet y un cerebro (Gemini, Groq o 🔷 Azure) puedes conversar libremente con Aura. Mientras tanto, practica con las conversaciones guiadas.</div>`) +
      `<div class="card"><b>🗺️ Conversaciones guiadas (sin internet)</b><div class="opts" style="margin-top:6px">${guiadas.map((c, i) => `<button class="sec" data-g="${i}" style="text-align:left">${esc(c.e)} <small class="muted">${c.nivel}</small></button>`).join('')}</div></div>`;
    view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => guiada(guiadas[+b.dataset.g]));
    view.querySelectorAll('[data-e]').forEach(b => b.onclick = () => libre(b.dataset.e === 'libre' ? 'Tema libre: conversa de lo que la estudiante quiera' : (IDI_ESCENAS[n.id] || IDI_ESCENAS.A1)[+b.dataset.e]));
  }

  // ---------- conversación libre con el cerebro ----------
  function libre(escena) {
    const s = est(), n = nivel(s), hist = [];
    view.innerHTML = cab('🧠 ' + esc(escena), 'IDI.charlas()') + `<div class="card"><div id="lbC" class="chatbox" style="height:340px"></div>
      <div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:8px"><input id="lbQ" placeholder="Escribe en ${lg().n}…" style="flex:1;min-width:0">${puedeOir() ? '<button class="sec" id="lbM">🎤</button>' : ''}<button id="lbE">➤</button></div>
      <label class="row" style="flex-wrap:nowrap;gap:6px;margin-top:6px"><input type="checkbox" id="lbT" style="width:auto" checked><small>Mostrar traducción al español</small></label></div>`;
    const C = $('#lbC'), pinta = (html, clase) => { const d = document.createElement('div'); d.className = 'msg ' + clase; d.innerHTML = html; C.appendChild(d); C.scrollTop = 1e9; return d; };
    const pedir = async (texto) => {
      const d = pinta('🔮 …', 'owl');
      const conv = hist.slice(-10).map(h => (h.yo ? 'Estudiante: ' : 'Aura: ') + h.t).join('\n');
      const prompt = `Eres Aura, una profesora de ${lg().n} amable y paciente para una estudiante colombiana. Nivel de la estudiante: ${n.id} (${n.n}). Situación: ${escena}.
Habla SOLO en ${lg().n}, con frases cortas y vocabulario de nivel ${n.id}. Responde en 1 a 3 frases y termina con una pregunta para seguir la conversación.
Si la estudiante cometió errores (gramática, vocabulario u ortografía), corrígelos con cariño.
Responde SOLO con un JSON así: {"respuesta":"tu respuesta en ${lg().n}","traduccion":"traducción al español de tu respuesta","correccion":"la frase de la estudiante corregida en ${lg().n}, o vacío si estaba bien","explicacion":"explicación corta en español del error, o vacío","puntos":número de 0 a 10 según qué tan bien escribió}
${conv ? 'Conversación hasta ahora:\n' + conv + '\n' : ''}${texto ? 'Estudiante: ' + texto : 'Empieza tú la conversación saludando y haciendo la primera pregunta.'}`;
      try {
        const r = await CEREBRO.texto(prompt, {crudo: true, max: 700, ms: 60000});
        let j = null; try { j = JSON.parse((String(r).match(/\{[\s\S]*\}/) || [''])[0]); } catch (e) { }
        if (!j || !j.respuesta) j = {respuesta: String(r).replace(/[{}"]/g, '').slice(0, 500), traduccion: '', correccion: '', explicacion: '', puntos: 5};
        const ver = $('#lbT') && $('#lbT').checked;
        d.innerHTML = `🔮 <b>${esc(j.respuesta)}</b> <button class="sec sm" onclick="IDI.habla(${q(j.respuesta)})">🔊</button>${ver && j.traduccion ? `<br><small class="muted">${esc(j.traduccion)}</small>` : ''}`;
        if (texto && j.correccion && normal(j.correccion) !== normal(texto)) pinta(`✏️ <b>Mejor así:</b> ${esc(j.correccion)} <button class="sec sm" onclick="IDI.habla(${q(j.correccion)})">🔊</button>${j.explicacion ? `<br><small>${esc(j.explicacion)}</small>` : ''}`, 'owl');
        else if (texto) pinta('✅ <small>¡Muy bien dicho!</small>', 'owl');
        hist.push({yo: false, t: j.respuesta}); habla(j.respuesta);
        if (texto) { const p = Math.max(0, Math.min(10, +j.puntos || 0)); ganar(4 + p, 'conversación libre'); const s2 = est(); s2.charlas++; guardar(s2); }
      } catch (e) { d.innerHTML = '😕 ' + esc(e.message) + ' <small class="muted">Puedes seguir con las conversaciones guiadas.</small>'; }
    };
    const enviar = t => { t = String(t || $('#lbQ').value).trim(); if (!t) return; $('#lbQ').value = ''; pinta(esc(t), 'yo'); hist.push({yo: true, t}); pedir(t); };
    $('#lbE').onclick = () => enviar(); $('#lbQ').onkeydown = e => { if (e.key === 'Enter') enviar(); };
    const m = $('#lbM'); if (m) m.onclick = async () => { m.textContent = '👂'; try { const l = await oir(); m.textContent = '🎤'; if (l[0]) enviar(l[0]); } catch (e) { m.textContent = '🎤'; toast(e.message); } };
    pedir('');
  }

  // ---------- pronunciación ----------
  function pronunciar() {
    const s = est(), fr = IDI_FRASES.filter(f => orden(f.nivel) <= nivelIdx(s)), pal = mezcla(vocabNivel(s)).slice(0, 6);
    const lista = mezcla(fr).slice(0, 6).map(f => [f.t[col()], f.t[0]]).concat(pal.map(v => [v.t[col()], v.t[0]]));
    let i = 0;
    const pinta = () => {
      const [t, es] = lista[i % lista.length];
      view.innerHTML = cab('🎤 Pronunciación · ' + lg().n) + `<div class="card" style="text-align:center"><small class="muted">${i + 1} de ${lista.length}${s.pron.n ? ` · tu promedio: ${Math.round(s.pron.suma / s.pron.n)}/100` : ''}</small>
        <h2 style="margin:8px 0">${esc(t)}</h2><small class="muted">${esc(es)}</small><div id="prB" style="margin-top:10px"></div>
        <div class="row" style="justify-content:center;gap:6px;margin-top:10px"><button class="sec" id="prA">⬅️</button><button class="sec" id="prS">Siguiente ➜</button></div>
        ${puedeOir() ? '' : '<p class="muted">Este equipo no permite usar el micrófono aquí: escucha y repite en voz alta.</p>'}</div>`;
      bloqueDecir(t, $('#prB')); habla(t);
      $('#prS').onclick = () => { i++; pinta(); }; $('#prA').onclick = () => { i = Math.max(0, i - 1); pinta(); };
    };
    pinta();
  }

  // ---------- vocabulario ----------
  function vocabulario() {
    const s = est(), lista = vocabNivel(s), temas = [...new Set(lista.map(v => v.tema))];
    view.innerHTML = cab('📚 Vocabulario · ' + lg().n) + `<div class="card"><input id="vbQ" placeholder="Busca en español o en ${lg().n}"><div class="row" style="gap:4px;margin-top:6px">${temas.map(t => `<button class="sec sm" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div><div id="vbL"></div>`;
    let tema = '';
    const pinta = () => {
      const qq = normal($('#vbQ').value);
      const l = lista.filter(v => (!tema || v.tema === tema) && (!qq || normal(v.t[0]).includes(qq) || normal(v.t[col()]).includes(qq)));
      $('#vbL').innerHTML = `<div class="card">${l.map(v => { const x = s.vistas[v.t[0]]; return `<div class="row" style="flex-wrap:nowrap;justify-content:space-between;border-bottom:1px solid #eee;padding:6px 0"><span>${v.e} <b>${esc(v.t[col()])}</b> <small class="muted">${esc(v.t[0])} · ${v.nivel}</small> ${x ? '⭐'.repeat(Math.min(5, x.c)) : ''}</span><button class="sec sm" onclick="IDI.habla(${q(v.t[col()])})">🔊</button></div>`; }).join('') || '<p class="muted">Nada con eso.</p>'}</div>`;
    };
    $('#vbQ').oninput = pinta;
    view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tema = tema === b.dataset.t ? '' : b.dataset.t; view.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('sec', x.dataset.t !== tema)); pinta(); });
    pinta();
  }

  // ---------- escucha y elige ----------
  function escuchar() {
    const s = est(), lista = mezcla(vocabNivel(s)).slice(0, 10); let i = 0, bien = 0;
    const ronda = () => {
      if (i >= lista.length) { view.innerHTML = cab('👂 Escucha y elige') + `<div class="card" style="text-align:center"><b>${bien} de ${lista.length}</b> ${bien >= 8 ? '🏆' : '👏'}<br><button style="margin-top:10px" onclick="IDI.escuchar()">Otra vez</button></div>`; return; }
      const v = lista[i], ops = mezcla([v].concat(mezcla(IDI_VOCAB.filter(x => x !== v)).slice(0, 3)));
      view.innerHTML = cab('👂 Escucha y elige') + `<div class="card" style="text-align:center"><small class="muted">${i + 1} de ${lista.length} · ✅ ${bien}</small><div style="margin:10px"><button onclick="IDI.habla(${q(v.t[col()])})" style="font-size:28px">🔊</button> <button class="sec" onclick="IDI.habla(${q(v.t[col()])}, true)">🐢</button></div>
        <div class="opts">${ops.map((o, k) => `<button class="sec" data-k="${k}" style="font-size:20px">${o.e} ${esc(o.t[0])}</button>`).join('')}</div><div id="esM" style="margin-top:8px"></div></div>`;
      habla(v.t[col()]);
      view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        if (b.parentNode.dataset.hecho) return; b.parentNode.dataset.hecho = 1;
        const si = ops[+b.dataset.k] === v; if (si) { bien++; ganar(4, 'escucha'); }
        b.style.background = si ? '#C9F2DA' : '#FFD6D6'; view.querySelectorAll('[data-k]')[ops.indexOf(v)].style.background = '#C9F2DA';
        $('#esM').innerHTML = `${si ? '✅' : '❌'} <b>${esc(v.t[col()])}</b> = ${esc(v.t[0])}`;
        setTimeout(() => { i++; ronda(); }, 1500);
      });
    };
    ronda();
  }

  // ---------- examen de nivel ----------
  function examen() {
    const s = est(), sg = siguiente(s); if (!sg) return inicio();
    const nv = nivel(s).id, vocab = mezcla(IDI_VOCAB.filter(v => v.nivel === nv)), frases = IDI_FRASES.filter(f => f.nivel === nv);
    const pregs = vocab.slice(0, 6).map(v => ({tipo: 'trad', v})).concat(vocab.slice(6, 9).map(v => ({tipo: 'oir', v}))).concat(mezcla(frases).slice(0, 1).map(f => ({tipo: 'orden', f})));
    let i = 0, bien = 0;
    const fin = () => {
      const s2 = est(), paso = bien >= Math.ceil(pregs.length * 0.8);
      if (paso) { s2.examen[sg.id] = true; guardar(s2); ganar(100, 'examen ' + sg.id); try { stars(5); } catch (e) { } }
      view.innerHTML = cab('🎓 Examen ' + nv + ' → ' + sg.id) + `<div class="card" style="text-align:center"><div style="font-size:50px">${paso ? '🎓' : '💪'}</div><b>${bien} de ${pregs.length}</b><p>${paso ? `¡Felicitaciones! Ahora estás en el nivel <b>${sg.id} ${sg.e} ${sg.n}</b>. Se abrieron palabras, frases y conversaciones nuevas.` : 'Necesitas 8 de 10. Practica un poco más y vuelve a intentarlo.'}</p><button onclick="IDI.inicio()">Continuar</button></div>`;
      if (paso) habla(lg().hola + ' ' + (L === 'en' ? 'Congratulations!' : L === 'fr' ? 'Félicitations !' : L === 'pt' ? 'Parabéns!' : L === 'it' ? 'Congratulazioni!' : 'Herzlichen Glückwunsch!'));
    };
    const ronda = () => {
      if (i >= pregs.length) return fin();
      const p = pregs[i], cabeza = cab('🎓 Examen ' + nv + ' → ' + sg.id) + `<div class="card"><small class="muted">${i + 1} de ${pregs.length} · ✅ ${bien}</small>`;
      const responder = si => { if (si) bien++; setTimeout(() => { i++; ronda(); }, 1200); };
      if (p.tipo === 'orden') {
        const obj = p.f.t[col()], piezas = mezcla(obj.split(' ')); let arm = [];
        view.innerHTML = cabeza + `<h3>Ordena la frase: <small class="muted">${esc(p.f.t[0])}</small></h3><div id="exA" class="owlm" style="min-height:40px"></div><div class="row" style="gap:4px" id="exP">${piezas.map((w, k) => `<button class="sec sm" data-w="${k}">${esc(w)}</button>`).join('')}</div><button id="exL" class="sec sm" style="margin-top:6px">↩️ Borrar</button></div>`;
        const pinta = () => { $('#exA').textContent = arm.map(k => piezas[k]).join(' '); view.querySelectorAll('[data-w]').forEach(b => b.disabled = arm.includes(+b.dataset.w)); if (arm.length === piezas.length) { const si = arm.map(k => piezas[k]).join(' ') === obj; $('#exA').innerHTML = (si ? '✅ ' : '❌ ') + esc(obj); responder(si); } };
        view.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { arm.push(+b.dataset.w); pinta(); });
        $('#exL').onclick = () => { arm = []; pinta(); };
        return;
      }
      const v = p.v, ops = mezcla([v].concat(mezcla(IDI_VOCAB.filter(x => x !== v && x.nivel === v.nivel)).slice(0, 3)));
      view.innerHTML = cabeza + (p.tipo === 'oir' ? `<h3>Escucha y elige <button class="sec sm" onclick="IDI.habla(${q(v.t[col()])})">🔊</button></h3>` : `<h3>¿Qué significa «${esc(v.t[col()])}»?</h3>`) + `<div class="opts">${ops.map((o, k) => `<button class="sec" data-k="${k}">${esc(o.t[0])}</button>`).join('')}</div></div>`;
      if (p.tipo === 'oir') habla(v.t[col()]);
      view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (b.parentNode.dataset.hecho) return; b.parentNode.dataset.hecho = 1; const si = ops[+b.dataset.k] === v; b.style.background = si ? '#C9F2DA' : '#FFD6D6'; view.querySelectorAll('[data-k]')[ops.indexOf(v)].style.background = '#C9F2DA'; responder(si); });
    };
    ronda();
  }

  // ---------- progreso ----------
  function progreso() {
    const L0 = L;
    const filas = Object.entries(IDI_LENGUAS).map(([k, x]) => { L = k; const s = est(), n = nivel(s); return `<tr><td>${x.b} ${x.n}</td><td><b>${n.id}</b> ${n.e}</td><td>${s.xp}</td><td>${Object.keys(s.vistas).length}</td><td>${s.pron.n ? Math.round(s.pron.suma / s.pron.n) : '—'}</td><td>${s.charlas}</td><td>${s.racha}🔥</td></tr>`; });
    L = L0;
    view.innerHTML = cab('📈 Mi progreso') + `<div class="card" style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:14px"><tr><th align="left">Idioma</th><th>Nivel</th><th>XP</th><th>Palabras</th><th>Pronunciación</th><th>Charlas</th><th>Racha</th></tr>${filas.join('')}</table>
      <p class="muted" style="margin-top:8px">Niveles del Marco Común Europeo: A1 principiante → A2 básico → B1 intermedio → B2 intermedio alto → C1 avanzado. Subes con experiencia (XP) y un examen de 10 preguntas (8 correctas).</p></div>`;
  }

  function abrir(lengua) { if (lengua && IDI_LENGUAS[lengua]) { L = lengua; store.set('idi_lengua', L); } go('idiomas'); }
  return {inicio, leccion, charlas, pronunciar, vocabulario, escuchar, examen, progreso, habla, comparar, abrir, est: () => est(), lengua: () => L};
})();
R.idiomas = () => IDI.inicio();
