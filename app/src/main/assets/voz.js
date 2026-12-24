// Aprende y Juega · 🗣️ Voz fluida: prepara el texto antes de que Aura o Haci lo digan en voz alta.
// - Quita lo que no se debe leer (emojis, símbolos, citas [1], enlaces, asteriscos de Markdown, «Fuentes: …»).
// - Convierte listas, párrafos y saltos en pausas naturales (punto), en vez de leer todo seguido.
// - Lee bien abreviaturas y signos comunes (a. C., p. ej., etc., %, °C, km/h…).
// - Corta los textos muy largos al final de una oración (no a mitad de palabra).
'use strict';

function prepararVoz(h, max) {
  max = max || 1400;
  let t = String(h == null ? '' : h);
  // bloques de HTML → pausa; resto de etiquetas fuera
  t = t.replace(/<\s*(br|hr)\s*\/?>/gi, '. ').replace(/<\/\s*(p|li|div|h[1-6]|tr|ul|ol|blockquote)\s*>/gi, '. ').replace(/<[^>]+>/g, ' ');
  // entidades
  t = t.replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, ' y ').replace(/&lt;/gi, ' menor que ').replace(/&gt;/gi, ' mayor que ').replace(/&(quot|apos|#39|laquo|raquo);/gi, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&[a-z]+;/gi, ' ');
  // pie de fuentes, citas, enlaces y correos
  t = t.replace(/(^|[.\s])(Fuentes?|Sources?)\s*:[\s\S]*$/, '$1').replace(/\[\d+(?:\s*[,–-]\s*\d+)*\]/g, '').replace(/https?:\/\/\S+|www\.\S+/gi, ' ').replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, ' ');
  // emojis y símbolos gráficos (flechas, estrellas, viñetas, banderas…)
  t = t.replace(/[\u{1F000}-\u{1FFFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2460}-\u{24FF}\u{2500}-\u{27BF}\u{2900}-\u{297F}\u{2B00}-\u{2BFF}\u{3030}\u{303D}\u{3297}\u{3299}\u{FE0F}\u{200D}\u{20E3}]+/gu, ' \u2042 ');
  // un emoji entre dos frases deja una pausa corta (coma); al inicio o al final, nada
  t = t.replace(/([^\s\u2042])\s*(?:\u2042\s*)+(?=[\p{L}¿¡\d])/gu, (m, a) => /[.,;:!?¿¡(]/.test(a) ? a + ' ' : a + ', ').replace(/\u2042/g, ' ');
  // Markdown y separadores
  t = t.replace(/[*_`#~^]+/g, '').replace(/\s*[•·▪◦|]\s*/g, ', ').replace(/\s[-–—]{1,2}\s/g, ', ').replace(/^\s*>\s?/gm, '');
  // numeración de listas al inicio de una frase: «1. Primero» → «Primero»
  t = t.replace(/(^|[.!?:]\s+)\(?\d{1,2}[.)]\s+(?=[A-ZÁÉÍÓÚÑa-záéíóúñ¿¡])/g, '$1');
  // abreviaturas y signos que la voz lee mal
  t = t.replace(/\ba\.\s?C\./g, 'antes de Cristo').replace(/\bd\.\s?C\./g, 'después de Cristo').replace(/\bp\.\s?ej\./gi, 'por ejemplo')
    .replace(/\betc\./gi, 'etcétera').replace(/\bEj\.\s*:?/g, 'Ejemplo:').replace(/\bpág\./gi, 'página').replace(/\bnúm\./gi, 'número').replace(/\bvs\.?\s/gi, 'contra ')
    .replace(/(\d)\s?%/g, '$1 por ciento').replace(/(\d)\s?°\s?C\b/g, '$1 grados centígrados').replace(/(\d)\s?°/g, '$1 grados').replace(/\bkm\/h\b/gi, 'kilómetros por hora')
    .replace(/(\d)\s?km\b/g, '$1 kilómetros').replace(/(\d)\s?kg\b/g, '$1 kilos').replace(/(\d)\s?cm\b/g, '$1 centímetros').replace(/\bsiglo ([IVXLC]+)\b/g, 'siglo $1')
    .replace(/\s\/\s/g, ' o ').replace(/\s=\s/g, ' igual a ').replace(/\s\+\s/g, ' más ').replace(/\s×\s/g, ' por ');
  // puntuación ordenada: sin signos repetidos ni espacios antes de ellos
  t = t.replace(/\(\s*\)/g, ' ').replace(/\s+([,.;:!?)])/g, '$1').replace(/([,;:])(?:\s*[,;:.])+/g, '$1').replace(/\.(?:\s*[.,;:])+/g, '.').replace(/([!?])(?:\s*\.)+/g, '$1')
    .replace(/:\s*\./g, ':').replace(/\s+/g, ' ').replace(/^[\s,.;:]+/, '').trim();
  // corte al final de una oración
  if (t.length > max) {
    const c = t.slice(0, max), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('? '), c.lastIndexOf('! '));
    t = i > max * 0.4 ? c.slice(0, i + 1) : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '.';
  }
  return t;
}
window.prepararVoz = prepararVoz;

// la voz general de la app (speak) también usa el texto preparado
if (typeof speak === 'function') {
  const speak0 = speak;
  window.speak = speak = function (text) { const t = prepararVoz(text); if (t) return speak0(t); };
}
