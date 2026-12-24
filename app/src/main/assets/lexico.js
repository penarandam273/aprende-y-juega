// Aprende y Juega · 📖 Léxico grande de Saberes de Haci: 42.000 palabras del español con su significado, sinónimos y
// 90.000 formas (plurales y conjugaciones: «fuimos» → ir / ser). Definiciones del Wikcionario en español (CC BY-SA 4.0),
// limpiadas por reader.dict. Cada letra está en su propio archivo (lexico/lexico-a.js…) y se carga solo cuando se
// necesita, para que la app arranque rápido.
'use strict';

const LEXICO = (() => {
  const TOTAL = 42000, E = {}, F = {}, cargadas = {}, esperando = {};
  const LETRAS = 'abcdefghijklmnñopqrstuvwxyz'.split('');
  window.LEXICO_ES_CARGA = (l, e, f) => { e.forEach(x => { E[x[0]] = x; }); Object.assign(F, f); cargadas[l] = e.length; (esperando[l] || []).forEach(ok => ok()); delete esperando[l]; };
  const letra = w => { const c = String(w || '').toLowerCase()[0] || ''; return c === 'ñ' ? 'ñ' : c.normalize('NFD')[0]; };
  const sinTilde = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0304-\u036f]/g, '').normalize('NFC');   // conserva la ñ (\u0303)
  function cargar(l) {
    if (!LETRAS.includes(l)) return Promise.resolve(false);
    if (cargadas[l] != null) return Promise.resolve(true);
    return new Promise(ok => {
      const primero = !esperando[l]; (esperando[l] = esperando[l] || []).push(() => ok(true));
      if (!primero) return;
      const s = document.createElement('script'); s.src = 'lexico/lexico-' + (l === 'ñ' ? 'n2' : l) + '.js'; s.async = true;
      s.onerror = () => { (esperando[l] || []).forEach(f => f()); delete esperando[l]; cargadas[l] = 0; ok(false); };
      document.head.appendChild(s);
    });
  }
  const entrada = x => x && {palabra: x[0], cat: x[1], def: x[2], sin: String(x[3] || '').replace(/\.$/, ''), def2: x[4], rango: x[5]};
  // busca una palabra: exacta, por su forma (plural, conjugación) o sin tildes
  async function buscar(w0) {
    const w = String(w0 || '').toLowerCase().trim().replace(/[¿?¡!.,;:«»"()]/g, '');
    if (!w || /\s/.test(w)) return null;
    await cargar(letra(w));
    if (E[w]) return entrada(E[w]);
    const f = F[w];
    if (f) { const lemas = [].concat(f); for (const l of lemas) { await cargar(letra(l)); if (E[l]) return Object.assign(entrada(E[l]), {forma: w, otras: lemas.filter(x => x !== l)}); } }
    // plurales sencillos y femeninos que no vienen en la lista
    for (const c of [w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/a$/, 'o'), w.replace(/as$/, 'o')]) if (c !== w && E[c]) return Object.assign(entrada(E[c]), {forma: w});
    const t = sinTilde(w), k = Object.keys(E).find(x => letra(x) === letra(w) && sinTilde(x) === t);
    return k ? entrada(E[k]) : null;
  }
  // palabras que empiezan así (para ir sugiriendo mientras se escribe)
  async function empiezan(pref, max = 30) {
    const p = sinTilde(String(pref || '').trim()); if (!p) return [];
    await cargar(letra(p));
    return Object.keys(E).filter(x => sinTilde(x).startsWith(p)).sort((a, b) => a.length - b.length || E[a][5] - E[b][5]).slice(0, max).map(x => entrada(E[x]));
  }
  // busca dentro de los significados (carga todas las letras, una sola vez)
  async function enSignificados(q, max = 40, aviso) {
    const t = sinTilde(q).trim(); if (t.length < 3) return [];
    for (let i = 0; i < LETRAS.length; i++) { if (aviso) aviso(i + 1, LETRAS.length); await cargar(LETRAS[i]); }
    const out = [];
    for (const x of Object.values(E)) { if (sinTilde(x[2]).includes(t) || sinTilde(x[3]).includes(t)) out.push(x); }
    return out.sort((a, b) => a[5] - b[5]).slice(0, max).map(entrada);
  }
  // palabras al azar por nivel: 1 fácil (las 6.000 más usadas), 2 medio (hasta 18.000), 3 difícil (todas)
  async function azar(n = 10, nivel = 1) {
    const tope = nivel === 1 ? 6000 : nivel === 2 ? 18000 : TOTAL, piso = nivel === 3 ? 12000 : nivel === 2 ? 3000 : 300;
    const ls = LETRAS.filter(l => !'kwxyñ'.includes(l)).sort(() => Math.random() - .5).slice(0, 3);
    for (const l of ls) await cargar(l);
    const pool = Object.values(E).filter(x => ls.includes(letra(x[0])) && x[5] >= piso && x[5] < tope && x[2].length < 170 && !/^(Variante|Forma|Plural|Femenino|Diminutivo|Aumentativo)\b/.test(x[2]));
    return pool.sort(() => Math.random() - .5).slice(0, n).map(entrada);
  }
  // palabra del día: la misma para todo el día, de las de uso medio
  async function delDia() {
    const d = Math.floor(Date.now() / 86400000), ls = LETRAS.filter(l => !'kwxyñ'.includes(l)), l = ls[d % ls.length];
    await cargar(l);
    const pool = Object.values(E).filter(x => letra(x[0]) === l && x[5] > 2500 && x[5] < 20000 && x[2].length < 170 && !/^(Variante|Forma|Plural)\b/.test(x[2])).sort((a, b) => a[5] - b[5]);
    return pool.length ? entrada(pool[(d * 37) % pool.length]) : null;
  }
  // ¿la pregunta pide el significado de una palabra? «qué significa efímero», «definición de ubicuo», «efímero significado»
  function palabraPedida(q) {
    const n = String(q || '').toLowerCase().replace(/[¿?¡!.,;:«»"]/g, ' ').replace(/\s+/g, ' ').trim();
    let m = n.match(/(?:que|qué) (?:significa|quiere decir|es) (?:la palabra |el término |la expresión )?([a-záéíóúüñ]+)$/) || n.match(/(?:significado|definición|definicion|sinónimos?|sinonimos?) (?:de |para )?(?:la palabra )?([a-záéíóúüñ]+)$/) || n.match(/^([a-záéíóúüñ]+) (?:significado|definición|definicion|que significa|qué significa)$/) || n.match(/^define ([a-záéíóúüñ]+)$/);
    return m ? m[1] : null;
  }
  function html(x) {
    if (!x) return '';
    return `📖 <b>${esc(x.palabra)}</b> <small class="muted">${esc(x.cat)}${x.forma && x.forma !== x.palabra ? ` · «${esc(x.forma)}» es una forma de esta palabra` : ''}</small><br>${esc(x.def)}` +
      (x.def2 ? `<br><small class="muted">También: ${esc(x.def2)}</small>` : '') + (x.sin ? `<br><small>🔁 Sinónimos: ${esc(x.sin)}</small>` : '') +
      (x.otras && x.otras.length ? `<br><small class="muted">También puede venir de: ${x.otras.map(esc).join(', ')}</small>` : '');
  }
  return {TOTAL, buscar, empiezan, enSignificados, azar, delDia, palabraPedida, html, cargar, cargadas: () => Object.keys(cargadas).length};
})();
