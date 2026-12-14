// Aprende y Juega · Aura: la profesora de la app (antes Teacher Owl), con avatar de aura animado y voz propia.
'use strict';
(() => {
  const st = document.createElement('style');
  st.textContent = `
  .auraAv{position:relative;display:inline-block;flex:none;vertical-align:middle}
  .auraAv .h{position:absolute;inset:-10%;border-radius:50%;background:radial-gradient(circle,rgba(250,204,21,.45),rgba(236,72,153,0) 70%);animation:auraLate 2.8s ease-in-out infinite}
  .auraAv .o{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#F59E0B,#EC4899,#8B5CF6,#22D3EE,#F59E0B);animation:auraGira 7s linear infinite}
  .auraAv .c{position:absolute;inset:11%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#FFF7ED 50%,#FCE7F3 100%);display:flex;flex-direction:column;align-items:center;justify-content:center}
  .auraAv .ojos{display:flex;gap:22%;width:60%;justify-content:center}.auraAv .ojos i{width:16%;aspect-ratio:3/4;border-radius:50%;background:#5B21B6;animation:auraParpadea 5.5s infinite}
  .auraAv .b{width:28%;height:10%;border-radius:0 0 50% 50%/0 0 100% 100%;background:#DB2777;margin-top:10%}
  .auraHabla .auraAv .b,.auraAv.habla .b{animation:auraBoca .22s ease-in-out infinite alternate}
  @keyframes auraGira{to{transform:rotate(360deg)}}@keyframes auraLate{50%{transform:scale(1.12);opacity:.6}}
  @keyframes auraParpadea{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes auraBoca{to{height:20%}}
  @media(prefers-reduced-motion:reduce){.auraAv .o,.auraAv .h{animation:none}}`;
  document.head.appendChild(st);
})();
// Avatar de Aura en HTML (tamaño en píxeles)
function auraAv(px = 44) {
  return `<span class="auraAv" style="width:${px}px;height:${px}px" aria-label="Aura"><span class="h"></span><span class="o"></span><span class="c"><span class="ojos"><i></i><i></i></span><span class="b"></span></span></span>`;
}
// Mientras Aura habla, su boca se mueve
function auraHablando(ms) {
  document.body.classList.add('auraHabla');
  clearTimeout(auraHablando.t); auraHablando.t = setTimeout(() => document.body.classList.remove('auraHabla'), Math.min(15000, ms));
}

// ---------- Voz de Aura: si la tablet no puede hablar, se explica cómo arreglarlo ----------
function estadoVoz() {
  try { return (typeof Android !== 'undefined' && Android.estadoVoz) ? JSON.parse(Android.estadoVoz()) : null; } catch (e) { return null; }
}
// Qué le falta a la voz: null si todo está bien
function faltaVoz() {
  const e = estadoVoz();
  if (!e) return null;
  if (e.estado === -100) return null; // el motor todavía está arrancando
  if (!e.listo) return e.motores && e.motores.length ? 'motor' : 'sinMotor';
  if (typeof e.es === 'number' && e.es < 0) return 'espanol';
  return null;
}
function avisoVoz(forzar) {
  const f = faltaVoz();
  if (!f && !forzar) return;
  if (avisoVoz.abierto || typeof modal !== 'function') return;
  if (!forzar) { // no molestar a Jana todo el tiempo: una vez cada 6 horas
    const ult = +(localStorage.getItem('aj_avisoVoz') || 0);
    if (Date.now() - ult < 6 * 3600e3) return;
    localStorage.setItem('aj_avisoVoz', String(Date.now()));
  }
  avisoVoz.abierto = true;
  const txt = {
    sinMotor: 'Esta tablet <b>no tiene instalado el motor de voz</b>.',
    motor: 'El motor de voz de la tablet <b>no arrancó</b>.',
    espanol: 'A la voz de la tablet <b>le falta el español</b>.'
  }[f] || '✅ La voz está lista.';
  modal(`<h2>${auraAv(40)} La voz de Aura</h2>
    <p>${txt}</p>
    <p class="muted">Papá: con la tablet conectada a internet, toca <b>Instalar voz de Google</b>, actualízala en Play Store y vuelve aquí. Luego toca <b>Descargar voces</b> y baja <b>Español</b> e <b>Inglés (Estados Unidos)</b>.</p>
    <div class="row" style="flex-direction:column;align-items:stretch">
      <button id="vzI">📥 Instalar voz de Google</button>
      <button class="sec" id="vzD">🗣️ Descargar voces (español e inglés)</button>
      <button class="sec" id="vzP">🔊 Probar la voz</button>
      <button class="sec" data-cerrar>Cerrar</button>
    </div><div id="vzM" class="muted" style="margin-top:6px"></div>`, m => {
    m.querySelector('#vzI').onclick = () => Android.instalarVoz();
    m.querySelector('#vzD').onclick = () => Android.datosVoz();
    m.querySelector('#vzP').onclick = () => {
      const msg = m.querySelector('#vzM');
      try { Android.reiniciarVoz(); } catch (e) { }
      msg.textContent = 'Probando…';
      setTimeout(() => {
        const g = faltaVoz();
        msg.textContent = g ? '🔇 Todavía no puede hablar. Revisa los pasos de arriba.' : '✅ ¡Lista! Debes escuchar a Aura.';
        if (!g) speak('¡Hola! Soy Aura. Ya puedo hablar contigo.');
      }, 2500);
    };
  });
  const cerrar = document.getElementById('modal');
  if (cerrar) new MutationObserver((r, o) => { if (!document.getElementById('modal')) { avisoVoz.abierto = false; o.disconnect(); } }).observe(document.body, {childList: true});
}
window.onVozFalta = () => avisoVoz(false);
// Al volver de Play Store, el motor se reinicia solo
document.addEventListener('visibilitychange', () => { if (!document.hidden && faltaVoz()) try { Android.reiniciarVoz(); } catch (e) { } });
setTimeout(() => avisoVoz(false), 5000);
