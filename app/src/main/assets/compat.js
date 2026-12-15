// Arreglos para tablets con el motor web viejo (Android 9 con WebView 71 sin actualizar).
// Se carga antes que todo. En equipos modernos no hace nada.
(function () {
  // Promise.allSettled (Chrome 76)
  if (!Promise.allSettled) {
    Promise.allSettled = function (lista) {
      return Promise.all(Array.from(lista, function (p) {
        return Promise.resolve(p).then(function (value) { return {status: 'fulfilled', value: value}; },
          function (reason) { return {status: 'rejected', reason: reason}; });
      }));
    };
  }
  if (!String.prototype.replaceAll) {
    String.prototype.replaceAll = function (a, b) {
      if (a instanceof RegExp) return this.replace(a, b);
      return this.split(String(a)).join(typeof b === 'function' ? b(String(a)) : String(b));
    };
  }
  if (!Array.prototype.at) {
    Array.prototype.at = String.prototype.at = function (i) { i = Math.trunc(i) || 0; if (i < 0) i += this.length; return this[i]; };
  }
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  var soporta = function (p, v) { try { return window.CSS && CSS.supports && CSS.supports(p, v); } catch (e) { return false; } };

  // Modo liviano: en tablets de pocos recursos se quitan animaciones, sombras y desenfoques (gastan procesador sin parar).
  // Se puede forzar con localStorage aj_liviano = '1' o '0' (lo cambia ⚙️ Ajustes).
  var liv = null;
  try { var g = localStorage.getItem('aj_liviano'); if (g === '1' || g === '0') liv = g === '1'; } catch (e) { }
  if (liv === null) {
    try { liv = !!(window.Android && Android.liviano && Android.liviano()); } catch (e) { liv = false; }
    if (!liv && navigator.deviceMemory && navigator.deviceMemory <= 2) liv = true;
    if (!liv && !soporta('aspect-ratio', '1')) liv = true; // motor web viejo = equipo viejo
  }
  window.MODO_LIVIANO = liv;
  if (liv) {
    document.documentElement.classList.add('liviano');
    var sl = document.createElement('style');
    sl.textContent = '.liviano *,.liviano *::before,.liviano *::after{animation:none!important;transition:none!important;' +
      'box-shadow:none!important;text-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
      '.liviano #haciB{filter:none!important}' +
      '.liviano body.auraHabla .auraAv .b,.liviano .auraAv.habla .b{animation:auraBoca .25s ease-in-out infinite alternate!important}' +
      '.liviano #haciB.habla .haciBoca,.liviano .haciAv.habla .haciBoca{animation:haciBoca .25s ease-in-out infinite alternate!important}' +
      '.liviano html{scroll-behavior:auto!important}';
    (document.head || document.documentElement).appendChild(sl);
  }

  // Espacio entre botones en filas flex (gap en flex llegó en Chrome 84)
  function gapFlex() {
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
    d.appendChild(document.createElement('div')); d.appendChild(document.createElement('div'));
    document.documentElement.appendChild(d);
    var ok = d.scrollHeight === 1; d.remove(); return ok;
  }
  function alCargar(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  alCargar(function () {
    if (!gapFlex()) {
      document.documentElement.classList.add('sinGap');
      var st = document.createElement('style');
      st.textContent = '.sinGap .row>*{margin:4px 4px 4px 0}.sinGap .row{margin-right:-4px}' +
        '.sinGap #haciP .cab>*{margin-right:6px}.sinGap .auraAv .ojos i{margin:0 11%}';
      document.head.appendChild(st);
    }
  });

  // aspect-ratio (Chrome 88): las casillas de los juegos quedaban sin alto
  if (soporta('aspect-ratio', '1')) return;
  var REGLAS = [['.mem div', 1], ['.puz div', 1], ['.sopa div', 1], ['.schulte button', 1], ['.difgrid button', 1],
    ['.ajc', 1], ['.auraAv .ojos i', 4 / 3]];
  var SEL = REGLAS.map(function (r) { return r[0]; }).concat('[style*="aspect-ratio"]').join(',');
  function proporcion(el) {
    var m = (el.getAttribute('style') || '').match(/aspect-ratio\s*:\s*([\d.]+)(?:\s*\/\s*([\d.]+))?/);
    if (m) return m[2] ? parseFloat(m[2]) / parseFloat(m[1]) : 1 / parseFloat(m[1]);
    for (var i = 0; i < REGLAS.length; i++) if (el.matches(REGLAS[i][0])) return REGLAS[i][1];
    return 0;
  }
  function ajustar(el) { var r = proporcion(el), w = el.getBoundingClientRect().width; if (r && w) el.style.height = (w * r) + 'px'; }
  var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { ajustar(e.target); }); }) : null;
  var pend = false;
  function revisar() {
    pend = false;
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.__ar) { el.__ar = 1; if (ro) ro.observe(el); }
      ajustar(el);
    }
  }
  alCargar(function () {
    revisar();
    new MutationObserver(function () { if (!pend) { pend = true; requestAnimationFrame(revisar); } })
      .observe(document.body, {childList: true, subtree: true});
    addEventListener('resize', function () { requestAnimationFrame(revisar); });
  });
})();

// En tablets lentas el toque llega tarde y Android lo toma como «toque largo»: selecciona texto y no pulsa.
// Aquí un toque largo sobre un botón cuenta como toque normal, y los botones no se seleccionan como texto.
(function () {
  var st = document.createElement('style');
  st.textContent = 'button,a,[role=button],.tile,.opts>*,#haciB{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}';
  (document.head || document.documentElement).appendChild(st);
  var ult = 0;
  document.addEventListener('click', function () { ult = Date.now(); }, true);
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('input,textarea,select,[contenteditable="true"],.owlm,.leer')) return;
    e.preventDefault();
    var b = t.closest('button,a[href],[role=button],[onclick],[data-i],[data-p],[data-q],label');
    if (!b || b.id === 'haciB' || Date.now() - ult < 700) return;
    ult = Date.now();
    b.click();
  }, true);
})();
