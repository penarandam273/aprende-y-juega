// Aprende y Juega · 🎬 Estudio de YouTube: ideas, guion, título y descripción, miniatura, teleprompter,
// narración con voz de Azure y plan de videos. Funciona sin internet con plantillas; con un cerebro
// (Azure, Groq o Gemini) Aura escribe todo. Se guarda en Google Docs / Drive del canal cuando hay Google.
// La app NO publica nada: el video lo sube la estudiante (con papá) desde YouTube Studio.
'use strict';

SECCIONES.splice(Math.min(4, SECCIONES.length), 0, {id: 'youtube', t: 'Estudio de YouTube', e: '🎬', c: '#FFE0E0', d: 'Ideas, guiones, miniaturas y teleprompter'});

const YT = (() => {
  const CATS = {
    ciencia: {t: '🔬 Ciencia y curiosidades', p: ['3 datos curiosos de {x} en 60 segundos', 'Experimento casero: {x}', '¿Por qué pasa? {x} explicado fácil', 'Mito o verdad sobre {x}', '{x} en 1 minuto']},
    ingles: {t: '🇬🇧 Inglés', p: ['5 palabras en inglés sobre {x}', 'Cómo se dice {x} en inglés (y cómo pronunciarlo)', 'Reto: adivina la palabra en inglés · {x}', 'Frases en inglés para {x}', 'Verbos irregulares con {x}']},
    arte: {t: '🎨 Dibujo y manualidades', p: ['Dibuja {x} en 3 pasos', 'Manualidad fácil: {x} con materiales de casa', 'Reto de dibujo: {x} en 5 minutos', 'Cómo pinto {x} con lápices de colores']},
    juegos: {t: '🕹️ Juegos y programación', p: ['Creé un juego de {x} en Aprende y Juega', 'Programa tu primer juego: {x}', 'Reto de lógica: {x}', 'Así funciona un juego de {x} por dentro']},
    libros: {t: '📚 Libros y cuentos', p: ['Te cuento un libro: {x}', 'Leyenda colombiana: {x}', '3 libros sobre {x} que te encantarán', 'Cuento corto inventado: {x}']},
    estudio: {t: '🧠 Estudia conmigo', p: ['Estudia conmigo: {x} (técnica pomodoro)', 'Mi resumen de {x} para el examen', 'Trucos para aprender {x}', 'Mapa mental de {x}']}
  };
  const TEMAS0 = ['los volcanes', 'el espacio', 'los dinosaurios', 'el cuerpo humano', 'los animales del Amazonas', 'el agua', 'las mariposas', 'los planetas', 'Colombia', 'la comida', 'los colores', 'el reciclaje'];
  const ESTADOS = ['💡 Idea', '📝 Guion', '🎥 Grabado', '✂️ Editado', '✅ Publicado'];
  const lista = () => store.get('yt_videos', []);
  const guardar = l => store.set('yt_videos', l);
  const canal = () => store.get('yt_canal', {nombre: '', publico: 'niños y jóvenes'});
  const azar = l => l[Math.floor(Math.random() * l.length)];
  const actual = () => lista().find(v => v.id === store.get('yt_actual', '')) || null;
  function ponerActual(v) { const l = lista(), i = l.findIndex(x => x.id === v.id); if (i >= 0) l[i] = v; else l.unshift(v); guardar(l.slice(0, 200)); store.set('yt_actual', v.id); }
  const nuevo = (tema, cat) => ({id: 'v' + Date.now(), tema, cat: cat || 'ciencia', formato: 'short', dur: 1, guion: '', titulo: '', titulos: [], desc: '', tags: '', estado: 0, fecha: '', creado: Date.now()});
  const temasDeMaterias = () => { const l = []; try { TAR_MATERIAS.forEach(m => (m.fichas || []).forEach(f => l.push(f[0]))); } catch (e) { } return l.length ? l : TEMAS0; };
  const sinEtiquetas = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const cerebro = () => typeof CEREBRO !== 'undefined' && CEREBRO.hay();
  const volver = `<button class="sec sm" onclick="YT.inicio()">← Volver</button>`;
  const cab = (t, extra = '') => `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${t}</h2>${volver}</div>${extra}</div>`;
  const REGLAS_IA = 'El contenido es para un canal de YouTube educativo y familiar hecho por una estudiante: tono alegre, sin violencia, sin miedo, sin datos personales (nombre completo, colegio, barrio, dirección), sin marcas ni personajes con derechos de autor, sin pedir dinero.';

  // ---------- inicio ----------
  function inicio() {
    const l = lista(), c = canal(), v = actual();
    view.innerHTML = `<div class="card" style="background:linear-gradient(135deg,#FFE0E0,#fff)">
        <div class="row" style="flex-wrap:nowrap"><span style="font-size:40px">🎬</span><div><b>Estudio de YouTube${c.nombre ? ' · ' + esc(c.nombre) : ''}</b>
        <div class="muted">Planea, escribe y prepara tus videos. ${cerebro() ? '🧠 Aura escribe con ' + CEREBRO.nombre() + '.' : 'Sin internet uso plantillas; con un cerebro (Azure, Groq o Gemini) escribo todo.'}</div></div></div>
        ${v ? `<p style="margin:8px 0 0">🎞️ Video actual: <b>${esc(v.titulo || v.tema)}</b> · ${ESTADOS[v.estado]}</p>` : ''}</div>
      <div class="grid">
        <button class="tile" onclick="YT.ideas()"><span class="em" style="background:#FFF1CC">💡</span>Ideas de videos<small>Por tema y materia</small></button>
        <button class="tile" onclick="YT.guion()"><span class="em" style="background:#DCEFFF">📝</span>Guion<small>Gancho, partes y cierre</small></button>
        <button class="tile" onclick="YT.textos()"><span class="em" style="background:#DDF5E8">🏷️</span>Título y descripción<small>Etiquetas y hashtags</small></button>
        <button class="tile" onclick="YT.miniatura()"><span class="em" style="background:#FFDDEE">🖼️</span>Miniatura<small>Diseña la portada</small></button>
        <button class="tile" onclick="YT.prompter()"><span class="em" style="background:#E9E1FF">🎥</span>Teleprompter<small>Lee mientras grabas</small></button>
        <button class="tile" onclick="YT.plan()"><span class="em" style="background:#FFE3D8">📅</span>Mis videos<small>${l.length} en el plan</small></button>
        <button class="tile" onclick="YT.seguro()"><span class="em" style="background:#E0FAFF">🛡️</span>Canal seguro<small>Reglas y cómo crear el canal</small></button>
      </div>`;
  }

  // ---------- 💡 ideas ----------
  function ideasLocales(cat, tema) {
    const ps = CATS[cat].p, temas = tema ? [tema] : temasDeMaterias().concat(TEMAS0), out = new Set();
    for (let i = 0; out.size < 8 && i < 60; i++) out.add(azar(ps).replace('{x}', tema || azar(temas)));
    return [...out];
  }
  function ideas() {
    view.innerHTML = cab('💡 Ideas de videos', `<p class="muted">Elige una categoría (y si quieres un tema). Toca una idea para empezar ese video.</p>
      <div class="row" style="gap:6px">${Object.entries(CATS).map(([k, c]) => `<button class="sec sm" data-cat="${k}">${c.t}</button>`).join('')}</div>
      <input id="ytTema" placeholder="Tema (opcional): ej. los volcanes" style="margin-top:8px">
      <div class="row" style="gap:6px;margin-top:8px"><button id="ytMas">🎲 Ideas rápidas</button>${cerebro() ? '<button class="sec" id="ytIA">🧠 Que Aura invente ideas</button>' : ''}</div>
      <div id="ytIdeas" class="opts" style="margin-top:10px"></div>`);
    let cat = 'ciencia';
    const pintar = l => { $('#ytIdeas').innerHTML = l.map(x => `<button style="text-align:left" data-idea="${esc(x)}">🎬 ${esc(x)}</button>`).join(''); view.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { ponerActual(Object.assign(nuevo(b.dataset.idea, cat), {titulo: b.dataset.idea})); toast('Video nuevo en el plan 🎬'); guion(); }); };
    view.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; view.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('sec', x !== b)); pintar(ideasLocales(cat, $('#ytTema').value.trim())); });
    $('#ytMas').onclick = () => pintar(ideasLocales(cat, $('#ytTema').value.trim()));
    if ($('#ytIA')) $('#ytIA').onclick = e => pensando(e.currentTarget, async () => {
      const t = await CEREBRO.texto(`Inventa 8 ideas de videos cortos para un canal de YouTube de ${canal().publico}, categoría «${CATS[cat].t}»${$('#ytTema').value.trim() ? ', sobre «' + $('#ytTema').value.trim() + '»' : ''}. ${REGLAS_IA} Responde SOLO la lista, una idea por línea, sin números, cada una de máximo 70 letras y con gancho.`, {crudo: true, max: 600});
      pintar(t.split('\n').map(x => x.replace(/^[\s\-*•\d.)]+/, '').replace(/\*\*/g, '').trim()).filter(x => x.length > 5).slice(0, 10));
    });
    pintar(ideasLocales(cat));
  }

  // ---------- 📝 guion ----------
  function guionLocal(v) {
    const f = (typeof tBuscarFichas === 'function' ? tBuscarFichas(v.tema) : [])[0], dato = f ? f.f[1] : 'Cuenta aquí lo más importante del tema con tus palabras.';
    const c = canal().nombre || 'mi canal', largo = v.formato !== 'short';
    return [`[GANCHO · 0:00] ¿Sabías esto sobre ${v.tema}? ¡Quédate hasta el final, que el último dato te va a sorprender!`,
      `[PRESENTACIÓN · 0:05] ¡Hola! Bienvenidos a ${c}. Hoy aprendemos sobre ${v.tema}.`,
      `[PARTE 1 · ${largo ? '0:20' : '0:10'}] ${dato}`,
      `[PARTE 2 · ${largo ? '1:00' : '0:25'}] Un ejemplo de la vida real: …`,
      largo ? `[PARTE 3 · 2:00] Ahora, paso a paso: …` : '',
      `[DATO CURIOSO · ${largo ? '3:00' : '0:40'}] …`,
      `[CIERRE · ${largo ? '3:30' : '0:50'}] ¿Qué aprendiste hoy? Cuéntamelo en los comentarios. Si te gustó, dale me gusta y suscríbete. ¡Chao!`].filter(Boolean).join('\n\n');
  }
  function guion() {
    const v = actual() || nuevo(TEMAS0[0]);
    view.innerHTML = cab('📝 Guion', `<label>Tema del video</label><input id="gTema" value="${esc(v.tema)}">
      <div class="row" style="gap:6px;margin-top:6px"><select id="gFor" style="width:auto"><option value="short" ${v.formato === 'short' ? 'selected' : ''}>📱 Short (vertical, hasta 1 min)</option><option value="largo" ${v.formato === 'largo' ? 'selected' : ''}>🖥️ Video largo</option></select>
      <select id="gDur" style="width:auto">${[1, 3, 5, 8].map(n => `<option value="${n}" ${+v.dur === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></div>
      <div class="row" style="gap:6px;margin-top:8px"><button id="gPlan">📄 Plantilla</button>${cerebro() ? '<button class="sec" id="gIA">🧠 Aura escribe el guion</button><button class="sec" id="gMej">✨ Mejorar lo que escribí</button>' : ''}</div>
      <textarea id="gTxt" rows="14" style="margin-top:8px" placeholder="Escribe aquí tu guion…">${esc(v.guion)}</textarea>
      <small class="muted" id="gCont"></small>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sec" id="gGuard">💾 Guardar</button><button class="sec" onclick="YT.prompter()">🎥 Teleprompter</button><button class="sec" id="gNar">🎙️ Narrar con voz de Azure (mp3)</button><button class="sec" id="gDoc">☁️ Guardar en Google Docs</button></div>
      <div id="gMsg" class="muted" style="margin-top:6px"></div>`);
    const tomar = () => { v.tema = $('#gTema').value.trim() || v.tema; v.formato = $('#gFor').value; v.dur = +$('#gDur').value; v.guion = $('#gTxt').value; if (v.guion && !v.estado) v.estado = 1; ponerActual(v); return v; };
    const contar = () => { const p = sinEtiquetas($('#gTxt').value.replace(/\[[^\]]*\]/g, '')).split(' ').filter(Boolean).length; $('#gCont').textContent = `${p} palabras · unos ${Math.max(1, Math.round(p / 140 * 60))} segundos leyendo con calma`; };
    $('#gTxt').oninput = contar; contar();
    const msg = t => { $('#gMsg').innerHTML = t; };
    $('#gPlan').onclick = () => { tomar(); $('#gTxt').value = guionLocal(v); contar(); };
    $('#gGuard').onclick = () => { tomar(); toast('Guion guardado 💾'); };
    if ($('#gIA')) $('#gIA').onclick = e => pensando(e.currentTarget, async () => {
      tomar();
      const t = await CEREBRO.texto(`Escribe el guion completo de un video de YouTube ${v.formato === 'short' ? 'Short vertical de máximo 60 segundos' : 'de unos ' + v.dur + ' minutos'} sobre «${v.tema}» para ${canal().publico}. ${REGLAS_IA}
Usa estas secciones, cada una en su propio párrafo y con la etiqueta y el minuto entre corchetes: [GANCHO · 0:00] (una pregunta o dato que atrape en 5 segundos), [PRESENTACIÓN], [PARTE 1], [PARTE 2]${v.formato === 'short' ? '' : ', [PARTE 3]'}, [DATO CURIOSO], [CIERRE] (pregunta para los comentarios e invitación a suscribirse). Frases cortas para leer en voz alta. Solo el guion, sin explicaciones.`, {crudo: true, max: v.formato === 'short' ? 700 : 1800});
      $('#gTxt').value = t.replace(/\*\*/g, ''); contar(); tomar(); stars(1);
    });
    if ($('#gMej')) $('#gMej').onclick = e => { if (!$('#gTxt').value.trim()) return toast('Primero escribe algo'); pensando(e.currentTarget, async () => {
      const t = await CEREBRO.texto(`Mejora este guion de YouTube para que sea más claro, divertido y fácil de leer en voz alta. Corrige la ortografía. Conserva las etiquetas entre corchetes y la voz de la autora. ${REGLAS_IA} Devuelve solo el guion.\n\n${$('#gTxt').value}`, {crudo: true, max: 1800});
      $('#gTxt').value = t.replace(/\*\*/g, ''); contar(); tomar();
    }); };
    $('#gNar').onclick = async e => {
      const b = e.currentTarget, txt = $('#gTxt').value.replace(/\[[^\]]*\]/g, ' ').trim(); tomar();
      if (!txt) return msg('Primero escribe el guion.');
      if (typeof AZURE === 'undefined' || !AZURE.usable()) return msg('Para narrar con voz natural conecta 🔷 Azure en ⚙️ Ajustes de papá. Sin Azure puedes grabar tu voz en 🎙️ Estudio de audio.');
      b.disabled = true;
      try { const u = await AZURE.narrar(txt, /\b(the|and|you|is)\b/i.test(txt) ? 'en-US' : 'es-CO', (i, n) => msg(`🎙️ Narrando ${i} de ${n}…`)); guardarArchivo(new Blob([u], {type: 'audio/mpeg'}), nombreArch(v) + '-narracion.mp3', 'audio/mpeg'); msg('✅ Narración lista (mp3). Úsala en tu editor de video.'); }
      catch (er) { msg('😕 ' + esc(er.message)); }
      b.disabled = false;
    };
    $('#gDoc').onclick = async e => {
      const bt = e.currentTarget; tomar(); if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) return msg('Primero conecta Google en Tareas con Aura → ☁️ Google.');
      bt.disabled = true; msg('⏳ Guardando en Google Docs…');
      try {
        const bloques = [{t: 'p', r: [{t: 'Tema: ' + v.tema + ' · ' + (v.formato === 'short' ? 'Short' : v.dur + ' min')}]}].concat(v.guion.split(/\n\s*\n/).map(p => { const m = p.match(/^\[([^\]]+)\]\s*([\s\S]*)/); return m ? [{t: 'h', n: 2, r: [{t: m[1]}]}, {t: 'p', r: [{t: m[2]}]}] : [{t: 'p', r: [{t: p}]}]; }).flat());
        if (v.titulo || v.desc) bloques.push({t: 'h', n: 1, r: [{t: 'Para YouTube'}]}, {t: 'p', r: [{t: 'Título: ', b: true}, {t: v.titulo || ''}]}, {t: 'p', r: [{t: v.desc || ''}]}, {t: 'p', r: [{t: v.tags || ''}]});
        const r = await TGOOGLE.guardarDoc({titulo: 'Guion · ' + (v.titulo || v.tema), materia: 'Canal de YouTube', bloques});
        msg(`✅ Guardado en el Drive (carpeta «Canal de YouTube»). <a class="link" href="${esc(r.url)}" target="_blank" rel="noopener">Abrir el documento</a>`);
      } catch (er) { msg('😕 ' + esc(er.message)); }
      bt.disabled = false;
    };
  }

  // ---------- 🏷️ título, descripción y etiquetas ----------
  function textosLocales(v) {
    const t = v.tema, corto = v.formato === 'short';
    const titulos = [`${t}: lo que nadie te contó 🤯`, `Aprende ${t} en ${corto ? '1 minuto' : v.dur + ' minutos'}`, `¿Sabías esto de ${t}?`, `${t} explicado fácil ✨`, `3 datos increíbles de ${t}`].map(x => x.charAt(0).toUpperCase() + x.slice(1));
    const capitulos = corto ? '' : '\n\nCapítulos:\n' + (v.guion.match(/\[([^\]·]+)·\s*([\d:]+)\]/g) || []).map(x => { const m = x.match(/\[([^\]·]+)·\s*([\d:]+)\]/); return `${m[2]} ${m[1].trim().charAt(0) + m[1].trim().slice(1).toLowerCase()}`; }).join('\n');
    const palabras = [...new Set(norm(t).split(/\s+/).filter(w => w.length > 3))];
    const desc = `En este video aprendemos sobre ${t} de forma fácil y divertida. ${sinEtiquetas(v.guion).slice(0, 160)}…${capitulos}\n\n¿Qué aprendiste? Cuéntamelo en los comentarios 💬\n${palabras.slice(0, 4).map(w => '#' + w).join(' ')} #aprende #educacion${corto ? ' #shorts' : ''}`;
    return {titulos, desc, tags: palabras.concat(['aprender', 'educación', 'para niños', 'curiosidades']).slice(0, 12).join(', ')};
  }
  function textos() {
    const v = actual(); if (!v) { toast('Primero elige una idea o escribe un guion'); return ideas(); }
    view.innerHTML = cab('🏷️ Título y descripción', `<p class="muted">Video: <b>${esc(v.tema)}</b>. El título ideal tiene menos de 60 letras; la descripción empieza con lo más importante.</p>
      <div class="row" style="gap:6px"><button id="tLoc">📄 Proponer</button>${cerebro() ? '<button class="sec" id="tIA">🧠 Aura los escribe</button>' : ''}</div>
      <div id="tTit" class="opts" style="margin-top:8px"></div>
      <label style="margin-top:8px;display:block">Título</label><input id="tTitulo" value="${esc(v.titulo || '')}" maxlength="100"><small class="muted" id="tN"></small>
      <label style="margin-top:8px;display:block">Descripción</label><textarea id="tDesc" rows="8">${esc(v.desc || '')}</textarea>
      <label style="margin-top:8px;display:block">Etiquetas (separadas por coma)</label><input id="tTags" value="${esc(v.tags || '')}">
      <div class="row" style="gap:6px;margin-top:8px"><button class="sec" id="tGuard">💾 Guardar</button><button class="sec" id="tCop">📋 Copiar todo</button></div>`);
    const n = () => { const l = $('#tTitulo').value.length; $('#tN').textContent = `${l} letras${l > 60 ? ' · ⚠️ muy largo, en el celular se corta' : ''}`; };
    $('#tTitulo').oninput = n; n();
    const poner = r => { $('#tTit').innerHTML = (r.titulos || []).map(x => `<button style="text-align:left" data-t="${esc(x)}">🏷️ ${esc(x)}</button>`).join(''); view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { $('#tTitulo').value = b.dataset.t; n(); }); if (r.desc) $('#tDesc').value = r.desc; if (r.tags) $('#tTags').value = r.tags; };
    const tomar = () => { v.titulo = $('#tTitulo').value.trim(); v.desc = $('#tDesc').value; v.tags = $('#tTags').value; ponerActual(v); };
    $('#tLoc').onclick = () => poner(textosLocales(v));
    if ($('#tIA')) $('#tIA').onclick = e => pensando(e.currentTarget, async () => {
      const t = await CEREBRO.texto(`Para este video de YouTube sobre «${v.tema}» (${v.formato === 'short' ? 'Short' : v.dur + ' minutos'}) escribe: 5 títulos con gancho de máximo 60 letras, una descripción (primeras 2 líneas atractivas, luego un resumen${v.formato === 'short' ? '' : ' y capítulos con minutos tomados del guion'}, una pregunta para comentarios y 5 hashtags) y 12 etiquetas. ${REGLAS_IA}
Responde exactamente así:
TITULOS:
- …
DESCRIPCION:
…
ETIQUETAS:
a, b, c
Guion:
${v.guion.slice(0, 3000)}`, {crudo: true, max: 1200});
      const tit = (t.split(/DESCRIPCI[OÓ]N:/i)[0].split(/T[IÍ]TULOS:/i)[1] || '').split('\n').map(x => x.replace(/^[\s\-*•\d.)]+/, '').replace(/\*\*/g, '').trim()).filter(Boolean);
      const desc = ((t.split(/DESCRIPCI[OÓ]N:/i)[1] || '').split(/ETIQUETAS:/i)[0] || '').trim(), tags = (t.split(/ETIQUETAS:/i)[1] || '').trim().replace(/\n/g, ', ');
      poner({titulos: tit.slice(0, 6), desc, tags});
    });
    $('#tGuard').onclick = () => { tomar(); toast('Guardado 💾'); };
    $('#tCop').onclick = () => { tomar(); const txt = `${v.titulo}\n\n${v.desc}\n\nEtiquetas: ${v.tags}`; try { navigator.clipboard.writeText(txt).then(() => toast('Copiado 📋'), () => toast('No se pudo copiar')); } catch (e) { toast('No se pudo copiar'); } };
    if (!v.titulos || !v.desc) poner(textosLocales(v));
  }

  // ---------- 🖼️ miniatura ----------
  const FONDOS = [['#FF512F', '#F09819'], ['#7F00FF', '#E100FF'], ['#00C6FF', '#0072FF'], ['#11998E', '#38EF7D'], ['#FC466B', '#3F5EFB'], ['#232526', '#414345']];
  function miniatura() {
    const v = actual(), m = Object.assign({l1: (v && (v.titulo || v.tema) || 'MI VIDEO').toUpperCase().slice(0, 22), l2: '¡INCREÍBLE!', emoji: '🤯', fondo: 0, tam: 1, vertical: v && v.formato === 'short'}, store.get('yt_mini', {}));
    let foto = null;
    view.innerHTML = cab('🖼️ Miniatura', `<p class="muted">La miniatura es lo primero que ven: pocas palabras, letras grandes, una cara o un emoji. Tamaño de YouTube: 1280 × 720.</p>
      <canvas id="mCan" style="width:100%;border-radius:12px;background:#000"></canvas>
      <label>Línea 1</label><input id="mL1" value="${esc(m.l1)}" maxlength="30"><label>Línea 2 (resaltada)</label><input id="mL2" value="${esc(m.l2)}" maxlength="30">
      <div class="row" style="gap:6px;margin-top:6px"><input id="mEmo" value="${esc(m.emoji)}" style="width:80px" maxlength="4"><label class="row" style="gap:4px;flex-wrap:nowrap">Letra <input type="range" id="mTam" min="0.6" max="1.5" step="0.05" value="${m.tam}"></label>
      <label class="row" style="gap:4px;flex-wrap:nowrap"><input type="checkbox" id="mVer" style="width:auto" ${m.vertical ? 'checked' : ''}> Vertical (Shorts)</label></div>
      <div class="row" style="gap:6px;margin-top:6px">${FONDOS.map((f, i) => `<button class="sm" data-f="${i}" style="background:linear-gradient(135deg,${f[0]},${f[1]});width:40px;height:32px" title="Fondo ${i + 1}"></button>`).join('')}</div>
      <label style="margin-top:6px;display:block">📷 Foto (opcional, sin uniforme ni datos de tu casa)</label><input type="file" id="mFoto" accept="image/*">
      <div class="row" style="gap:6px;margin-top:8px"><button id="mGuar">💾 Guardar imagen</button><button class="sec" id="mDrive">☁️ Al Drive del canal</button></div><div id="mMsg" class="muted"></div>`);
    const can = $('#mCan'), ctx = can.getContext('2d');
    const dibujar = () => {
      m.l1 = $('#mL1').value; m.l2 = $('#mL2').value; m.emoji = $('#mEmo').value; m.tam = +$('#mTam').value; m.vertical = $('#mVer').checked; store.set('yt_mini', m);
      const W = m.vertical ? 1080 : 1280, H = m.vertical ? 1920 : 720; can.width = W; can.height = H;
      const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, FONDOS[m.fondo][0]); g.addColorStop(1, FONDOS[m.fondo][1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (foto) { const r = Math.max((m.vertical ? W : W * .5) / foto.width, (m.vertical ? H * .5 : H) / foto.height), fw = foto.width * r, fh = foto.height * r; ctx.save(); ctx.beginPath(); m.vertical ? ctx.rect(0, H * .5, W, H * .5) : ctx.rect(W * .5, 0, W * .5, H); ctx.clip(); ctx.drawImage(foto, m.vertical ? (W - fw) / 2 : W * .5 + (W * .5 - fw) / 2, m.vertical ? H * .5 + (H * .5 - fh) / 2 : (H - fh) / 2, fw, fh); ctx.restore(); }
      ctx.font = `${m.vertical ? 260 : 220}px "Noto Color Emoji","Segoe UI Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (m.emoji) ctx.fillText(m.emoji, m.vertical ? W * .78 : (foto ? W * .38 : W * .8), m.vertical ? H * .38 : H * .62);
      const linea = (t, y, tam, color, fondoTxt) => {
        if (!t) return; ctx.font = `900 ${Math.round(tam * m.tam)}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'left';
        const ancho = Math.min(ctx.measureText(t).width, (m.vertical ? W : (foto ? W * .5 : W * .7)) - 80);
        if (fondoTxt) { ctx.fillStyle = fondoTxt; ctx.fillRect(40, y - tam * m.tam * .6, ancho + 40, tam * m.tam * 1.15); }
        ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(t, 60, y, ancho); ctx.fillStyle = color; ctx.fillText(t, 60, y, ancho);
      };
      linea(m.l1, m.vertical ? H * .14 : H * .3, m.vertical ? 120 : 110, '#fff');
      linea(m.l2, m.vertical ? H * .26 : H * .55, m.vertical ? 130 : 120, '#FFEB3B', 'rgba(0,0,0,.35)');
    };
    ['mL1', 'mL2', 'mEmo', 'mTam', 'mVer'].forEach(id => $('#' + id).oninput = dibujar); $('#mVer').onchange = dibujar;
    view.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { m.fondo = +b.dataset.f; dibujar(); });
    $('#mFoto').onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { foto = img; dibujar(); }; img.src = URL.createObjectURL(f); };
    const png = () => new Promise(ok => can.toBlob(ok, 'image/png'));
    $('#mGuar').onclick = async () => guardarArchivo(await png(), nombreArch(v) + '-miniatura.png', 'image/png');
    $('#mDrive').onclick = async e => {
      const bt = e.currentTarget; if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) return ($('#mMsg').textContent = 'Primero conecta Google en Tareas con Aura → ☁️ Google.');
      bt.disabled = true; $('#mMsg').textContent = '⏳ Subiendo…';
      try { const r = await TGOOGLE.subirArchivo(await png(), nombreArch(v) + '-miniatura.png', 'Canal de YouTube'); $('#mMsg').innerHTML = '✅ En el Drive, carpeta «Canal de YouTube». ' + (r.url ? `<a class="link" href="${esc(r.url)}" target="_blank" rel="noopener">Abrir</a>` : ''); }
      catch (er) { $('#mMsg').textContent = '😕 ' + er.message; }
      bt.disabled = false;
    };
    dibujar();
  }

  // ---------- 🎥 teleprompter ----------
  function prompter() {
    const v = actual(), txt = v && v.guion ? v.guion : 'Escribe tu guion en 📝 Guion y aparecerá aquí para leerlo mientras grabas.';
    const o = Object.assign({vel: 40, tam: 34, espejo: false}, store.get('yt_prompter', {}));
    const cap = document.createElement('div'); cap.id = 'ytPrompter';
    cap.style.cssText = 'position:fixed;inset:0;background:#000;color:#fff;z-index:9999;display:flex;flex-direction:column';
    cap.innerHTML = `<div class="row" style="gap:6px;padding:8px;background:#222;flex-wrap:wrap"><button id="pPlay">▶️ Empezar</button><button class="sec sm" id="pIni">⏮️</button>
      <label class="row" style="gap:4px;flex-wrap:nowrap;color:#fff">🐢<input type="range" id="pVel" min="10" max="120" value="${o.vel}">🐇</label>
      <label class="row" style="gap:4px;flex-wrap:nowrap;color:#fff">A<input type="range" id="pTam" min="20" max="70" value="${o.tam}"></label>
      <label class="row" style="gap:4px;flex-wrap:nowrap;color:#fff"><input type="checkbox" id="pEsp" style="width:auto" ${o.espejo ? 'checked' : ''}>Espejo</label><button class="sec sm" id="pCer">✖ Cerrar</button></div>
      <div id="pCaja" style="flex:1;overflow:hidden;position:relative"><div id="pTxt" style="position:absolute;left:6%;right:6%;top:45%;line-height:1.5;font-weight:700;white-space:pre-wrap"></div>
      <div style="position:absolute;left:0;right:0;top:45%;border-top:3px solid #E91E63;opacity:.6"></div></div>`;
    document.body.appendChild(cap);
    const t = $('#pTxt'); t.textContent = txt.replace(/\[[^\]]*\]\s*/g, '\n'); let y = 0, corre = false, ult = 0, raf = 0;
    const aplicar = () => { o.vel = +$('#pVel').value; o.tam = +$('#pTam').value; o.espejo = $('#pEsp').checked; store.set('yt_prompter', o); t.style.fontSize = o.tam + 'px'; t.style.transform = `translateY(${-y}px)` + (o.espejo ? ' scaleX(-1)' : ''); };
    const paso = ts => { if (corre) { y += o.vel * Math.min(.1, (ts - (ult || ts)) / 1000); if (y > t.scrollHeight) corre = false; aplicar(); } ult = ts; raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
    $('#pPlay').onclick = () => { corre = !corre; ult = 0; $('#pPlay').textContent = corre ? '⏸️ Pausa' : '▶️ Seguir'; };
    $('#pIni').onclick = () => { y = 0; aplicar(); };
    ['pVel', 'pTam', 'pEsp'].forEach(id => $('#' + id).oninput = aplicar); $('#pEsp').onchange = aplicar;
    const cerrar = () => { cancelAnimationFrame(raf); cap.remove(); };
    $('#pCer').onclick = cerrar; cleanup = cerrar; aplicar();
  }

  // ---------- 📅 plan de videos ----------
  function plan() {
    const l = lista();
    view.innerHTML = cab('📅 Mis videos', `<p class="muted">Un video por semana es una buena meta. Toca un video para seguir trabajándolo.</p>
      <div class="row" style="gap:6px"><input id="pNuevo" placeholder="Tema de un video nuevo" style="flex:1;min-width:0"><button id="pAgr">➕</button></div>`) +
      (l.length ? l.map((v, i) => `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><button class="sec" style="flex:1;text-align:left" data-abrir="${i}">${v.formato === 'short' ? '📱' : '🖥️'} ${esc(v.titulo || v.tema)}</button></div>
        <div class="row" style="gap:6px;margin-top:6px"><select data-est="${i}" style="width:auto">${ESTADOS.map((e, k) => `<option value="${k}" ${v.estado === k ? 'selected' : ''}>${e}</option>`).join('')}</select>
        <input type="date" data-fec="${i}" value="${esc(v.fecha || '')}" style="width:auto" title="Fecha para publicar"><button class="sec sm" data-quitar="${i}" title="Quitar del plan">🗑️</button></div></div>`).join('') : '<div class="card muted">Aún no hay videos. Empieza en 💡 Ideas.</div>');
    $('#pAgr').onclick = () => { const t = $('#pNuevo').value.trim(); if (!t) return; ponerActual(nuevo(t)); plan(); };
    view.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => { store.set('yt_actual', l[+b.dataset.abrir].id); guion(); });
    view.querySelectorAll('[data-est]').forEach(s => s.onchange = () => { l[+s.dataset.est].estado = +s.value; guardar(l); if (+s.value === 4) stars(2); });
    view.querySelectorAll('[data-fec]').forEach(s => s.onchange = () => { l[+s.dataset.fec].fecha = s.value; guardar(l); });
    view.querySelectorAll('[data-quitar]').forEach(b => b.onclick = () => { const i = +b.dataset.quitar; modal(`<h2>¿Quitar «${esc(l[i].titulo || l[i].tema)}» del plan?</h2><p>Se borra solo de esta tablet. Lo que guardaste en Google Docs sigue igual.</p><div class="row"><button data-si>Sí, quitar</button><button class="sec" data-cerrar>No</button></div>`, mm => { mm.querySelector('[data-si]').onclick = () => { l.splice(i, 1); guardar(l); cerrarModal(); plan(); }; }); });
  }

  // ---------- 🛡️ canal seguro ----------
  function seguro() {
    const c = canal();
    view.innerHTML = cab('🛡️ Canal seguro', `<label>Nombre del canal (sin tu nombre completo)</label><input id="cNom" value="${esc(c.nombre)}" placeholder="Ej.: Aprende con J">
      <label style="margin-top:6px;display:block">¿Para quién son tus videos?</label><input id="cPub" value="${esc(c.publico)}">
      <button class="sec" id="cGuard" style="margin-top:8px">💾 Guardar</button>`) +
      `<div class="card"><h3 style="margin-top:0">✅ Antes de publicar, revisa</h3><div class="opts">${['No digo mi nombre completo, mi colegio, mi barrio ni dónde vivo', 'No se ve el uniforme, la placa de la casa ni la calle', 'La música es de la Biblioteca de audio de YouTube (sin derechos de autor)', 'No uso personajes, canciones ni videos de otros', 'Papá o mamá vio el video antes de subirlo', 'Si el video es para niños, lo marco como «Contenido creado para niños»'].map((x, i) => `<label class="row" style="flex-wrap:nowrap;gap:8px"><input type="checkbox" data-ck="${i}" style="width:auto" ${(store.get('yt_check', [])[i]) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></div>
      <div class="card"><h3 style="margin-top:0">📺 Cómo crear el canal (con papá)</h3><ol>
        <li>En Colombia se puede manejar una cuenta de Google propia desde los <b>14 años</b>. Si es menor, papá la administra con Family Link.</li>
        <li>Entra a <b>youtube.com</b> o a la app de YouTube con la cuenta de Google, toca la foto de perfil → <b>Crear un canal</b>.</li>
        <li>Pon el nombre del canal (sin el nombre completo) y una foto que no sea de tu cara si prefieres.</li>
        <li>En <b>YouTube Studio → Configuración → Canal → Configuración avanzada</b> elige si el canal es «creado para niños».</li>
        <li>En <b>Permisos</b> agrega a papá como administrador, para que revise videos y comentarios.</li>
        <li>Para ganar dinero (monetizar) hace falta ser mayor de edad: lo maneja papá con su propia cuenta de AdSense.</li></ol>
        <p class="muted">La app no sube videos ni entra a YouTube: tú los subes desde YouTube Studio cuando estén listos.</p></div>`;
    $('#cGuard').onclick = () => { store.set('yt_canal', {nombre: $('#cNom').value.trim(), publico: $('#cPub').value.trim() || 'niños y jóvenes'}); toast('Guardado 💾'); };
    view.querySelectorAll('[data-ck]').forEach(b => b.onchange = () => { const a = store.get('yt_check', []); a[+b.dataset.ck] = b.checked; store.set('yt_check', a); });
  }

  // ---------- utilidades ----------
  const nombreArch = v => String((v && (v.titulo || v.tema)) || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'video';
  function guardarArchivo(blob, nombre, mime) {
    const r = new FileReader();
    r.onload = () => {
      const b64 = String(r.result).split(',')[1];
      if (typeof Android !== 'undefined' && Android.guardarComo) { Android.guardarComo(b64, nombre, mime); window.onGuardadoComo = t => toast(t); return; }
      saveDataUrl(r.result, nombre);
    };
    r.readAsDataURL(blob);
  }

  return {inicio, ideas, guion, textos, miniatura, prompter, plan, seguro, ideasLocales, guionLocal, textosLocales};
})();
R.youtube = () => YT.inicio();
