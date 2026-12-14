// Aprende y Juega · 🗣️ Modo conversación con Haci (manos libres).
// - Botón «🗣️» en el panel de Haci y «🗣️ Hablar con Haci» en Tareas con Aura.
// - Haci escucha, responde en voz alta, espera a terminar de hablar y vuelve a escuchar.
// - Se detiene con «para», «gracias Haci», «adiós» (o «stop», «bye»), tocando el botón o tras 2 silencios seguidos.
// - «Guíame paso a paso»: si pide ayuda con una tarea, Haci la guía un paso a la vez, preguntando y esperando su respuesta.
'use strict';

const HACIVOZ = (() => {
  let activo = false, silencios = 0, guia = false, turno = 0;
  const CSS = `
  .haciEscucha .halo{animation:haciOye 1.1s ease-in-out infinite !important;background:radial-gradient(circle,rgba(34,211,238,.75),rgba(236,72,153,0) 70%) !important}
  @keyframes haciOye{50%{transform:scale(1.35);opacity:.5}}
  #haciHabla.on{background:#EC4899;color:#fff}
  .hVozEstado{font-size:12px;color:#6C4BF4;padding:0 14px}`;
  const PARAR = /\b(para|parar|detente|basta|ya no mas|gracias haci|adios|chao|chau|hasta luego|stop|bye|goodbye|thank you haci)\b/;
  const GUIA = /(ayud\w*|guia\w*|explic\w*|ensen\w*)( \w+){0,3} (tarea|taller|trabajo|ejercicio|exposicion|ensayo|problema|deber|homework)|\b(mi|la) tarea de\b|\bpaso a paso\b/;
  const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const idioma = () => history.state === 'haciIngles' ? 'en-US' : 'es-CO';
  const espera = ms => new Promise(r => setTimeout(r, ms));

  function marcar(on) {
    document.querySelectorAll('#haciB,.haciAv').forEach(x => x.classList.toggle('haciEscucha', !!on));
  }
  function estado(txt) {
    const p = document.getElementById('haciP'); if (!p) return;
    let e = p.querySelector('.hVozEstado');
    if (!txt) { if (e) e.remove(); return; }
    if (!e) { e = document.createElement('div'); e.className = 'hVozEstado'; const pie = p.querySelector('.pie'); pie.parentNode.insertBefore(e, pie); }
    e.textContent = txt;
  }
  function boton() { return document.getElementById('haciHabla'); }

  // ---------- escuchar ----------
  function escuchar() {
    return new Promise(ok => {
      if (typeof escucharEn !== 'function' || !(window.Android && Android.listen)) { ok({error: 'Este equipo no permite usar el micrófono aquí'}); return; }
      try { stopSpeak(); } catch (e) {}
      escucharEn(l => ok({texto: (l && l[0]) || ''}), msg => ok({error: msg || 'silencio', silencio: true}), idioma());
    });
  }
  // ---------- esperar a que Haci responda y termine de hablar ----------
  async function esperarRespuesta(nMsgs, miTurno) {
    const c = document.getElementById('haciC');
    let ultimo = '', quieto = 0;
    for (let i = 0; i < 240 && activo && miTurno === turno; i++) { // hasta 2 minutos
      await espera(500);
      const ms = c ? c.querySelectorAll('.hMsg.ha') : [];
      if (ms.length <= nMsgs) continue;
      const t = ms[ms.length - 1].innerText;
      if (/Buscando en las bibliotecas|pensando|Razonando/i.test(t) && t.length < 60) { quieto = 0; continue; }
      if (t === ultimo) { if (++quieto >= 3) return t; } else { ultimo = t; quieto = 0; }
    }
    return ultimo;
  }
  function esperarVoz(texto, miTurno) {
    return new Promise(ok => {
      let listo = false;
      const fin = () => { if (listo) return; listo = true; window.onHablaFin = null; clearInterval(sondeo); clearTimeout(respaldo); setTimeout(ok, 400); };
      window.onHablaFin = fin;
      // respaldo por tiempo, según lo largo de la respuesta (máximo 45 s)
      const respaldo = setTimeout(fin, Math.min(45000, 1800 + String(texto || '').length * 65));
      // si el teléfono dice si está hablando, se usa eso
      let visto = false; const ini = Date.now();
      const sondeo = setInterval(() => {
        if (!activo || miTurno !== turno) return fin();
        try {
          if (window.Android && typeof Android.hablando === 'function') {
            const h = Android.hablando();
            if (h) visto = true;
            else if (visto || Date.now() - ini > 1500) fin(); // ya terminó (o la voz acabó antes de empezar a esperar)
          }
        } catch (e) {}
      }, 400);
    });
  }

  // ---------- bucle de conversación ----------
  async function iniciar() {
    if (activo) return detener();
    if (typeof HACI === 'undefined') return;
    activo = true; silencios = 0; guia = false; const miTurno = ++turno;
    HACI.abrir();
    const b = boton(); if (b) { b.classList.add('on'); b.textContent = '⏹️'; }
    marcar(true); estado('🗣️ Modo conversación: habla cuando veas «Te escucho…»');
    while (activo && miTurno === turno) {
      estado('👂 Te escucho…');
      const r = await escuchar();
      if (!activo || miTurno !== turno) break;
      if (r.error) {
        if (r.silencio) { if (++silencios >= 2) { detener('Me quedo aquí por si me necesitas 💜'); break; } estado('No te escuché. Inténtalo otra vez.'); await espera(500); continue; }
        detener(r.error); break;
      }
      silencios = 0;
      const n = nrm(r.texto);
      if (!n) continue;
      if (PARAR.test(n)) { detener(idioma() === 'en-US' ? 'Bye! See you soon 💜' : '¡Hasta pronto! Aquí estaré cuando me necesites 💜'); break; }
      if (GUIA.test(n)) guia = true;
      const q = document.getElementById('haciQ'), env = document.getElementById('haciEnv'), c = document.getElementById('haciC');
      if (!q || !env) break;
      const nMsgs = c ? c.querySelectorAll('.hMsg.ha').length : 0;
      q.value = r.texto; estado('💭 Haci está pensando…');
      env.click();
      const resp = await esperarRespuesta(nMsgs, miTurno);
      if (!activo || miTurno !== turno) break;
      estado('🔊 Haci está hablando… (toca ⏹️ para parar)');
      await esperarVoz(resp, miTurno);
    }
  }
  function detener(msg) {
    activo = false; turno++; guia = false;
    marcar(false);
    const b = boton(); if (b) { b.classList.remove('on'); b.textContent = '🗣️'; }
    estado('');
    if (msg) { try { HACI.habla(msg, idioma()); } catch (e) {} toast(msg); }
  }

  // ---------- «Guíame paso a paso»: instrucción para la IA (Jana solo ve su pregunta) ----------
  const INSTRUCCION = '\n[Modo guía paso a paso: estás hablando en voz alta con una niña. Guíala UN paso a la vez: dale una sola indicación o hazle una sola pregunta, corta y clara, y espera su respuesta. No le des la tarea resuelta. Si responde bien, felicítala y pasa al siguiente paso; si se equivoca, dale una pista. Frases cortas para escuchar.]';
  function envolverIA() {
    if (typeof IA === 'undefined' || typeof IA.llamar !== 'function' || IA.__guia) return;
    const antes = IA.llamar.bind(IA);
    IA.llamar = function (partes, op) {
      if (activo && guia && Array.isArray(partes) && partes[0] && typeof partes[0].text === 'string' && partes[0].text.includes('[Contexto para Haci')) {
        partes = [{...partes[0], text: partes[0].text.replace(/\nMensaje:/, INSTRUCCION + '\nMensaje:')}, ...partes.slice(1)];
      }
      return antes(partes, op);
    };
    IA.__guia = true;
  }

  // ---------- botones ----------
  function botonPanel() {
    const p = document.getElementById('haciP');
    if (!p) return false;
    const pon = () => {
      if (!p.classList.contains('abierto')) { if (activo) detener(); return; }
      if (p.querySelector('#haciHabla')) return;
      const x = p.querySelector('#haciMas'); if (!x) return;
      const b = document.createElement('button'); b.id = 'haciHabla'; b.className = 'sec sm'; b.textContent = '🗣️'; b.title = 'Hablar con Haci (manos libres)'; b.setAttribute('aria-label', 'Hablar con Haci sin escribir');
      b.onclick = iniciar; x.parentNode.insertBefore(b, x);
    };
    new MutationObserver(pon).observe(p, {attributes: true, attributeFilter: ['class']});
    pon();
    return true;
  }
  function botonTareas() {
    if (typeof R === 'undefined' || typeof R.tareas !== 'function' || R.tareas.__voz) return;
    const antes = R.tareas;
    R.tareas = function () {
      antes.apply(this, arguments);
      const primera = view.querySelector('.card');
      if (primera) primera.insertAdjacentHTML('afterend', `<div class="card" style="background:linear-gradient(135deg,#FFE4F2,#E0FAFF)"><button style="width:100%" onclick="HACIVOZ.iniciar()">🗣️ Hablar con Haci</button><div class="muted" style="font-size:13px;margin-top:6px">Dile «ayúdame con mi tarea de…» y te guía paso a paso. Di «para» o «gracias Haci» para terminar.</div></div>`);
    };
    R.tareas.__voz = true;
  }

  function arrancar() {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    envolverIA(); botonTareas();
    if (!botonPanel()) { let n = 0; const t = setInterval(() => { if (botonPanel() || ++n > 40) clearInterval(t); }, 250); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();

  return {iniciar, detener, activo: () => activo};
})();
