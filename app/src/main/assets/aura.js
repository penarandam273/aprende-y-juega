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
