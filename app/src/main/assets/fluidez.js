// Aprende y Juega · ⚡ Fluidez: que la app responda rápido también en tablets sencillas.
// 1) Los toques responden de inmediato (sin la espera de doble toque de los WebView viejos).
// 2) Las animaciones se pausan cuando la app no está en pantalla.
// 3) Al abrir, mide cuántos cuadros por segundo logra la tablet: si va lenta (y papá no eligió otra cosa en
//    ⚙️ Ajustes), activa sola el modo liviano (sin animaciones, sombras ni desenfoques) desde la próxima vez.
'use strict';
(function () {
  var css = document.createElement('style');
  css.textContent = 'button,a,input,select,textarea,label,.tile,[onclick]{touch-action:manipulation;-webkit-tap-highlight-color:rgba(0,0,0,0)}' +
    'html.pausado *,html.pausado *::before,html.pausado *::after{animation-play-state:paused!important}' +
    '.chatbox,.opts,#view{-webkit-overflow-scrolling:touch}';
  document.head.appendChild(css);
  document.addEventListener('visibilitychange', function () { document.documentElement.classList.toggle('pausado', document.hidden); });
  // mientras se desplaza la pantalla, o tras 30 s sin tocar nada, la burbuja de Aura deja de animarse
  css.textContent += 'html.quieto #haciB,html.quieto #haciB *,html.quieto .auraAv,html.quieto .auraAv *,html.moviendo #haciB,html.moviendo #haciB *,html.moviendo .auraAv,html.moviendo .auraAv *{animation-play-state:paused!important}';
  var H = document.documentElement, tMov = 0, tQuieto = 0;
  function activo() { H.classList.remove('quieto'); clearTimeout(tQuieto); tQuieto = setTimeout(function () { H.classList.add('quieto'); }, 30000); }
  window.addEventListener('scroll', function () { H.classList.add('moviendo'); clearTimeout(tMov); tMov = setTimeout(function () { H.classList.remove('moviendo'); }, 180); activo(); }, {passive: true, capture: true});
  ['touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, activo, {passive: true, capture: true}); });
  activo();

  // medición de cuadros por segundo (solo una vez por versión, y solo si papá no fijó el modo)
  function medir() {
    var elegido = null; try { elegido = localStorage.getItem('aj_liviano'); } catch (e) { }
    if (elegido === '1' || elegido === '0' || window.MODO_LIVIANO) return;
    var hecho = null; try { hecho = localStorage.getItem('aj_fps_medido'); } catch (e) { }
    if (hecho === '1') return;
    var t0 = 0, n = 0, lentos = 0, ult = 0;
    function cuadro(t) {
      if (!t0) { t0 = t; ult = t; }
      var d = t - ult; ult = t; n++; if (d > 50) lentos++;
      if (t - t0 < 2500) return requestAnimationFrame(cuadro);
      var fps = n * 1000 / (t - t0);
      try { localStorage.setItem('aj_fps_medido', '1'); localStorage.setItem('aj_fps', String(Math.round(fps))); } catch (e) { }
      if (fps < 28 || lentos > n * 0.25) {
        try { localStorage.setItem('aj_liviano', '1'); } catch (e) { }
        if (typeof toast === 'function') toast('⚡ Activé el modo liviano para que la app vaya más fluida (se cambia en ⚙️ Ajustes).');
      }
    }
    if (document.hidden) return;
    requestAnimationFrame(cuadro);
  }
  window.addEventListener('load', function () { setTimeout(medir, 4000); });
})();
