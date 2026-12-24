// Aprende y Juega · Aura en modo agente
// Entiende ÓRDENES y las ejecuta de verdad, no solo responde:
// - busca y descarga libros gratis (Proyecto Gutenberg) a la biblioteca de la tablet y los abre para leer;
// - busca en la enciclopedia y lo guarda para leer sin internet;
// - abre cualquier sección de la app;
// - habilidades: recetas con nombre que Aura sabe hacer (las de fábrica y las que crea Jana o papá);
// - ayudantes: reparte una tarea grande en varias y las hace al mismo tiempo;
// - ideas para mejorar la app (se guardan y se pueden enviar a papá) y ajustes de la app (modo liviano, letra).
// Con la clave de Groq, Aura decide sola qué herramientas usar (llamadas a herramientas). Sin internet usa reglas.
'use strict';
const AGENTE = (() => {
  const H = () => HACI._;
  const n0 = s => norm(String(s || '')).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const hayGroq = () => { try { return !!H().groqClave() && navigator.onLine !== false; } catch (e) { return false; } };
  const hayAzure = () => typeof AZCEREBRO !== 'undefined' && AZCEREBRO.usable();

  // ---------- descargas: primero normal; si la página bloquea (CORS), la baja el teléfono ----------
  const pendientes = {};
  window.__traer = (id, ok, texto) => { const p = pendientes[id]; if (!p) return; delete pendientes[id]; ok ? p.ok(texto) : p.no(new Error(texto || 'No se pudo descargar')); };
  function bajarNativo(url) {
    return new Promise((ok, no) => {
      const id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      pendientes[id] = {ok, no};
      setTimeout(() => { if (pendientes[id]) { delete pendientes[id]; no(new Error('La descarga tardó demasiado')); } }, 60000);
      Android.traerUrl(id, url);
    });
  }
  async function bajar(url, ms = 20000) {
    try {
      const r = await H().conTiempo(fetch(url), ms);
      if (r.ok) return await r.text();
    } catch (e) { }
    if (typeof Android !== 'undefined' && Android.traerUrl) return bajarNativo(url);
    throw new Error('No se pudo descargar. Revisa el internet.');
  }
  const seguro = t => { try { return typeof SEGURIDAD === 'undefined' || SEGURIDAD.revisar(t).ok; } catch (e) { return true; } };

  // ---------- libros (Proyecto Gutenberg vía Gutendex: dominio público) ----------
  const textoDe = f => { const e = Object.entries(f || {}).find(([k]) => /^text\/plain/.test(k) && !/\.zip$/.test(f[k])); return e ? e[1] : null; };
  async function buscarLibros(consulta, idioma) {
    const pedir = async lang => {
      const d = JSON.parse(await bajar('https://gutendex.com/books/?' + (lang ? 'languages=' + lang + '&' : '') + 'search=' + encodeURIComponent(consulta.slice(0, 80))));
      return (d.results || []).filter(l => textoDe(l.formats) && seguro(l.title + ' ' + (l.subjects || []).join(' ')) && !/erotic|sexual/i.test((l.subjects || []).join(' ')))
        .map(l => ({id: l.id, titulo: l.title, autor: (l.authors || []).map(a => a.name.split(', ').reverse().join(' ')).join(', '), idioma: (l.languages || [])[0], url: textoDe(l.formats), descargas: l.download_count || 0}));
    };
    let res = await pedir(idioma || 'es');
    if (!res.length && idioma !== 'en') res = await pedir('');
    return res.sort((a, b) => b.descargas - a.descargas).slice(0, 8);
  }
  async function descargarLibro(libro, paso) {
    const ya = await H().DB.get('libro:' + libro.url);
    if (ya) return ya;
    if (paso) paso(`⬇️ Descargando «${esc(libro.titulo)}»…`);
    let t = String(await bajar(libro.url, 45000)).replace(/\r/g, '');
    const ini = t.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i), fin = t.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
    if (ini >= 0) t = t.slice(t.indexOf('\n', ini) + 1, fin > ini ? fin : undefined);
    const x = {id: 'libro:' + libro.url, tipo: 'libro', titulo: libro.titulo + (libro.autor ? ' — ' + libro.autor : ''), texto: t.trim().slice(0, 1500000), fecha: Date.now()};
    await H().DB.put(x);
    try { HACI.registrar('lectura', {tema: libro.titulo}); } catch (e) { }
    return x;
  }
  async function buscarLibroGuardado(texto) {
    const ws = n0(texto).split(' ').filter(w => w.length > 3);
    const items = (await H().DB.todos()).filter(x => x.tipo === 'libro');
    let mejor = null, p = 0;
    for (const it of items) { const t = n0(it.titulo), s = ws.filter(w => t.includes(w)).length; if (s > p) { p = s; mejor = it; } }
    return mejor;
  }

  // ---------- enciclopedia ----------
  async function enciclopedia(tema) {
    const s = JSON.parse(await bajar('https://es.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=1&srsearch=' + encodeURIComponent(tema)));
    const t = ((s.query || {}).search || [])[0]; if (!t) return null;
    const d = JSON.parse(await bajar('https://es.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t.title.replace(/ /g, '_'))));
    if (!seguro(d.title + ' ' + d.extract)) return null;
    return {titulo: d.title, texto: d.extract || ''};
  }

  // ---------- habilidades ----------
  const FABRICA = [
    {nombre: 'Resumen de lectura', instrucciones: 'Resume el texto o tema en 5 ideas clave con palabras sencillas, luego 3 preguntas de comprensión con sus respuestas.'},
    {nombre: 'Plan de estudio', instrucciones: 'Arma un plan de estudio por días (máximo 7) con metas pequeñas, tiempos de 20 minutos y un repaso final.'},
    {nombre: 'Repaso para examen', instrucciones: 'Haz 10 preguntas de práctica de opción múltiple sobre el tema, con la respuesta correcta y una explicación corta de cada una.'},
    {nombre: 'Mapa conceptual', instrucciones: 'Organiza el tema como mapa conceptual en lista anidada: idea central, 3 a 5 ramas y ejemplos en cada rama.'},
    {nombre: 'Cuento creativo', instrucciones: 'Escribe un cuento corto, alegre y apropiado para una niña de 9 años sobre lo que se pida, con título, inicio, nudo y desenlace.'},
    {nombre: 'Clase de inglés', instrucciones: 'Enseña el tema en inglés sencillo: 8 palabras con traducción, 4 oraciones de ejemplo y un mini reto para practicar.'},
    {nombre: 'Corregir mi texto', instrucciones: 'Corrige ortografía, tildes, puntuación y redacción del texto; muestra el texto corregido y explica cada cambio en una lista corta.'}
  ];
  const habilidades = () => FABRICA.map(h => ({...h, fabrica: true})).concat(store.get('aura_habilidades', []));
  function crearHabilidad(nombre, instrucciones) {
    nombre = String(nombre || '').trim().slice(0, 40); instrucciones = String(instrucciones || '').trim().slice(0, 600);
    if (!nombre || !instrucciones) throw new Error('A la habilidad le falta el nombre o lo que debe hacer');
    if (!seguro(nombre + ' ' + instrucciones)) throw new Error('Esa habilidad no es apropiada');
    const l = store.get('aura_habilidades', []).filter(h => n0(h.nombre) !== n0(nombre));
    l.push({nombre, instrucciones, creada: Date.now(), usos: 0}); store.set('aura_habilidades', l.slice(-40));
    return {nombre, instrucciones};
  }
  const buscarHabilidad = t => { const k = n0(t); return habilidades().find(h => k.includes(n0(h.nombre))) || habilidades().find(h => n0(h.nombre).includes(k) && k.length > 3); };
  async function usarHabilidad(h, entrada, onText) {
    const l = store.get('aura_habilidades', []), i = l.findIndex(x => x.nombre === h.nombre); if (i >= 0) { l[i].usos = (l[i].usos || 0) + 1; store.set('aura_habilidades', l); }
    return pensarSolo(`Usa tu habilidad «${h.nombre}». Instrucciones de la habilidad: ${h.instrucciones}\n\nSobre esto: ${entrada || '(elige tú un tema útil para la estudiante)'}`, {onText, max: 2500});
  }

  // ---------- un «cerebro» sin pintar en el chat (lo usan las habilidades y los ayudantes) ----------
  async function pensarSolo(texto, op = {}) {
    if (!IA.lista() || !IA.enLinea()) throw new Error('Necesito internet y la clave de Groq o Gemini para esto');
    const t = await IA.llamar([{text: texto}], {max: op.max || 2000, onText: op.onText ? x => op.onText(limpiarHtml(H().mdAHtml(x))) : null, compleja: op.compleja});
    const html = limpiarHtml(H().mdAHtml(t));
    return typeof SEGURIDAD !== 'undefined' && SEGURIDAD.limpiarSalida ? SEGURIDAD.limpiarSalida(html) : html;
  }

  // ---------- ayudantes: varias tareas al mismo tiempo ----------
  async function ayudantes(tareas, salida) {
    tareas = tareas.map(t => String(t).trim()).filter(Boolean).slice(0, 5);
    const est = tareas.map(() => '⏳');
    const tablero = () => `<b>🤝 ${tareas.length} ayudantes trabajando a la vez</b><ol>${tareas.map((t, i) => `<li>${est[i]} ${esc(t)}</li>`).join('')}</ol>`;
    salida.paso(tablero());
    const res = await Promise.all(tareas.map(async (t, i) => {
      try {
        const libro = await intentarSinPintar(t);
        const r = libro || await pensarSolo(`Eres un ayudante de Aura. Haz SOLO esta parte de un trabajo más grande y entrégala completa y breve: ${t}`, {max: 1500});
        est[i] = '✅'; salida.paso(tablero()); return r;
      } catch (e) { est[i] = '😕'; salida.paso(tablero()); return '😕 ' + esc(e.message); }
    }));
    return tablero() + res.map((r, i) => `<hr><p><b>${i + 1}. ${esc(tareas[i])}</b></p>${r}`).join('');
  }
  // Las órdenes de libro dentro de un ayudante (sin pintar en el chat)
  async function intentarSinPintar(t) {
    const p = pedidoLibro(t); if (!p) return null;
    const l = await buscarLibros(p.consulta, p.idioma); if (!l.length) return `No encontré libros gratis de «${esc(p.consulta)}».`;
    const x = await descargarLibro(l[0]); return `📚 Descargué <b>${esc(x.titulo)}</b> a tu biblioteca. Ábrelo en 🔎 Bibliotecas → 💾 Guardado.`;
  }
  function partirTareas(q) {
    let t = String(q).replace(/^(por favor|aura|haci)[, ]+/i, '').replace(/^(haz|realiza|resuelve|hazme)\s+(estas|varias|las siguientes)\s+(tareas|cosas)\s*(al mismo tiempo|a la vez)?\s*:?/i, '');
    const partes = t.split(/\s*(?:\n+|;|\s\d+[.)]\s|,?\s+y\s+(?:luego|despu[eé]s|adem[aá]s|tambi[eé]n|al mismo tiempo)\s+)\s*/i).map(x => x.trim()).filter(x => x.length > 3);
    return partes;
  }

  // ---------- ideas para mejorar la app ----------
  function guardarIdea(idea) {
    idea = String(idea || '').trim().slice(0, 500); if (!idea) return;
    const l = store.get('aura_ideas', []); l.push({idea, fecha: Date.now(), de: (H().nombre && H().nombre()) || ''}); store.set('aura_ideas', l.slice(-60));
  }
  const mapaApp = () => SECCIONES.map(s => `${s.id}: ${s.t}${s.d ? ' (' + s.d + ')' : ''}`).join('; ');

  // ---------- reglas sin internet / sin Groq ----------
  function pedidoLibro(q) {
    const n = n0(q);
    if (!/\b(libro|libros|cuento|cuentos|novela|novelas|obra|fabula|fabulas|leyendas?|poemas?)\b/.test(n)) return null;
    if (!/\b(busc\w*|descarg\w*|baj(a|alo|ala|ame|ar|amelo)|consig\w*|quiero leer|quiero un|dame|damelo|traeme|traemelo|encuentr\w*|ponme|agreg\w*|anad\w*|guard\w*)\b/.test(n)) return null;
    const idioma = /\b(en ingles|in english|ingles)\b/.test(n) ? 'en' : 'es';
    let c = ' ' + n + ' ';
    c = c.replace(/\b(por favor|porfa|aura|haci|oye|quiero leer|quiero un|quiero una|quiero|me puedes|puedes|podrias|necesito)\b/g, ' ')
      .replace(/\b(busc\w*|descarg\w*|baj(a|alo|ala|ame|ar|amelo)|consig\w*|dame|damelo|traeme|traemelo|encuentr\w*|ponme|agreg\w*|anad\w*|guard\w*|y|lo|la|me|mi|tu|su|lee\w*)\b/g, ' ')
      .replace(/\b(a|en|para) (la|mi) (biblioteca|tablet|app)\b|\bpara leer(lo)?\b|\ben (espanol|ingles)\b|\bgratis\b|\bin english\b/g, ' ')
      .replace(/\b(un|una|el|la|los|las|unos|unas)\b/g, ' ')
      .replace(/\b(libros?|novelas?|obras?)\b( (llamad[oa]s?|titulad[oa]s?|que se llama|de|del|sobre|acerca de))?/g, ' ')
      .replace(/\s+/g, ' ').trim();
    if (!c) c = /cuento/.test(n) ? 'cuentos' : /fabula/.test(n) ? 'fabulas' : 'cuentos';
    const soloBuscar = /\b(busc\w*|encuentr\w*)\b/.test(n) && !/\b(descarg\w*|baj(a|alo|ala|ame|ar|amelo)|guard\w*|agreg\w*|anad\w*|consig\w*|traeme|traemelo|dame|damelo|para leer\w*|quiero leer|biblioteca)\b/.test(n);
    return {consulta: c, idioma, soloBuscar};
  }
  async function ordenLibro(p, salida) {
    salida.paso(`🔎 Buscando «${esc(p.consulta)}» en libros gratis (Proyecto Gutenberg)…`);
    const l = await buscarLibros(p.consulta, p.idioma);
    if (!l.length) return {html: `😕 No encontré libros gratis de «${esc(p.consulta)}». Los libros gratis son clásicos de dominio público: prueba con un autor o título clásico (por ejemplo «Andersen», «Las mil y una noches», «Pinocho», «Alicia») o pídemelo en inglés.`};
    const lista = `<p class="muted">Otros que encontré:</p>` + l.slice(1, 6).map((x, i) => `<button class="sec sm" style="width:100%;text-align:left;margin:3px 0" data-lb="${i + 1}">📘 ${esc(x.titulo)}${x.autor ? ' — ' + esc(x.autor) : ''}</button>`).join('');
    const enlazar = (d, x0) => {
      if (!d) return;
      d.querySelectorAll('[data-lb]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = '⏳ Descargando…'; try { const x = await descargarLibro(l[+b.dataset.lb]); b.textContent = '✅ ' + x.titulo; b.disabled = false; b.onclick = () => { HACI.cerrar(); HACI.leer(x.id); }; toast('Libro guardado en tu biblioteca 📚'); } catch (e) { b.textContent = '😕 ' + e.message; } });
      const a = d.querySelector('[data-abrir]'); if (a && x0) a.onclick = () => { HACI.cerrar(); HACI.leer(x0.id); };
      const o = d.querySelector('[data-oir]'); if (o && x0) o.onclick = () => HACI.habla(x0.texto.slice(0, 2500), x0.texto.match(/[áéíóúñ¿¡]/i) ? 'es-CO' : 'en-US');
    };
    if (p.soloBuscar) {
      const html = `📚 Encontré estos libros gratis de «${esc(p.consulta)}». Toca uno para descargarlo a tu biblioteca:` + l.slice(0, 6).map((x, i) => `<button class="sec sm" style="width:100%;text-align:left;margin:3px 0" data-lb="${i}">📘 ${esc(x.titulo)}${x.autor ? ' — ' + esc(x.autor) : ''}</button>`).join('');
      return {html, voz: `Encontré ${l.length} libros. Toca el que quieras y lo descargo.`, alPintar: d => enlazar(d)};
    }
    const x = await descargarLibro(l[0], salida.paso);
    const html = `✅ Descargué <b>${esc(x.titulo)}</b> a tu biblioteca (se puede leer sin internet).<div class="row" style="gap:6px;margin-top:6px"><button class="sm" data-abrir>📖 Leer ahora</button><button class="sec sm" data-oir>🔊 Escuchar el inicio</button></div>${l.length > 1 ? lista : ''}`;
    return {html, voz: `Listo. Descargué ${l[0].titulo} a tu biblioteca. ¿Lo abrimos?`, alPintar: d => enlazar(d, x)};
  }

  // ---------- con Groq: Aura decide qué herramientas usar ----------
  const HERRAMIENTAS = () => [
    {type: 'function', function: {name: 'buscar_libros', description: 'Busca libros gratis de dominio público (Proyecto Gutenberg) por título, autor o tema. Devuelve la lista con su número.', parameters: {type: 'object', properties: {consulta: {type: 'string'}, idioma: {type: 'string', enum: ['es', 'en']}}, required: ['consulta']}}},
    {type: 'function', function: {name: 'descargar_libro', description: 'Descarga a la biblioteca de la tablet un libro de la última búsqueda (por su número de la lista, empezando en 1).', parameters: {type: 'object', properties: {numero: {type: 'integer'}}, required: ['numero']}}},
    {type: 'function', function: {name: 'abrir_libro', description: 'Abre para leer un libro ya descargado (por parte de su título).', parameters: {type: 'object', properties: {titulo: {type: 'string'}}, required: ['titulo']}}},
    {type: 'function', function: {name: 'abrir_seccion', description: 'Abre una sección de la app. Secciones: ' + mapaApp(), parameters: {type: 'object', properties: {id: {type: 'string', enum: SECCIONES.map(s => s.id)}}, required: ['id']}}},
    {type: 'function', function: {name: 'buscar_enciclopedia', description: 'Busca un tema en Wikipedia en español y lo guarda en la biblioteca para leer sin internet.', parameters: {type: 'object', properties: {tema: {type: 'string'}}, required: ['tema']}}},
    {type: 'function', function: {name: 'crear_habilidad', description: 'Crea una habilidad nueva de Aura (una receta con nombre que se puede volver a usar).', parameters: {type: 'object', properties: {nombre: {type: 'string'}, instrucciones: {type: 'string'}}, required: ['nombre', 'instrucciones']}}},
    {type: 'function', function: {name: 'usar_habilidad', description: 'Usa una habilidad. Habilidades: ' + habilidades().map(h => h.nombre).join(', '), parameters: {type: 'object', properties: {nombre: {type: 'string'}, entrada: {type: 'string'}}, required: ['nombre']}}},
    {type: 'function', function: {name: 'ayudantes_en_paralelo', description: 'Reparte un trabajo en 2 a 5 partes independientes y las hace todas al mismo tiempo con ayudantes. Úsalo para tareas grandes o pedidos de varias cosas.', parameters: {type: 'object', properties: {tareas: {type: 'array', items: {type: 'string'}}}, required: ['tareas']}}},
    {type: 'function', function: {name: 'guardar_idea_mejora', description: 'Guarda una idea para mejorar la app Aprende y Juega (papá la ve y la puede programar en una actualización).', parameters: {type: 'object', properties: {idea: {type: 'string'}}, required: ['idea']}}},
    {type: 'function', function: {name: 'ajustar_app', description: 'Cambia ajustes de la app: modo liviano (más rápida en tablets sencillas) y tamaño de letra para leer (14 a 30).', parameters: {type: 'object', properties: {modo_liviano: {type: 'boolean'}, letra_lectura: {type: 'integer'}}}}},
    {type: 'function', function: {name: 'mi_plan_de_hoy', description: 'Muestra el plan de estudio de hoy de la estudiante.', parameters: {type: 'object', properties: {}}}}
  ];
  async function ejecutar(nombre, a, estado, salida) {
    switch (nombre) {
      case 'buscar_libros': {
        salida.paso(`🔎 Buscando libros: «${esc(a.consulta)}»…`);
        estado.libros = await buscarLibros(String(a.consulta || ''), a.idioma);
        return estado.libros.length ? estado.libros.map((l, i) => ({numero: i + 1, titulo: l.titulo, autor: l.autor, idioma: l.idioma})) : {resultado: 'sin resultados (los libros gratis son clásicos de dominio público)'};
      }
      case 'descargar_libro': {
        const l = (estado.libros || [])[(a.numero || 1) - 1]; if (!l) return {error: 'primero busca el libro'};
        const x = await descargarLibro(l, salida.paso); estado.descargado = x;
        return {ok: true, titulo: x.titulo, nota: 'Quedó en la biblioteca; la app muestra un botón para leerlo.'};
      }
      case 'abrir_libro': {
        const x = await buscarLibroGuardado(a.titulo); if (!x) return {error: 'no está descargado'};
        estado.abrir = () => { HACI.cerrar(); HACI.leer(x.id); }; return {ok: true, titulo: x.titulo};
      }
      case 'abrir_seccion': {
        const s = SECCIONES.find(x => x.id === a.id); if (!s) return {error: 'no existe'};
        estado.abrir = () => { HACI.cerrar(); go(s.id); }; return {ok: true, seccion: s.t};
      }
      case 'buscar_enciclopedia': {
        salida.paso(`📖 Buscando «${esc(a.tema)}» en la enciclopedia…`);
        const e = await enciclopedia(String(a.tema || '')); if (!e) return {error: 'sin resultados'};
        await H().DB.put({id: 'wiki:' + e.titulo, tipo: 'wiki', titulo: e.titulo, texto: e.texto, fecha: Date.now()});
        return {titulo: e.titulo, resumen: e.texto.slice(0, 1500), guardado: true};
      }
      case 'crear_habilidad': { const h = crearHabilidad(a.nombre, a.instrucciones); salida.paso(`🧩 Habilidad nueva: «${esc(h.nombre)}»`); return {ok: true, nombre: h.nombre}; }
      case 'usar_habilidad': {
        const h = buscarHabilidad(a.nombre || ''); if (!h) return {error: 'no existe esa habilidad'};
        salida.paso(`🧩 Usando la habilidad «${esc(h.nombre)}»…`);
        estado.extra = (estado.extra || '') + `<hr><p><b>🧩 ${esc(h.nombre)}</b></p>` + await usarHabilidad(h, a.entrada);
        return {ok: true, nota: 'El resultado ya se le muestra a la estudiante; solo comenta en una frase.'};
      }
      case 'ayudantes_en_paralelo': {
        estado.extra = (estado.extra || '') + await ayudantes(a.tareas || [], salida);
        return {ok: true, nota: 'Los resultados de los ayudantes ya se le muestran a la estudiante; resume en dos frases qué se hizo.'};
      }
      case 'guardar_idea_mejora': guardarIdea(a.idea); salida.paso('💡 Idea guardada para papá'); return {ok: true};
      case 'ajustar_app': {
        if (typeof a.letra_lectura === 'number') store.set('haci_letra', Math.max(14, Math.min(30, a.letra_lectura)));
        if (typeof a.modo_liviano === 'boolean') { try { localStorage.setItem('aj_liviano', a.modo_liviano ? '1' : '0'); } catch (e) { } estado.recargar = true; }
        return {ok: true};
      }
      case 'mi_plan_de_hoy': estado.abrir = () => HACI.plan(); return {ok: true};
    }
    return {error: 'herramienta desconocida'};
  }
  async function conHerramientas(q, salida) {
    const conAzure = hayAzure();
    const modelo = conAzure ? '' : (await H().groqModelos())[0];
    const s = H().seccionActual();
    const sistema = IA.reglas() + `
Eres Aura en MODO AGENTE dentro de la app Aprende y Juega (para ${H().nombre() || 'la estudiante'}). Cuando te pidan HACER algo, usa las herramientas: no digas que no puedes si una herramienta lo hace.
- Libros: primero buscar_libros y luego descargar_libro con el más adecuado (si piden «un libro de X», descarga el primero apropiado para una niña). Los libros gratis son clásicos de dominio público.
- Tareas grandes o varias cosas a la vez: ayudantes_en_paralelo con partes independientes.
- Si piden algo que la app no tiene, guárdalo con guardar_idea_mejora y ofrece la alternativa más cercana.
- No puedes reprogramar la app tú misma: para mejorarla guardas ideas, creas habilidades y cambias ajustes.
La estudiante está en «${s.t}». Mapa de la app: ${mapaApp()}.
Al final responde en español, breve y alegre, en Markdown sencillo, diciendo qué hiciste.`;
    const messages = [{role: 'system', content: sistema}, {role: 'user', content: q}];
    const estado = {};
    for (let vuelta = 0; vuelta < 6; vuelta++) {
      let m;
      if (conAzure) m = await AZCEREBRO.completar({messages, tools: HERRAMIENTAS(), tool_choice: 'auto', temperature: 0.3, max_tokens: 1800}, 30000);
      else {
        const r = await H().conTiempo(fetch('https://api.groq.com/openai/v1/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + H().groqClave()},
          body: JSON.stringify({model: modelo, messages, tools: HERRAMIENTAS(), tool_choice: 'auto', temperature: 0.3, max_tokens: 1800})}), 25000);
        if (!r.ok) throw new Error('Groq respondió ' + r.status);
        m = ((await r.json()).choices || [])[0].message || {};
      }
      const llamadas = m.tool_calls || [];
      messages.push({role: 'assistant', content: m.content || '', ...(llamadas.length ? {tool_calls: llamadas} : {})});
      if (!llamadas.length) {
        let html = limpiarHtml(H().mdAHtml(m.content || '✅ Listo.'));
        if (typeof SEGURIDAD !== 'undefined' && SEGURIDAD.limpiarSalida) html = SEGURIDAD.limpiarSalida(html);
        const x = estado.descargado;
        const extra = (x ? `<div class="row" style="gap:6px;margin-top:6px"><button class="sm" data-abrir2>📖 Leer «${esc(x.titulo.slice(0, 40))}»</button></div>` : '') + (estado.extra || '');
        return {html: html + extra, voz: html, alPintar: d => {
          const b = d && d.querySelector('[data-abrir2]'); if (b) b.onclick = () => { HACI.cerrar(); HACI.leer(x.id); };
          if (estado.abrir) setTimeout(estado.abrir, 1200);
          if (estado.recargar) setTimeout(() => location.reload(), 2500);
        }};
      }
      for (const c of llamadas) {
        let a = {}; try { a = JSON.parse(c.function.arguments || '{}'); } catch (e) { }
        let res; try { res = await ejecutar(c.function.name, a, estado, salida); } catch (e) { res = {error: e.message}; }
        messages.push({role: 'tool', tool_call_id: c.id, content: JSON.stringify(res).slice(0, 5000)});
      }
    }
    return {html: '✅ Hice lo que pude. ' + (estado.extra || '')};
  }

  // ---------- puerta de entrada ----------
  const VERBO = /^(?:(?:por favor|porfa|oye|aura|haci|hola)\s+)*(busca|buscame|descarga|descargame|baja|bajame|consigue|consigueme|abre|abreme|crea|creame|haz|hazme|realiza|resuelve|organiza|planea|planifica|guarda|guardame|anota|ponme|pon|muestra|muestrame|lee|leeme|investiga|prepara|preparame|arma|armame|escribe|escribeme|genera|mejora|agrega|anade|usa|activa|desactiva|cambia|traeme|dame|necesito que|quiero que)\b/;
  function esOrden(q) { const n = n0(q); return VERBO.test(n) || /\b(varias tareas|al mismo tiempo|a la vez|habilidad|ayudantes?|agentes?)\b/.test(n); }
  // Devuelve undefined si no es una orden (Haci responde normal); null si ya pintó; o {html, voz, alPintar}
  async function intentar(q, salida) {
    const n = n0(q);
    // libros
    const pl = pedidoLibro(q);
    if (pl && !(hayGroq() && /\by (luego|despues|ademas|tambien)\b/.test(n))) return ordenLibro(pl, salida);
    // crear habilidad: «crea una habilidad llamada X que/para Y»
    const mh = String(q).match(/crea(?:r|me)?\s+(?:una\s+)?habilidad\s+(?:llamada|que se llame|de nombre)?\s*[«"']?([^«»"',:.]{2,40}?)[»"']?\s*(?:que|para|:|,)\s+(.{5,})/i);
    if (mh) { const h = crearHabilidad(mh[1], mh[2]); return {html: `🧩 ¡Aprendí una habilidad nueva! <b>${esc(h.nombre)}</b>: ${esc(h.instrucciones)}<br><small class="muted">Úsala diciendo: «usa la habilidad ${esc(h.nombre)} con …»</small>`, voz: `Aprendí la habilidad ${h.nombre}.`}; }
    if (/\b(mis habilidades|que habilidades|tus habilidades|que sabes hacer|que puedes hacer)\b/.test(n)) return {html: `🧩 <b>Mis habilidades</b>:<ul>${habilidades().map(h => `<li><b>${esc(h.nombre)}</b>${h.fabrica ? '' : ' ✨'}: ${esc(h.instrucciones)}</li>`).join('')}</ul>También puedo <b>buscar y descargar libros</b>, buscar en la enciclopedia, abrir cualquier sección, hacer <b>varias tareas al mismo tiempo</b> con ayudantes y guardar tus ideas para mejorar la app. Crea habilidades nuevas diciendo: «crea una habilidad llamada Poemas que escriba poemas de animales».`, voz: 'Estas son mis habilidades.'};
    // usar habilidad
    const mu = String(q).match(/usa(?:r)?\s+(?:la\s+)?habilidad\s+(?:de\s+)?(.+?)(?:\s+(?:con|sobre|para|de)\s+(.+))?$/i);
    if (mu) {
      const h = buscarHabilidad(mu[1]) || buscarHabilidad(q);
      if (h) { const d = salida.paso(`🧩 Usando la habilidad «${esc(h.nombre)}»…`); const html = await usarHabilidad(h, mu[2] || '', t => salida.paso(t)); return {html, voz: html}; }
    }
    // ideas para mejorar la app
    const mi = String(q).match(/(?:idea|sugerencia|mejora)\s+(?:para\s+(?:mejorar\s+)?la app|para la app)?\s*:?\s*(.{8,})/i);
    if (/\b(guarda|anota|tengo) (una )?(idea|sugerencia)\b|\bidea para (mejorar )?la app\b/.test(n) && mi) { guardarIdea(mi[1]); return {html: `💡 ¡Gran idea! La guardé para papá: «${esc(mi[1])}». Él la puede ver en 🤖 Aura agente → Ideas.`, voz: 'Guardé tu idea para papá.'}; }
    // varias tareas al mismo tiempo
    const partes = partirTareas(q);
    if (partes.length >= 2 && (/\b(varias tareas|al mismo tiempo|a la vez)\b/.test(n) || (esOrden(q) && partes.length >= 2 && partes.every(p => esOrden(p) || p.length > 12)))) {
      if (!IA.lista() || !IA.enLinea()) return {html: 'Para hacer varias tareas a la vez necesito internet y la clave de Groq o Gemini 🌐.'};
      return {html: await ayudantes(partes, salida), voz: `Listo, mis ${partes.length} ayudantes terminaron.`};
    }
    // cualquier otra orden: con Groq, Aura decide qué herramientas usar
    if (esOrden(q) && (hayGroq() || hayAzure()) && !/^(abre|abreme|llevame)\b/.test(n.replace(/^(por favor|aura|haci) /, ''))) {
      try { return await conHerramientas(q, salida); } catch (e) { console.log('herramientas', e); if (hayAzure() === false && hayGroq()) { /* Azure falló: Groq lo intenta */ try { return await conHerramientas(q, salida); } catch (e2) { } } }
    }
    return undefined;
  }
  // Cómo se muestra el avance en el chat de Haci
  function salidaHaci() {
    let d = null;
    return {paso: html => { if (!d) d = H().pintar(html, 'ha'); else d.innerHTML = html; const c = document.getElementById('haciC'); if (c) c.scrollTop = 1e9; return d; }, quitar: () => { if (d) d.remove(); }};
  }

  // ---------- pantalla «🤖 Aura agente» (para papá y Jana) ----------
  function pantalla() {
    $('#title').textContent = 'Aura agente';
    const ideas = store.get('aura_ideas', []), propias = store.get('aura_habilidades', []);
    view.innerHTML = `<div class="card"><div class="row" style="flex-wrap:nowrap;gap:10px">${typeof auraAv === 'function' ? auraAv(46) : '🔮'}<div><b>Aura en modo agente</b><br><span class="muted">Dile a Haci (la burbuja) lo que necesitas y Aura lo hace: «descárgame el libro Pinocho», «haz estas tareas a la vez: resumen de la célula; 10 palabras en inglés de animales; un plan para el examen de sociales», «crea una habilidad llamada Poemas que escriba poemas cortos».</span></div></div>
        <div class="row" style="flex-wrap:nowrap;gap:6px;margin-top:8px"><input id="agQ" placeholder="Escribe una orden para Aura…" style="flex:1;min-width:0"><button id="agGo">▶️</button></div><div id="agR" style="margin-top:8px"></div></div>
      <div class="card"><b>🧩 Habilidades (${habilidades().length})</b><ul>${habilidades().map(h => `<li><b>${esc(h.nombre)}</b>${h.fabrica ? '' : ' ✨'} — <span class="muted">${esc(h.instrucciones)}</span></li>`).join('')}</ul>
        <div class="row" style="gap:6px"><input id="hbN" placeholder="Nombre" style="flex:1;min-width:110px"><input id="hbI" placeholder="Qué debe hacer" style="flex:2;min-width:160px"><button class="sm" id="hbOk">+ Crear</button></div></div>
      <div class="card"><b>💡 Ideas para mejorar la app (${ideas.length})</b>${ideas.length ? `<ol>${ideas.map(i => `<li>${esc(i.idea)} <small class="muted">${new Date(i.fecha).toLocaleDateString('es-CO')}</small></li>`).join('')}</ol><button class="sec sm" id="idEnv">📤 Enviar las ideas a papá</button>` : '<p class="muted">Cuando Jana o Aura tengan una idea, aparece aquí. Papá la puede pedir en una actualización.</p>'}</div>`;
    const correr = async () => {
      const q = $('#agQ').value.trim(); if (!q) return; const R0 = $('#agR');
      const salida = {paso: html => { R0.innerHTML = `<div class="owlm" style="background:#fff;border:2px solid #E9E1FF">${html}</div>`; return R0.firstChild; }};
      salida.paso('<span class="muted">🤖 Trabajando…</span>');
      try {
        let r = await intentar(q, salida);
        if (r === undefined) { const html = await pensarSolo(q, {onText: t => salida.paso(t)}); r = {html, voz: html}; }
        if (r) { const d = salida.paso(r.html); if (r.alPintar) r.alPintar(d); if (r.voz) HACI.habla(r.voz); }
      } catch (e) { salida.paso('😕 ' + esc(e.message)); }
    };
    $('#agGo').onclick = correr;
    $('#agQ').onkeydown = e => { if (e.key === 'Enter') correr(); };
    $('#hbOk').onclick = () => { try { crearHabilidad($('#hbN').value, $('#hbI').value); toast('Habilidad creada 🧩'); pantalla(); } catch (e) { toast(e.message); } };
    const env = $('#idEnv'); if (env) env.onclick = () => { const t = 'Ideas para mejorar Aprende y Juega:\n' + ideas.map((i, k) => `${k + 1}. ${i.idea}`).join('\n'); try { if (Android.shareText) return Android.shareText(t, 'Ideas para Aprende y Juega'); } catch (e) { } navigator.clipboard && navigator.clipboard.writeText(t); toast('Ideas copiadas'); };
  }
  return {intentar, esOrden, salidaHaci, pantalla, buscarLibros, descargarLibro, habilidades, crearHabilidad, ayudantes, bajar};
})();
SECCIONES.splice(Math.min(3, SECCIONES.length), 0, {id: 'auraAgente', t: 'Aura agente', e: '🤖', c: '#EDE7FF', d: 'Órdenes, libros, habilidades y ayudantes'});
R.auraAgente = () => AGENTE.pantalla();
