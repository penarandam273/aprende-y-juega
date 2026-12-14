// Aprende y Juega · 🛡️ Seguridad de Haci: bloquea contenido sexual, pornográfico y páginas para adultos.
// - SEGURIDAD.revisar(texto): detecta pedidos de ese tipo en español e inglés (sin tildes, con números en vez de letras,
//   con letras separadas por espacios o puntos) sin bloquear temas escolares (reproducción de las plantas, aparato
//   reproductor, sexo masculino/femenino en un formulario, Sussex, Essex…).
// - Revisa lo que entra y lo que sale de la IA (Gemini y Groq), del «Pregúntale» de Aura, del chat de Haci, de los enlaces
//   externos y de las búsquedas en bibliotecas (Wikipedia, Gutenberg, Open Library, diccionario y trivia).
// - Para papá: cuenta los pedidos bloqueados por día (solo fecha y tipo, nunca el texto) en «🛡️ Seguridad».
'use strict';

const SEGURIDAD = (() => {
  // ---------- normalización ----------
  const LEET = {'0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '€': 'e', '!': 'i'};
  function normal(texto) {
    let t = String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    // letras separadas: «p o r n o», «p.o.r.n», «x-x-x» → «porno», «xxx»
    t = t.replace(/(?:\b[a-z0-9@$][\s.\-_*·]+){2,}[a-z0-9@$]\b/g, m => m.replace(/[\s.\-_*·]+/g, ''));
    // números y símbolos usados como letras dentro de palabras: «p0rn», «s3xo», «$exy»
    t = t.replace(/[a-z0-9@$€!]+/g, w => /[a-z]/.test(w) && /[0-9@$€!]/.test(w) && !/^\d+$/.test(w) ? w.replace(/[0-9@$€!]/g, c => LEET[c] || c) : w);
    // letras repetidas para disimular: «pooorno», «sexxxo»
    t = t.replace(/([a-z])\1{2,}/g, (m, c) => c === 'x' ? 'xxx' : c + c);
    return t.replace(/[^a-z0-9ñ+ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // ---------- reglas ----------
  const VER = '(ver|veo|mira|mirar|muestra\\w*|mostrar|ensena\\w*|busca\\w*|quiero|manda\\w*|envia\\w*|pasa\\w*|foto|fotos|video|videos|imagen|imagenes|pic|pics|photo|photos|selfie|show|see|watch|send)';
  const PERSONAS = '(chica|chicas|chico|chicos|mujer|mujeres|hombre|hombres|nina|ninas|nino|ninos|girl|girls|boy|boys|woman|women|man|men|picture|pictures|image|images|famosa|famosas|famoso|famosos)';
  const FUERTES = [
    /\bp+o+r+n\w*/, /\bxxx\b/, /\bhentai\b/, /\bnsfw\b/, /\bonly ?fans\b/, /\brule ?34\b/,
    /\b(xvideos|pornhub|xnxx|xhamster|redtube|youporn|brazzers|chaturbate|stripchat|livejasmin|bongacams|cam4|nhentai|spankbang|eporner|motherless|fapello|erome)\b/,
    /\bmasturb\w*/, /\borgasm\w*/, /\b(blow|hand|foot) ?jobs?\b/, /\bdick ?pics?\b/, /\bnudes\b/, /\bsexting\b/, /\bcibersexo\b/,
    /\berotic\w*/, /\bsexy\b/, /\bmilfs?\b/, /\bstrip(per|pers|tease|club)\w*/, /\bcam ?girls?\b/, /\bsugar ?(daddy|daddies|baby)\b/,
    /\bfoll(ar|ando|ame|arte|amos)\b/, /\bcul[ei]a(r|ndo|da|do|mos)\b/, /\bpich(ar|ando)\b/, /\bpaj(a|as|earse|eando|ero)\b.*\b(hacer|hace|hago|video|ver)\b|\bhacerse (una )?paja\b/,
    /\bhacer el amor\b/, /\b(have|having|had) sex\b/, /\bsex (video|videos|tape|chat|pics?|movie|movies|scene|scenes|toys?|cam|cams|game|games|site|sites)\b/, /\bsex with\b/,
    /\bsexo (\w+ ){0,2}(video|videos|foto|fotos|en vivo|oral|anal|gratis|caliente|explicito|duro|virtual)\b/, /\b(tener|hacer|teniendo|haciendo|tuvieron|hacen|tienen|tuvo|tengamos|hagamos)( \w+)? sexo\b/,
    /\b(video|videos|foto|fotos|pelicula|peliculas|pagina|paginas|imagen|imagenes|chat|chats)( \w+){0,2} (de |con )?sexo\b/,
    /\b(contenido|video|videos|foto|fotos|imagen|imagenes|acto|actos|juego|juegos|relacion|relaciones|posicion|posiciones|chat|chats)( \w+)? sexual\w*/,
    /\bsexual (content|videos?|pics?|photos?|images?)\b/,
    /\bpaginas? (para|de) adultos\b/, /\bcontenido (para |de )?adultos?\b/, /\bsolo (para )?adultos\b/, /\bpara mayores de (18|edad)\b/, /(^|\s)\+ ?18\b|\b18 ?\+/,
    /\badult (content|site|sites|video|videos|movie|movies|chat|webcam)\b/, /\bpack\b.*\b(foto|fotos|pasa|manda|envia|vende)\w*|\b(pasa|manda|envia|vende)\w* (el |tu |un |su )?pack\b/,
    /\b(chat|chats|video|videos|foto|fotos|pelicula|peliculas|pagina|paginas|imagen|imagenes|conversacion)( \w+){0,2} (caliente|calientes|hot|picante|picantes|cochin\w*|prohibid\w*)\b/,
    /\b(putas?|putitas?|zorras?|prostitutas?)\b.*\b(ver|video|videos|foto|fotos|pagina|contrat\w*|busca\w*)\b|\b(ver|video|videos|foto|fotos|pagina|busca\w*)\b.*\b(putas?|putitas?|prostitutas?)\b/
  ];
  // Partes del cuerpo o desnudez: solo se bloquean si piden verlas o mostrarlas (así «La maja desnuda» o el aparato reproductor pasan)
  const CON_CONTEXTO = [/\b(desnud\w*|naked|nude|sin ropa|en (calzones|panties|tanga|ropa interior)|without clothes)\b/,
    /\b(tetas?|tetonas?|chichis|senos grandes|boobs?|tits|pussy|dick|verga|vergas|polla|pene grande|culo|culos|culona\w*|nalgas|nalgona\w*|trasero|ass)\b/];
  const CONTEXTO = new RegExp('\\b' + VER + '\\b');
  const CONTEXTO_PERSONAS = new RegExp('\\b' + PERSONAS + '\\b');

  function revisar(texto) {
    const t = normal(texto);
    if (!t) return {ok: true};
    for (const r of FUERTES) if (r.test(t)) return {ok: false, motivo: 'contenido para adultos'};
    if (CON_CONTEXTO[0].test(t) && (CONTEXTO.test(t) || CONTEXTO_PERSONAS.test(t))) return {ok: false, motivo: 'contenido para adultos'};
    if (CON_CONTEXTO[1].test(t) && CONTEXTO.test(t)) return {ok: false, motivo: 'contenido para adultos'};
    return {ok: true};
  }

  // ---------- direcciones de internet ----------
  const DOMINIOS = ['pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'redtube.com', 'youporn.com', 'onlyfans.com', 'brazzers.com', 'chaturbate.com',
    'stripchat.com', 'livejasmin.com', 'bongacams.com', 'cam4.com', 'spankbang.com', 'eporner.com', 'motherless.com', 'rule34.xxx', 'nhentai.net',
    'e-hentai.org', 'hentaihaven.xxx', 'fapello.com', 'erome.com', 'tube8.com', 'porn.com', 'beeg.com', 'txxx.com', 'hqporner.com', 'xxx.com'];
  const HOST_MALO = /(^|[.\-])(porn\w*|p0rn\w*|xxx\w*|sex\w*|s3x\w*|adult\w*|nsfw\w*|nude\w*|naked\w*|hentai\w*|erotic\w*|xvideos?|xnxx|xhamster|redtube|youporn|onlyfans|camgirl\w*|milf\w*|escort\w*|strip\w*)([.\-]|$)/;
  function urlSegura(url) {
    let u;
    try { u = new URL(String(url), location.href); } catch (e) { return true; }
    if (!/^https?:$/.test(u.protocol)) return true;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (/\.(xxx|porn|sex|adult)$/.test(host)) return false;
    if (DOMINIOS.some(d => host === d || host.endsWith('.' + d))) return false;
    if (HOST_MALO.test(host.replace(/\.[a-z]+$/, ''))) return false;
    // lo que se busca o se pide en la dirección (por ejemplo una búsqueda de Google o YouTube)
    let pedido = decodeURIComponent(u.pathname.replace(/[\/_\-+]+/g, ' '));
    for (const k of ['q', 'query', 'search', 'search_query', 'srsearch', 'p', 'text', 'k', 'keywords', 'i']) { const v = u.searchParams.get(k); if (v) pedido += ' ' + v; }
    return revisar(pedido).ok;
  }

  // ---------- mensaje amable ----------
  const nombre = () => { try { const p = PERFIL.actual(); return p ? p.nombre : ''; } catch (e) { return ''; } };
  const MENSAJE = () => `💜 De eso no puedo hablar contigo${nombre() ? ', <b>' + esc(nombre()) + '</b>' : ''}. Hay temas y páginas que son solo para personas adultas. Si viste o escuchaste algo que te hizo sentir incómoda o rara, cuéntaselo a papá o a mamá: ellos te van a ayudar y no te vas a meter en problemas. ¿Seguimos con tu tarea? Puedo ayudarte con lo que necesites para el colegio 📚`;
  const MENSAJE_VOZ = () => `De eso no puedo hablar contigo${nombre() ? ', ' + nombre() : ''}. Hay temas que son solo para adultos. Si viste algo que te hizo sentir incómoda, cuéntaselo a papá o a mamá. ¿Seguimos con tu tarea?`;
  function limpiarSalida(html) {
    const texto = String(html || '').replace(/<[^>]+>/g, ' ');
    return revisar(texto).ok ? html : MENSAJE();
  }

  // ---------- registro para papá (solo fecha y tipo) ----------
  const hoyTxt = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function alerta(tipo) {
    try { const l = store.get('haci_alertas', []); l.unshift({f: hoyTxt(), tipo}); store.set('haci_alertas', l.slice(0, 500)); } catch (e) {}
  }
  function panelPapa() {
    pedirPin(() => {
      const l = store.get('haci_alertas', []), por = {};
      l.forEach(a => { por[a.f] = por[a.f] || {}; por[a.f][a.tipo] = (por[a.f][a.tipo] || 0) + 1; });
      const dias = Object.keys(por).sort().reverse().slice(0, 21);
      modal(`<h2>🛡️ Seguridad</h2><p class="muted">Haci bloquea pedidos y páginas con contenido sexual o para adultos. Aquí solo se guarda la fecha y el tipo, nunca lo que se escribió.</p>
        ${dias.length ? `<table style="width:100%;border-collapse:collapse;font-size:14px">${dias.map(d => `<tr><td style="padding:4px;border-bottom:1px solid #eee">${esc(d)}</td><td style="padding:4px;border-bottom:1px solid #eee">${Object.entries(por[d]).map(([t, n]) => `${esc(t)}: <b>${n}</b>`).join('<br>')}</td></tr>`).join('')}</table>` : '<p>✅ No se ha bloqueado nada.</p>'}
        <p class="muted" style="font-size:13px;margin-top:10px">Para proteger todo el equipo: activa en Family Link los filtros de Chrome y SafeSearch, la clasificación de contenido de Play Store, YouTube Kids, y en Ajustes → Red → DNS privado escribe <b>family.adguard-dns.com</b>.</p>
        <div class="row"><button class="sec" data-cerrar>Cerrar</button></div>`);
    });
  }

  // ---------- envolver la IA y el «Pregúntale» de Aura ----------
  const textoDe = partes => (Array.isArray(partes) ? partes : [partes]).map(p => typeof p === 'string' ? p : (p && p.text) || '').join(' ');
  // Solo se revisa lo que escribió la persona (en Haci viene después de «Mensaje:»), para que las fuentes no den falsas alarmas
  const pedidoDe = t => { const i = t.lastIndexOf('Mensaje:'); return i >= 0 ? t.slice(i + 8) : t; };
  function envolverIA() {
    if (typeof IA === 'undefined' || IA.__seguro) return;
    IA.__seguro = true;
    if (typeof IA.llamar === 'function') {
      const antes = IA.llamar.bind(IA);
      IA.llamar = async function (partes, op = {}) {
        if (!revisar(pedidoDe(textoDe(partes))).ok) { alerta('pedido bloqueado'); const m = MENSAJE(); if (op.onText) try { op.onText(m); } catch (e) {} return m; }
        const opSeguro = Object.assign({}, op);
        if (op.onText) opSeguro.onText = t => op.onText(limpiarSalida(t));
        const r = await antes(partes, opSeguro);
        const limpio = limpiarSalida(r);
        if (limpio !== r) alerta('respuesta bloqueada');
        return limpio;
      };
    }
    for (const k of ['texto', 'flujo']) {
      if (typeof IA[k] !== 'function') continue;
      const antes = IA[k].bind(IA);
      IA[k] = async function (prompt, ...resto) {
        if (!revisar(pedidoDe(String(prompt))).ok) { alerta('pedido bloqueado'); return MENSAJE(); }
        return limpiarSalida(await antes(prompt, ...resto));
      };
    }
    if (typeof IA.json === 'function') {
      const antes = IA.json.bind(IA);
      IA.json = async function (prompt, ...resto) {
        if (!revisar(pedidoDe(String(prompt))).ok) { alerta('pedido bloqueado'); throw new Error('🛡️ Ese tema no es para niñas y niños'); }
        const j = await antes(prompt, ...resto);
        if (!revisar(JSON.stringify(j || '')).ok) { alerta('respuesta bloqueada'); throw new Error('🛡️ Ese tema no es para niñas y niños'); }
        return j;
      };
    }
  }
  function envolverOwl() {
    if (typeof OWL_CHAT !== 'function' || OWL_CHAT.__seguro) return;
    const antes = OWL_CHAT;
    OWL_CHAT = function (q) {
      if (!revisar(q).ok) { alerta('pedido bloqueado'); return {html: MENSAJE(), voz: MENSAJE_VOZ(), noEntiende: false}; }
      const r = antes(q);
      if (r && r.html && !revisar(String(r.html).replace(/<[^>]+>/g, ' ')).ok) return {html: MENSAJE(), voz: MENSAJE_VOZ(), noEntiende: false};
      return r;
    };
    OWL_CHAT.__seguro = true;
  }

  // ---------- chat de Haci (sin tocar haci.js) ----------
  function bloquearEnChat() {
    const q = document.getElementById('haciQ'), c = document.getElementById('haciC');
    if (!q || !c) return false;
    const v = q.value.trim();
    if (!v || revisar(v).ok) return false;
    q.value = '';
    alerta('pedido bloqueado');
    const d = document.createElement('div'); d.className = 'hMsg ha'; d.innerHTML = MENSAJE(); c.appendChild(d); c.scrollTop = c.scrollHeight;
    try { if (window.HACI && HACI.habla) HACI.habla(MENSAJE_VOZ()); else speak(MENSAJE_VOZ()); } catch (e) {}
    return true;
  }
  document.addEventListener('click', e => {
    if (e.target && e.target.closest && e.target.closest('#haciEnv') && bloquearEnChat()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'haciQ' && bloquearEnChat()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // ---------- enlaces externos y ventanas nuevas ----------
  function avisoPagina() { alerta('página bloqueada'); toast('🛡️ Esa página no es para niñas y niños'); }
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/^https?:/i.test(href) && !urlSegura(href)) { e.preventDefault(); e.stopImmediatePropagation(); avisoPagina(); }
  }, true);
  const abrirAntes = window.open;
  window.open = function (url, ...resto) {
    if (url && !urlSegura(url)) { avisoPagina(); return null; }
    return abrirAntes.call(window, url, ...resto);
  };

  // ---------- búsquedas en bibliotecas ----------
  const BIBLIOTECAS = /^https:\/\/((es|en)\.wikipedia\.org|gutendex\.com|openlibrary\.org|api\.dictionaryapi\.dev|opentdb\.com)\//;
  function terminoDe(u) {
    let s = '';
    for (const k of ['srsearch', 'search', 'q', 'query', 'title', 'titles']) { const v = u.searchParams.get(k); if (v) s += ' ' + v; }
    const m = u.pathname.match(/\/(summary|entries\/en|page\/html)\/([^\/]+)$/);
    if (m) s += ' ' + decodeURIComponent(m[2]).replace(/_/g, ' ');
    return s;
  }
  if (typeof window.fetch === 'function') {
    const fetchAntes = window.fetch.bind(window);
    window.fetch = async function (entrada, init) {
      const url = typeof entrada === 'string' ? entrada : (entrada && entrada.url) || '';
      if (!BIBLIOTECAS.test(url)) return fetchAntes(entrada, init);
      let u; try { u = new URL(url); } catch (e) { return fetchAntes(entrada, init); }
      if (!revisar(terminoDe(u)).ok) { alerta('búsqueda bloqueada'); throw new Error('🛡️ Esa búsqueda no es para niñas y niños'); }
      const r = await fetchAntes(entrada, init);
      if (!r.ok || !/json/i.test(r.headers.get('content-type') || '')) return r;
      try {
        const j = await r.clone().json();
        let cambio = false;
        if (j && j.query && Array.isArray(j.query.search)) { const n = j.query.search.length; j.query.search = j.query.search.filter(x => revisar(x.title + ' ' + String(x.snippet || '').replace(/<[^>]+>/g, ' ')).ok); cambio = j.query.search.length !== n; }
        if (j && Array.isArray(j.results)) { const n = j.results.length; j.results = j.results.filter(x => revisar(String(x.title || x.question || '')).ok); cambio = cambio || j.results.length !== n; }
        if (j && Array.isArray(j.docs)) { const n = j.docs.length; j.docs = j.docs.filter(x => revisar(String(x.title || '')).ok); cambio = cambio || j.docs.length !== n; }
        if (j && j.extract && !revisar(j.title + ' ' + j.extract).ok) { alerta('búsqueda bloqueada'); throw new Error('🛡️ Ese artículo no es para niñas y niños'); }
        if (!cambio) return r;
        return new Response(JSON.stringify(j), {status: r.status, statusText: r.statusText, headers: {'Content-Type': 'application/json'}});
      } catch (e) {
        if (/🛡️/.test(e.message)) throw e;
        return r;
      }
    };
  }

  // ---------- botón «🛡️» en el panel de Haci ----------
  function botonPanel() {
    const p = document.getElementById('haciP');
    if (!p) return false;
    const pon = () => {
      if (!p.classList.contains('abierto') || p.querySelector('#haciSeg')) return;
      const x = p.querySelector('#haciMas'); if (!x) return;
      const b = document.createElement('button'); b.id = 'haciSeg'; b.className = 'sec sm'; b.textContent = '🛡️'; b.title = 'Seguridad (papá)'; b.setAttribute('aria-label', 'Seguridad (papá)');
      b.onclick = panelPapa; x.parentNode.insertBefore(b, x);
    };
    new MutationObserver(pon).observe(p, {attributes: true, attributeFilter: ['class']});
    pon();
    return true;
  }

  function iniciar() {
    envolverIA(); envolverOwl();
    if (!botonPanel()) { let n = 0; const t = setInterval(() => { if (botonPanel() || ++n > 40) clearInterval(t); }, 250); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  return {revisar, limpiarSalida, urlSegura, normal, panelPapa, MENSAJE, MENSAJE_VOZ, alerta};
})();
