// Aprende y Juega · «Programa y crea juegos» con Teacher Aura
// - Ruta de 5 niveles (lecciones con práctica y estrellas), diccionario y herramientas: sin internet.
// - Taller de juegos: 6 juegos para cambiar con perillas o con código, que se juegan aquí mismo.
// - Aura crea juegos nuevos con su cerebro (Azure, Groq o Gemini) a partir de una idea, los explica y los arregla.
// - Aura (sin internet y con internet) responde preguntas de programación y de diseño de juegos.
'use strict';

SECCIONES.splice(2, 0, {id: 'codigo', t: 'Programa y crea juegos', e: '💻', c: '#E3F8EE', d: 'Aprende a programar con Aura'});

// ---------- Motor de los juegos (va dentro del juego, en un marco aislado) ----------
const PROG_MOTOR = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#000;touch-action:none;-webkit-user-select:none;user-select:none}canvas{display:block}
#fin{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(0,0,0,.6);color:#fff;font:bold 22px sans-serif;text-align:center;padding:20px}
#fin[hidden]{display:none}#fin button{font:bold 20px sans-serif;padding:12px 22px;border-radius:14px;border:0;background:#4CAF50;color:#fff}</style></head>
<body><canvas id="c"></canvas><div id="fin" hidden><div id="finT"></div><button id="otra">🔁 Jugar otra vez</button></div><script>
window.onerror = function (m, s, l) { parent.postMessage({ tipo: 'error', m: String(m), l: l }, '*'); };
const lienzo = document.getElementById('c'), ctx = lienzo.getContext('2d');
let ANCHO = 0, ALTO = 0;
function _ajustar() { ANCHO = lienzo.width = innerWidth; ALTO = lienzo.height = innerHeight; }
_ajustar(); addEventListener('resize', _ajustar);
const teclas = new Set(), toque = { x: 0, y: 0, activo: false }, _alTocar = [];
addEventListener('keydown', e => { if (!teclas.has(e.key) && (e.key === ' ' || e.key === 'ArrowUp')) _alTocar.forEach(f => f(toque.x, toque.y)); teclas.add(e.key); if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault(); });
addEventListener('keyup', e => teclas.delete(e.key));
lienzo.addEventListener('pointerdown', e => { toque.activo = true; toque.x = e.clientX; toque.y = e.clientY; _alTocar.forEach(f => f(e.clientX, e.clientY)); });
lienzo.addEventListener('pointermove', e => { toque.x = e.clientX; toque.y = e.clientY; });
addEventListener('pointerup', () => { toque.activo = false; }); addEventListener('pointercancel', () => { toque.activo = false; });
function alTocar(f) { _alTocar.push(f); }
function direccion() { if (teclas.has('ArrowLeft') || teclas.has('a')) return -1; if (teclas.has('ArrowRight') || teclas.has('d')) return 1; if (toque.activo) return toque.x < ANCHO / 2 ? -1 : 1; return 0; }
function limpiar(c) { ctx.fillStyle = c || '#ffffff'; ctx.fillRect(0, 0, ANCHO, ALTO); }
function emoji(e, x, y, t) { t = t || 32; ctx.font = t + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
function texto(t, x, y, tam, color) { ctx.font = 'bold ' + (tam || 20) + 'px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(t, x, y); ctx.fillStyle = color || '#fff'; ctx.fillText(t, x, y); }
function rect(x, y, w, h, c) { ctx.fillStyle = c || '#333'; ctx.fillRect(x, y, w, h); }
function circulo(x, y, r, c) { ctx.fillStyle = c || '#333'; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); ctx.fill(); }
function choca(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) < (a.r || 16) + (b.r || 16); }
function azar(a, b) { return a + Math.random() * (b - a); }
let _ac = null;
function sonar(t) { try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const f = { punto: [880, 1320, .12], salto: [300, 620, .15], golpe: [220, 70, .25], fin: [523, 1046, .4] }[t] || [440, 440, .1];
  const o = _ac.createOscillator(), g = _ac.createGain(), n = _ac.currentTime; o.frequency.setValueAtTime(f[0], n); o.frequency.exponentialRampToValueAtTime(f[1], n + f[2]);
  g.gain.setValueAtTime(.15, n); g.gain.exponentialRampToValueAtTime(.001, n + f[2]); o.connect(g); g.connect(_ac.destination); o.start(); o.stop(n + f[2]); } catch (e) {} }
let _record = 0;
function record(p) { if ((p || 0) > _record) { _record = p; parent.postMessage({ tipo: 'record', p: p }, '*'); } return _record; }
let _fn = null, _fin = false, _ult = 0;
function cadaCuadro(f) { _fn = f; }
function _bucle(t) { const dt = Math.min(0.05, (t - (_ult || t)) / 1000); _ult = t; if (!_fin && _fn) { try { _fn(dt); } catch (e) { _fin = true; parent.postMessage({ tipo: 'error', m: String(e && e.message || e) }, '*'); } } requestAnimationFrame(_bucle); }
requestAnimationFrame(_bucle);
function finJuego(m) { if (_fin) return; _fin = true; sonar('fin'); document.getElementById('finT').textContent = m || '¡Fin del juego!'; document.getElementById('fin').hidden = false; parent.postMessage({ tipo: 'fin', m: m }, '*'); }
document.getElementById('otra').onclick = () => parent.postMessage({ tipo: 'otra' }, '*');
<\/script>`;

// ---------- Los 6 juegos del Taller ----------
// perillas: {k, t, tipo: 'num'|'emoji'|'color'|'texto', min, max, paso, def}
const PROG_PLANTILLAS = [
  {id: 'atrapa', t: 'Atrapa la fruta', e: '🍎', d: 'Mueve la canasta y atrapa lo que cae.', leccion: 'colisiones',
    perillas: [{k: 'personaje', t: 'Personaje', tipo: 'emoji', def: '🧺'}, {k: 'frutas', t: 'Lo que cae (separado por espacios)', tipo: 'texto', def: '🍎 🍌 🍇 🍓'},
      {k: 'velocidad', t: 'Velocidad con flechas', tipo: 'num', min: 2, max: 20, paso: 1, def: 8}, {k: 'caida', t: 'Velocidad de caída', tipo: 'num', min: 60, max: 500, paso: 10, def: 160},
      {k: 'vidas', t: 'Vidas', tipo: 'num', min: 1, max: 9, paso: 1, def: 3}, {k: 'tamano', t: 'Tamaño del personaje', tipo: 'num', min: 30, max: 100, paso: 5, def: 56}, {k: 'fondo', t: 'Color de fondo', tipo: 'color', def: '#bfe9ff'}],
    codigo: `// 🍎 Atrapa la fruta: mueve el personaje con el dedo o con las flechas.
let jugador = { x: ANCHO / 2, y: ALTO - 60, r: A.tamano / 2 };
let frutas = [];                       // lista con las frutas que van cayendo
let puntos = 0, vidas = A.vidas, espera = 0;
const LISTA = A.frutas.split(' ').filter(Boolean);

cadaCuadro(dt => {
  // 1. Controles: sigue el dedo o usa las flechas
  if (toque.activo) jugador.x += (toque.x - jugador.x) * 0.3;
  else jugador.x += direccion() * A.velocidad * 60 * dt;
  jugador.x = Math.max(jugador.r, Math.min(ANCHO - jugador.r, jugador.x));

  // 2. Cada cierto tiempo cae una fruta nueva en un lugar al azar
  espera -= dt;
  if (espera <= 0) {
    frutas.push({ x: azar(20, ANCHO - 20), y: -20, r: 18, e: LISTA[Math.floor(azar(0, LISTA.length))] || '🍎' });
    espera = Math.max(0.35, 1.2 - puntos * 0.03);   // cada vez caen más seguido
  }

  // 3. Mover las frutas y revisar choques
  for (const f of frutas) f.y += (A.caida + puntos * 4) * dt;
  for (const f of frutas) if (choca(jugador, f)) { f.fuera = true; puntos++; sonar('punto'); }
  for (const f of frutas) if (!f.fuera && f.y > ALTO + 20) { f.fuera = true; vidas--; sonar('golpe'); }
  frutas = frutas.filter(f => !f.fuera);
  if (vidas <= 0) finJuego('¡Atrapaste ' + puntos + '! Récord: ' + record(puntos));

  // 4. Dibujar todo
  limpiar(A.fondo);
  for (const f of frutas) emoji(f.e, f.x, f.y, 36);
  emoji(A.personaje, jugador.x, jugador.y, A.tamano);
  texto('Puntos: ' + puntos, 12, 28);
  texto('❤️'.repeat(Math.max(0, vidas)), Math.max(130, ANCHO - 28 * vidas - 12), 28);
});`},
  {id: 'saltarin', t: 'Saltarín', e: '🦘', d: 'Toca para saltar los obstáculos.', leccion: 'gravedad',
    perillas: [{k: 'personaje', t: 'Personaje', tipo: 'emoji', def: '🐸'}, {k: 'obstaculo', t: 'Obstáculo', tipo: 'emoji', def: '🌵'},
      {k: 'salto', t: 'Fuerza del salto', tipo: 'num', min: 300, max: 1100, paso: 20, def: 680}, {k: 'gravedad', t: 'Gravedad', tipo: 'num', min: 300, max: 3500, paso: 50, def: 1700},
      {k: 'velocidad', t: 'Velocidad del camino', tipo: 'num', min: 100, max: 700, paso: 10, def: 260}, {k: 'fondo', t: 'Cielo', tipo: 'color', def: '#ffe8c2'}, {k: 'suelo', t: 'Suelo', tipo: 'color', def: '#c68642'}],
    codigo: `// 🦘 Saltarín: toca la pantalla (o la barra espaciadora) para saltar.
const suelo = ALTO - 90;
let j = { x: 90, y: suelo, vy: 0, r: 20 };
let obstaculos = [], puntos = 0, espera = 1.2, enSuelo = true;

function saltar() {
  if (!enSuelo) return;          // solo salta si está en el suelo
  j.vy = -A.salto;               // empujón hacia arriba (y negativa)
  enSuelo = false; sonar('salto');
}
alTocar(saltar);

cadaCuadro(dt => {
  // Gravedad: la velocidad hacia abajo crece poco a poco
  j.vy += A.gravedad * dt;
  j.y += j.vy * dt;
  if (j.y >= suelo) { j.y = suelo; j.vy = 0; enSuelo = true; }

  // Obstáculos que vienen desde la derecha
  espera -= dt;
  if (espera <= 0) { obstaculos.push({ x: ANCHO + 30, y: suelo + 2, r: 16 }); espera = azar(0.9, 2.1); }
  const vel = A.velocidad + puntos * 8;      // más rápido con cada punto
  for (const o of obstaculos) o.x -= vel * dt;
  for (const o of obstaculos) if (!o.pasado && o.x < j.x - 24) { o.pasado = true; puntos++; sonar('punto'); }
  obstaculos = obstaculos.filter(o => o.x > -40);
  for (const o of obstaculos) if (choca(j, o)) finJuego('¡Saltaste ' + puntos + '! Récord: ' + record(puntos));

  limpiar(A.fondo);
  rect(0, suelo + 24, ANCHO, ALTO, A.suelo);
  for (const o of obstaculos) emoji(A.obstaculo, o.x, o.y, 40);
  emoji(A.personaje, j.x, j.y, 46);
  texto('Saltos: ' + puntos, 12, 28);
});`},
  {id: 'meteoros', t: 'Esquiva los meteoritos', e: '☄️', d: 'Mueve la nave y sobrevive.', leccion: 'listas',
    perillas: [{k: 'personaje', t: 'Nave', tipo: 'emoji', def: '🚀'}, {k: 'roca', t: 'Meteorito', tipo: 'emoji', def: '☄️'},
      {k: 'cuantas', t: 'Meteoritos por segundo', tipo: 'num', min: 1, max: 10, paso: 1, def: 2}, {k: 'caida', t: 'Velocidad', tipo: 'num', min: 80, max: 600, paso: 10, def: 200},
      {k: 'fondo', t: 'Espacio', tipo: 'color', def: '#0b1d3a'}],
    codigo: `// ☄️ Esquiva los meteoritos: arrastra el dedo o usa las flechas. ¡Aguanta lo más que puedas!
let nave = { x: ANCHO / 2, y: ALTO - 90, r: 18 };
let rocas = [], tiempo = 0, espera = 0;
const estrellas = [];
for (let i = 0; i < 40; i++) estrellas.push({ x: azar(0, ANCHO), y: azar(0, ALTO), r: azar(0.5, 2) });

cadaCuadro(dt => {
  tiempo += dt;
  if (toque.activo) { nave.x += (toque.x - nave.x) * 0.25; nave.y += (toque.y - 60 - nave.y) * 0.25; }
  else {
    nave.x += direccion() * 300 * dt;
    if (teclas.has('ArrowUp')) nave.y -= 300 * dt;
    if (teclas.has('ArrowDown')) nave.y += 300 * dt;
  }
  nave.x = Math.max(20, Math.min(ANCHO - 20, nave.x));
  nave.y = Math.max(60, Math.min(ALTO - 20, nave.y));

  espera -= dt;
  if (espera <= 0) { rocas.push({ x: azar(0, ANCHO), y: -30, r: 16, v: A.caida * azar(0.8, 1.4) + tiempo * 6 }); espera = 1 / (A.cuantas + tiempo / 15); }
  for (const r of rocas) r.y += r.v * dt;
  rocas = rocas.filter(r => r.y < ALTO + 40);
  for (const r of rocas) if (choca(nave, r)) { sonar('golpe'); finJuego('Aguantaste ' + tiempo.toFixed(1) + ' segundos. Récord: ' + record(Math.floor(tiempo)) + ' s'); }

  limpiar(A.fondo);
  for (const s of estrellas) circulo(s.x, s.y, s.r, '#ffffff');
  for (const r of rocas) emoji(A.roca, r.x, r.y, 34);
  emoji(A.personaje, nave.x, nave.y, 42);
  texto('⏱️ ' + tiempo.toFixed(1) + ' s', 12, 28);
});`},
  {id: 'pong', t: 'Pong contra Aura', e: '🏓', d: 'El clásico: no dejes pasar la pelota.', leccion: 'movimiento',
    perillas: [{k: 'pelota', t: 'Pelota', tipo: 'emoji', def: '⚽'}, {k: 'velocidad', t: 'Velocidad de la pelota', tipo: 'num', min: 150, max: 700, paso: 10, def: 300},
      {k: 'dificultad', t: 'Qué tan bueno es Aura (1 a 10)', tipo: 'num', min: 1, max: 10, paso: 1, def: 4}, {k: 'ancho', t: 'Ancho de tu raqueta', tipo: 'num', min: 50, max: 220, paso: 10, def: 110},
      {k: 'fondo', t: 'Cancha', tipo: 'color', def: '#1b5e20'}],
    codigo: `// 🏓 Pong: mueve tu raqueta (abajo) con el dedo o las flechas. Aura juega arriba.
let tu = { x: ANCHO / 2, y: ALTO - 40, w: A.ancho };
let owl = { x: ANCHO / 2, y: 50, w: 100 };
let bola = { x: ANCHO / 2, y: ALTO / 2, vx: 120, vy: A.velocidad, r: 14 };
let tusPuntos = 0, puntosOwl = 0;

function sacar(haciaAbajo) {
  bola.x = ANCHO / 2; bola.y = ALTO / 2;
  bola.vx = azar(-150, 150); bola.vy = haciaAbajo ? A.velocidad : -A.velocidad;
}

cadaCuadro(dt => {
  // Tu raqueta
  if (toque.activo) tu.x = toque.x; else tu.x += direccion() * 420 * dt;
  tu.x = Math.max(tu.w / 2, Math.min(ANCHO - tu.w / 2, tu.x));
  // Aura sigue la pelota, pero no tan rápido (así le puedes ganar)
  owl.x += Math.sign(bola.x - owl.x) * Math.min(Math.abs(bola.x - owl.x), A.dificultad * 45 * dt);

  bola.x += bola.vx * dt; bola.y += bola.vy * dt;
  if (bola.x < bola.r || bola.x > ANCHO - bola.r) { bola.vx = -bola.vx; bola.x = Math.max(bola.r, Math.min(ANCHO - bola.r, bola.x)); }
  // Rebote en las raquetas: el ángulo depende de dónde pegue
  if (bola.vy > 0 && bola.y > tu.y - 16 && bola.y < tu.y + 10 && Math.abs(bola.x - tu.x) < tu.w / 2 + bola.r) { bola.vy = -Math.abs(bola.vy) * 1.05; bola.vx = (bola.x - tu.x) * 6; sonar('salto'); }
  if (bola.vy < 0 && bola.y < owl.y + 16 && bola.y > owl.y - 10 && Math.abs(bola.x - owl.x) < owl.w / 2 + bola.r) { bola.vy = Math.abs(bola.vy); bola.vx = (bola.x - owl.x) * 6; sonar('salto'); }
  if (bola.y > ALTO + 20) { puntosOwl++; sonar('golpe'); sacar(false); }
  if (bola.y < -20) { tusPuntos++; sonar('punto'); sacar(true); }
  if (tusPuntos >= 5) finJuego('¡Le ganaste a Aura ' + tusPuntos + ' a ' + puntosOwl + '! 🏆');
  if (puntosOwl >= 5) finJuego('Aura ganó ' + puntosOwl + ' a ' + tusPuntos + '. ¡Otra vez!');

  limpiar(A.fondo);
  rect(0, ALTO / 2 - 1, ANCHO, 2, 'rgba(255,255,255,.5)');
  rect(tu.x - tu.w / 2, tu.y, tu.w, 14, '#ffffff');
  rect(owl.x - owl.w / 2, owl.y - 14, owl.w, 14, '#ffd54f');
  emoji('🦉', owl.x, owl.y - 34, 26);
  emoji(A.pelota, bola.x, bola.y, 28);
  texto('Tú ' + tusPuntos + '  ·  Aura ' + puntosOwl, 12, ALTO / 2 - 20);
});`},
  {id: 'laberinto', t: 'Laberinto', e: '🧭', d: 'Llega a la estrella. ¡Cada nivel es más grande!', leccion: 'bucles',
    perillas: [{k: 'personaje', t: 'Personaje', tipo: 'emoji', def: '🐭'}, {k: 'meta', t: 'Meta', tipo: 'emoji', def: '🧀'},
      {k: 'tamano', t: 'Tamaño inicial (casillas)', tipo: 'num', min: 4, max: 14, paso: 1, def: 6}, {k: 'pared', t: 'Color de las paredes', tipo: 'color', def: '#5d4037'}, {k: 'fondo', t: 'Piso', tipo: 'color', def: '#fff8e1'}],
    codigo: `// 🧭 Laberinto: muévete con las flechas o tocando hacia donde quieres ir.
let n, celdas, yo, nivel = 1, tiempo = 0;

// Crea un laberinto nuevo con el algoritmo «búsqueda en profundidad»
function crear(tam) {
  n = tam;
  celdas = [];
  for (let i = 0; i < n * n; i++) celdas.push({ arriba: true, abajo: true, izq: true, der: true, visto: false });
  const pila = [0]; celdas[0].visto = true;
  while (pila.length) {
    const c = pila[pila.length - 1], x = c % n, y = Math.floor(c / n);
    const vecinos = [];
    if (y > 0 && !celdas[c - n].visto) vecinos.push(['arriba', c - n, 'abajo']);
    if (y < n - 1 && !celdas[c + n].visto) vecinos.push(['abajo', c + n, 'arriba']);
    if (x > 0 && !celdas[c - 1].visto) vecinos.push(['izq', c - 1, 'der']);
    if (x < n - 1 && !celdas[c + 1].visto) vecinos.push(['der', c + 1, 'izq']);
    if (!vecinos.length) { pila.pop(); continue; }
    const [lado, otra, opuesto] = vecinos[Math.floor(azar(0, vecinos.length))];
    celdas[c][lado] = false; celdas[otra][opuesto] = false; celdas[otra].visto = true;
    pila.push(otra);
  }
  yo = 0;
}
crear(A.tamano);

function mover(lado, dx, dy) {
  if (celdas[yo][lado]) return;   // hay pared: no se puede
  yo += dx + dy * n;
  if (yo === n * n - 1) { sonar('fin'); nivel++; crear(Math.min(A.tamano + nivel - 1, 20)); } else sonar('salto');
}
addEventListener('keydown', e => {
  if (e.key === 'ArrowUp') mover('arriba', 0, -1);
  if (e.key === 'ArrowDown') mover('abajo', 0, 1);
  if (e.key === 'ArrowLeft') mover('izq', -1, 0);
  if (e.key === 'ArrowRight') mover('der', 1, 0);
});
alTocar((tx, ty) => {
  const t = Math.min(ANCHO, ALTO - 60) / n, ox = (ANCHO - t * n) / 2, oy = 60;
  const px = ox + (yo % n + 0.5) * t, py = oy + (Math.floor(yo / n) + 0.5) * t;
  const dx = tx - px, dy = ty - py;
  if (Math.abs(dx) > Math.abs(dy)) mover(dx > 0 ? 'der' : 'izq', dx > 0 ? 1 : -1, 0);
  else mover(dy > 0 ? 'abajo' : 'arriba', 0, dy > 0 ? 1 : -1);
});

cadaCuadro(dt => {
  tiempo += dt;
  const t = Math.min(ANCHO, ALTO - 60) / n, ox = (ANCHO - t * n) / 2, oy = 60;
  limpiar(A.fondo);
  for (let i = 0; i < n * n; i++) {
    const x = ox + (i % n) * t, y = oy + Math.floor(i / n) * t, c = celdas[i];
    if (c.arriba) rect(x, y, t, 3, A.pared);
    if (c.izq) rect(x, y, 3, t, A.pared);
    if (c.abajo) rect(x, y + t - 3, t, 3, A.pared);
    if (c.der) rect(x + t - 3, y, 3, t, A.pared);
  }
  emoji(A.meta, ox + (n - 0.5) * t, oy + (n - 0.5) * t, t * 0.7);
  emoji(A.personaje, ox + (yo % n + 0.5) * t, oy + (Math.floor(yo / n) + 0.5) * t, t * 0.7);
  texto('Nivel ' + nivel + '  ·  ⏱️ ' + Math.floor(tiempo) + ' s', 12, 28, 20, '#333');
});`},
  {id: 'topos', t: 'Toca los topos', e: '🐹', d: '¡Rápido! Tienes 30 segundos.', leccion: 'eventos',
    perillas: [{k: 'topo', t: 'Lo que sale', tipo: 'emoji', def: '🐹'}, {k: 'segundos', t: 'Segundos de juego', tipo: 'num', min: 10, max: 90, paso: 5, def: 30},
      {k: 'rapidez', t: 'Qué tan rápido se esconde (segundos)', tipo: 'num', min: 0.4, max: 3, paso: 0.1, def: 1.2}, {k: 'fondo', t: 'Pasto', tipo: 'color', def: '#8bc34a'}],
    codigo: `// 🐹 Toca los topos antes de que se escondan.
let puntos = 0, tiempo = A.segundos, activo = -1, queda = 0;
function hueco(i) {   // posición de cada uno de los 9 huecos (3 x 3)
  const t = Math.min(ANCHO, ALTO - 80) / 3;
  return { x: (ANCHO - t * 3) / 2 + (i % 3 + 0.5) * t, y: 80 + (Math.floor(i / 3) + 0.5) * t, r: t * 0.35 };
}
alTocar((x, y) => {
  if (activo >= 0 && choca({ x, y, r: 4 }, hueco(activo))) { puntos++; sonar('punto'); activo = -1; queda = 0.25; }
});
cadaCuadro(dt => {
  tiempo -= dt; queda -= dt;
  if (queda <= 0) { activo = activo >= 0 ? -1 : Math.floor(azar(0, 9)); queda = activo >= 0 ? A.rapidez : azar(0.2, 0.7); }
  if (tiempo <= 0) finJuego('¡Tocaste ' + puntos + ' topos! Récord: ' + record(puntos));
  limpiar(A.fondo);
  for (let i = 0; i < 9; i++) { const h = hueco(i); circulo(h.x, h.y + h.r * 0.4, h.r, '#5d4037'); if (i === activo) emoji(A.topo, h.x, h.y, h.r * 1.4); }
  texto('Puntos: ' + puntos, 12, 28);
  texto('⏱️ ' + Math.max(0, Math.ceil(tiempo)), ANCHO - 80, 28);
});`},
];

// ---------- Utilidades ----------
const progNinos = () => (typeof PERFIL !== 'undefined' ? PERFIL.esNino() : true);
const progGet = (k, d) => (typeof PERFIL !== 'undefined' ? PERFIL.get(k, d) : store.get(k, d));
const progSet = (k, v) => (typeof PERFIL !== 'undefined' ? PERFIL.set(k, v) : store.set(k, v));
const progNorm = s => norm(String(s || '')).replace(/[¿?¡!.,;:()"«»]/g, ' ').replace(/\s+/g, ' ').trim();
const progCodigoHtml = c => `<pre style="background:#1e1e2e;color:#e6e6f0;padding:12px;border-radius:12px;overflow:auto;font:13px/1.45 Consolas,monospace;white-space:pre">${esc(c)}</pre>`;
const progVolver = (a, t) => `<button class="sec sm" onclick="${a}">← ${t || 'Volver'}</button>`;
function progLimpiar() { stopSpeak(); window.scrollTo(0, 0); if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } }

// ---------- Inicio de la sección ----------
R.codigo = function () {
  const hechas = progGet('prog_hechas', []);
  const mis = progGet('prog_juegos', []);
  view.innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#E3F8EE,#fff)">
      <div class="row" style="flex-wrap:nowrap">${auraAv(48)}<span style="font-size:30px">💻</span>
        <div><b>¡Vamos a programar!</b><div class="muted">${progNinos() ? 'Aprende paso a paso, cambia juegos y crea los tuyos.' : 'Lógica, JavaScript para juegos, diseño y herramientas profesionales.'}</div></div></div>
      <div class="bar" style="margin-top:10px"><i style="width:${Math.round(100 * hechas.length / PROG_LECCIONES.length)}%;background:#4CAF50"></i></div>
      <small class="muted">${hechas.length} de ${PROG_LECCIONES.length} lecciones completadas</small>
    </div>
    <div class="grid">
      <button class="tile" onclick="progRuta()"><span class="em" style="background:#FFF1CC">📘</span>Aprende a programar<small>5 niveles con práctica</small></button>
      <button class="tile" onclick="progTaller()"><span class="em" style="background:#DDF5E8">🕹️</span>Taller de juegos<small>${PROG_PLANTILLAS.length} juegos${mis.length ? ' · ' + mis.length + ' tuyos' : ''}</small></button>
      <button class="tile" onclick="progCrear()"><span class="em" style="background:#FFDDEE">✨</span>Aura crea tu juego<small>Describe tu idea</small></button>
      <button class="tile" onclick="progChat()"><span class="em" style="background:#DCEFFF">💬</span>Pregúntale a Aura<small>Programación y juegos</small></button>
      <button class="tile" onclick="progGlosario()"><span class="em" style="background:#E9E1FF">📖</span>Diccionario<small>${PROG_GLOSARIO.length} palabras</small></button>
      <button class="tile" onclick="progHerramientas()"><span class="em" style="background:#FFE3D8">🚀</span>Sigue aprendiendo<small>Scratch, Godot, Roblox…</small></button>
    </div>`;
};

// ---------- Ruta y lecciones ----------
function progRuta() {
  progLimpiar();
  const hechas = new Set(progGet('prog_hechas', []));
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📘 Aprende a programar</h2>${progVolver("go('codigo')")}</div></div>` +
    PROG_NIVELES.map(nv => `<div class="card"><h3 style="margin:0 0 8px">${nv.e} Nivel ${nv.n}: ${esc(nv.t)}</h3><div class="opts">` +
      PROG_LECCIONES.filter(l => l.nivel === nv.n).map(l => `<button onclick="progLeccion('${l.id}')" style="text-align:left">${hechas.has(l.id) ? '✅' : l.e} ${esc(l.t)}</button>`).join('') + '</div></div>').join('');
}

function progLeccion(id) {
  progLimpiar();
  const i = PROG_LECCIONES.findIndex(l => l.id === id), l = PROG_LECCIONES[i];
  if (!l) return progRuta();
  const nino = progNinos(), texto = nino ? l.nino : l.adulto;
  const plantilla = PROG_PLANTILLAS.find(p => p.leccion === l.id);
  view.innerHTML = `<div class="card">
      <div class="row" style="justify-content:space-between"><small class="muted">Nivel ${l.nivel} · lección ${PROG_LECCIONES.filter(x => x.nivel === l.nivel).indexOf(l) + 1}</small>${progVolver('progRuta()', 'Lecciones')}</div>
      <h2>${l.e} ${esc(l.t)}</h2>
      <div class="owlm" style="font-size:17px;line-height:1.5">🔮 ${texto}</div>
      <div class="row" style="margin-top:8px"><button class="sec sm" id="oirL">🔊 Escuchar a Aura</button>${!nino ? '' : `<button class="sec sm" id="masL">🎓 Ver explicación para grandes</button>`}</div>
      <div id="masT"></div>
      ${l.ejemplo ? `<h3>Así se ve en código</h3>${progCodigoHtml(l.ejemplo)}` : ''}
      ${plantilla ? `<button class="sec" style="width:100%;margin-top:6px" onclick="progEditor('${plantilla.id}')">🕹️ Pruébalo en «${esc(plantilla.t)}»</button>` : ''}
    </div>
    <div class="card"><h3 style="margin-top:0">✏️ Practica</h3><div id="quiz"></div></div>
    <div class="card"><h3 style="margin-top:0">🏅 Reto</h3><p>${esc(l.reto)}</p>
      <div class="row" style="justify-content:space-between">
        ${i > 0 ? `<button class="sec" onclick="progLeccion('${PROG_LECCIONES[i - 1].id}')">← Anterior</button>` : '<span></span>'}
        ${i < PROG_LECCIONES.length - 1 ? `<button onclick="progLeccion('${PROG_LECCIONES[i + 1].id}')">Siguiente →</button>` : `<button onclick="progRuta()">🏁 Terminé la ruta</button>`}
      </div></div>`;
  $('#oirL').onclick = () => speak(String(texto).replace(/<[^>]+>/g, ''));
  if ($('#masL')) $('#masL').onclick = () => { $('#masT').innerHTML = `<div class="owlm" style="margin-top:8px;background:#F3F0FF">🎓 ${l.adulto}</div>`; $('#masL').remove(); };
  // Preguntas: una a la vez; al terminar, la lección queda completada
  let q = 0, buenas = 0;
  const pintarQuiz = () => {
    if (q >= l.quiz.length) {
      const hechas = new Set(progGet('prog_hechas', []));
      const nueva = !hechas.has(l.id); hechas.add(l.id); progSet('prog_hechas', [...hechas]);
      $('#quiz').innerHTML = `<p><b>${buenas === l.quiz.length ? '¡Perfecto! 🎉' : '¡Bien hecho! 👍'}</b> Respondiste ${buenas} de ${l.quiz.length}. Lección completada ✅</p>`;
      if (nueva) stars(buenas + 1);
      return;
    }
    const p = l.quiz[q];
    $('#quiz').innerHTML = `<p><b>${esc(p.p)}</b></p><div class="opts">${p.o.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
    $('#quiz').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.k === p.r;
      if (ok) { buenas++; SFX.star && SFX.star(); toast('¡Correcto! 🔮'); } else toast('Casi… la respuesta era: ' + p.o[p.r]);
      b.style.background = ok ? '#C8F7D4' : '#FFD6D6';
      setTimeout(() => { q++; pintarQuiz(); }, ok ? 600 : 1500);
    });
  };
  pintarQuiz();
}

// ---------- Taller de juegos ----------
function progTaller() {
  progLimpiar();
  const mis = progGet('prog_juegos', []);
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">🕹️ Taller de juegos</h2>${progVolver("go('codigo')")}</div>
      <p class="muted">Elige un juego: juégalo, cambia sus perillas (velocidad, personajes, colores)${progNinos() ? '' : ' o su código'} y guárdalo como tuyo.</p></div>
    <div class="grid">${PROG_PLANTILLAS.map(p => `<button class="tile" onclick="progEditor('${p.id}')"><span class="em" style="background:#DDF5E8">${p.e}</span>${esc(p.t)}<small>${esc(p.d)}</small></button>`).join('')}</div>
    ${mis.length ? `<div class="card"><h3 style="margin-top:0">⭐ Mis juegos</h3><div class="opts">${mis.map((m, i) => `<div class="row" style="flex-wrap:nowrap"><button style="flex:1;text-align:left" onclick="progEditor(null, ${i})">${esc(m.e || '🎮')} ${esc(m.t)}</button><button class="sec sm" onclick="progBorrarMio(${i})" title="Eliminar">🗑️</button></div>`).join('')}</div></div>` : ''}`;
}
function progBorrarMio(i) {
  const mis = progGet('prog_juegos', []), m = mis[i]; if (!m) return;
  modal(`<h2>🗑️ ¿Eliminar «${esc(m.t)}»?</h2><p>Se borra solo de este teléfono. Si lo exportaste como archivo, esa copia sigue igual.</p>
    <div class="row"><button data-si>Sí, eliminar</button><button class="sec" data-cerrar>No</button></div>`, c => {
    c.querySelector('[data-si]').onclick = () => { mis.splice(i, 1); progSet('prog_juegos', mis); cerrarModal(); progTaller(); };
  });
}

// juego = {id, t, e, perillas, codigo, A (valores)}
let progJuego = null, progUltimoError = '';
function progValoresDe(j) { const A = {}; (j.perillas || []).forEach(p => { A[p.k] = j.A && j.A[p.k] != null ? j.A[p.k] : p.def; }); return Object.assign(A, j.A || {}); }
function progHtml(j) {
  const A = progValoresDe(j);
  A._record = progGet('prog_record_' + (j.base || j.id), 0);
  return PROG_MOTOR.replace('<\/script>', '') + `\nconst A = ${JSON.stringify(A).replace(/</g, '\\u003c')};\n_record = A._record || 0;\ntry {\n${j.codigo}\n} catch (e) { parent.postMessage({ tipo: 'error', m: String(e && e.message || e) }, '*'); }\n<\/script></body></html>`;
}

function progEditor(id, mio) {
  progLimpiar();
  if (mio != null) { const m = progGet('prog_juegos', [])[mio]; if (!m) return progTaller(); progJuego = JSON.parse(JSON.stringify(m)); progJuego.indice = mio; }
  else if (id) { const p = PROG_PLANTILLAS.find(x => x.id === id); progJuego = {id: p.id, base: p.id, t: p.t, e: p.e, perillas: p.perillas, codigo: p.codigo, A: {}}; }
  const j = progJuego; if (!j) return progTaller();
  const verCodigo = !progNinos() || progGet('prog_ver_codigo', false);
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(j.e || '🎮')} ${esc(j.t)}</h2>${progVolver('progTaller()', 'Taller')}</div></div>
    <div class="card" style="padding:6px"><iframe id="juegoMarco" sandbox="allow-scripts" title="Juego" style="width:100%;height:62vh;border:0;border-radius:12px;background:#000"></iframe>
      <div class="row" style="margin-top:6px"><button id="jugar">🔁 Reiniciar</button><button class="sec" id="grande">⛶ Pantalla completa</button></div>
      <div id="jerror"></div></div>
    ${(j.perillas || []).length ? `<div class="card"><h3 style="margin-top:0">🎛️ Perillas</h3><div id="perillas">${j.perillas.map(p => {
      const v = progValoresDe(j)[p.k];
      if (p.tipo === 'num') return `<label style="display:block;margin:8px 0">${esc(p.t)}: <b id="v_${p.k}">${v}</b><input type="range" data-k="${p.k}" min="${p.min}" max="${p.max}" step="${p.paso}" value="${v}" style="padding:0"></label>`;
      if (p.tipo === 'color') return `<label style="display:block;margin:8px 0">${esc(p.t)} <input type="color" data-k="${p.k}" value="${esc(v)}" style="width:70px;height:40px;padding:2px;vertical-align:middle"></label>`;
      return `<label style="display:block;margin:8px 0">${esc(p.t)}<input data-k="${p.k}" value="${esc(v)}" maxlength="${p.tipo === 'emoji' ? 8 : 60}"></label>`;
    }).join('')}</div><button class="sec sm" id="restaurar">↩️ Valores originales</button></div>` : ''}
    <div class="card"><h3 style="margin-top:0">🧑‍💻 El código</h3>
      ${verCodigo ? '' : '<p class="muted">El código es la receta del juego. Míralo y cambia los números para ver qué pasa.</p>'}
      <button class="sec" id="verCod">${verCodigo ? '🙈 Ocultar el código' : '👀 Ver el código'}</button>
      <div id="codBox" ${verCodigo ? '' : 'hidden'}><textarea id="cod" spellcheck="false" style="min-height:300px;font:13px/1.45 Consolas,monospace;background:#1e1e2e;color:#e6e6f0;white-space:pre;margin-top:8px">${esc(j.codigo)}</textarea>
        <button style="width:100%;margin-top:6px" id="probarCod">▶️ Probar mis cambios</button></div></div>
    <div class="card"><h3 style="margin-top:0">🔮 Aura te ayuda</h3>
      <div class="row"><button class="sec" id="explica">🧠 Explícame este juego</button><button class="sec" id="arregla">🔧 Arregla el error</button></div>
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input id="cambio" placeholder="¿Qué le cambio? Ej.: que haya monedas doradas" style="flex:1;min-width:0"><button id="hazlo">✨ Hazlo</button></div>
      <div id="owlResp"></div></div>
    <div class="card"><div class="row"><button id="guardarMio">💾 Guardar como mío</button><button class="sec" id="exportar">📤 Exportar (.html)</button><button class="sec" id="aDrive">☁️ Guardar en el Drive</button></div><div id="driveMsg" class="muted"></div></div>`;
  const marco = $('#juegoMarco');
  const correr = () => { progUltimoError = ''; $('#jerror').innerHTML = ''; marco.srcdoc = progHtml(j); setTimeout(() => { try { marco.focus(); } catch (e) {} }, 300); };
  const alMensaje = e => {
    if (e.source !== marco.contentWindow || !e.data) return;
    const d = e.data;
    if (d.tipo === 'error') { progUltimoError = d.m + (d.l ? ' (línea ' + (d.l - 0) + ')' : ''); $('#jerror').innerHTML = `<div class="owlm" style="background:#FFF4E0;margin-top:8px">🐞 Hay un error: <b>${esc(d.m)}</b><br><small>Toca «🔧 Arregla el error» y Aura te ayuda${CEREBRO.hay() ? '' : ' (necesita internet y un cerebro: Gemini, Groq o Azure)'}, o revisa el código.</small></div>`; }
    if (d.tipo === 'record') { const k = 'prog_record_' + (j.base || j.id); if (d.p > progGet(k, 0)) { progSet(k, d.p); toast('🏆 ¡Nuevo récord: ' + d.p + '!'); } }
    if (d.tipo === 'fin') stars(1);
    if (d.tipo === 'otra') correr();
  };
  window.addEventListener('message', alMensaje);
  cleanup = () => { window.removeEventListener('message', alMensaje); marco.srcdoc = ''; };
  correr();
  $('#jugar').onclick = correr;
  $('#grande').onclick = () => { try { (marco.requestFullscreen || marco.webkitRequestFullscreen).call(marco); } catch (e) { toast('Tu teléfono no permite pantalla completa aquí'); } };
  view.querySelectorAll('#perillas [data-k]').forEach(inp => inp.oninput = () => {
    const p = j.perillas.find(x => x.k === inp.dataset.k);
    j.A[p.k] = p.tipo === 'num' ? Number(inp.value) : inp.value;
    if ($('#v_' + p.k)) $('#v_' + p.k).textContent = inp.value;
    clearTimeout(progEditor.t); progEditor.t = setTimeout(correr, 350);
  });
  if ($('#restaurar')) $('#restaurar').onclick = () => { j.A = {}; progEditor(null, null); };
  $('#verCod').onclick = () => { const b = $('#codBox'); b.hidden = !b.hidden; $('#verCod').textContent = b.hidden ? '👀 Ver el código' : '🙈 Ocultar el código'; if (progNinos()) progSet('prog_ver_codigo', !b.hidden); };
  $('#probarCod').onclick = () => { j.codigo = $('#cod').value; correr(); window.scrollTo({top: 0, behavior: 'smooth'}); };
  const ayudaIA = (boton, pedido, cambiaCodigo) => conIA(() => pensando(boton, async () => {
    j.codigo = $('#cod').value || j.codigo;
    if (cambiaCodigo) {
      const nuevo = await progIACodigo(pedido, j.codigo);
      j.codigo = nuevo; $('#cod').value = nuevo; correr();
      $('#owlResp').innerHTML = '<div class="owlm" style="margin-top:8px">🔮 ¡Listo! Ya cambié el juego. Pruébalo arriba. Si no te gusta, toca «↩️» o vuelve a abrir el juego.</div>';
    } else {
      const r = await CEREBRO.texto(pedido, {max: 1400});
      $('#owlResp').innerHTML = `<div class="owlm" style="margin-top:8px">🔮 ${r} <button class="sec sm" id="oirR">🔊</button></div>`;
      $('#oirR').onclick = () => speak(r.replace(/<[^>]+>/g, ''));
    }
  }));
  $('#explica').onclick = e => ayudaIA(e.currentTarget, `Explica este juego de JavaScript ${progNinos() ? 'a un niño de ' + PERFIL.edad() + ' años, con palabras sencillas y emojis' : 'a un adulto que aprende a programar'}: qué hace cada parte (variables, bucle del juego, controles, choques, dibujo) y propone 3 cambios fáciles para practicar. Máximo 200 palabras.\n\nCódigo:\n${$('#cod').value}`, false);
  $('#arregla').onclick = e => { if (!progUltimoError) { toast('El juego no tiene errores ahora 👍'); return; } ayudaIA(e.currentTarget, 'El juego muestra este error: «' + progUltimoError + '». Corrígelo sin cambiar lo que hace el juego.', true); };
  $('#hazlo').onclick = e => { const t = $('#cambio').value.trim(); if (!t) { $('#cambio').focus(); return; } ayudaIA(e.currentTarget, t, true); };
  $('#cambio').onkeydown = e => { if (e.key === 'Enter') $('#hazlo').click(); };
  $('#guardarMio').onclick = () => {
    modal(`<h2>💾 Guardar mi juego</h2><label>Nombre<input id="nomJ" value="${esc(j.indice != null ? j.t : 'Mi ' + j.t.toLowerCase())}" maxlength="40"></label>
      <label>Emoji<input id="emoJ" value="${esc(j.e || '🎮')}" maxlength="8"></label><div class="row"><button data-g>Guardar</button><button class="sec" data-cerrar>Cancelar</button></div>`, c => {
      c.querySelector('[data-g]').onclick = () => {
        j.codigo = $('#cod').value || j.codigo;
        const mis = progGet('prog_juegos', []);
        const copia = {id: 'm' + Date.now(), base: j.base || j.id, t: c.querySelector('#nomJ').value.trim() || 'Mi juego', e: c.querySelector('#emoJ').value.trim() || '🎮', perillas: j.perillas, codigo: j.codigo, A: j.A};
        if (j.indice != null && mis[j.indice]) mis[j.indice] = copia; else { mis.push(copia); j.indice = mis.length - 1; }
        progSet('prog_juegos', mis); j.t = copia.t; j.e = copia.e; cerrarModal(); toast('💾 Guardado en «Mis juegos»'); stars(2);
      };
    });
  };
  // El archivo exportado abre solo en cualquier navegador: ahí «Jugar otra vez» recarga la página
  $('#exportar').onclick = () => {
    j.codigo = $('#cod').value || j.codigo;
    const html = progHtml(j).replace('</body></html>', '<script>addEventListener("message", e => { if (e.data && e.data.tipo === "otra" && parent === window) location.reload(); });<\/script></body></html>');
    saveBlob(new Blob([html], {type: 'text/html'}), (j.t || 'juego').replace(/[^\wáéíóúñ ]+/gi, '').trim() + '.html');
  };
  // ☁️ Google: el juego queda en el Drive (carpeta «Mis juegos»), se abre en cualquier computador
  $('#aDrive').onclick = async e => {
    const m = $('#driveMsg'), bt = e.currentTarget;
    if (typeof TGOOGLE === 'undefined' || !TGOOGLE.lista()) { m.textContent = 'Primero conecta Google en Tareas con Aura → ☁️ Google.'; return; }
    j.codigo = $('#cod').value || j.codigo; bt.disabled = true; m.textContent = '⏳ Guardando en el Drive…';
    try {
      const html = progHtml(j).replace('</body></html>', '<script>addEventListener("message", e => { if (e.data && e.data.tipo === "otra" && parent === window) location.reload(); });<\/script></body></html>');
      const r = await TGOOGLE.subirArchivo(new Blob([html], {type: 'text/html'}), (j.t || 'juego').replace(/[^\wáéíóúñ ]+/gi, '').trim() + '.html', 'Mis juegos');
      m.innerHTML = '✅ Guardado en el Drive, carpeta «Mis juegos». ' + (r.url ? `<a class="link" href="${esc(r.url)}" target="_blank" rel="noopener">Abrir</a>` : '');
    } catch (er) { m.textContent = '😕 ' + er.message; }
    bt.disabled = false;
  };
}

// ---------- Aura crea y cambia juegos (Gemini) ----------
const PROG_API = `Escribe SOLO JavaScript (sin HTML, sin import, sin librerías ni archivos externos, sin fetch). Ya existen estas herramientas:
- Variables: ANCHO, ALTO (tamaño de la pantalla, cambian si gira), ctx (contexto 2D del canvas), teclas (Set con las teclas presionadas, ej. 'ArrowLeft', ' '), toque {x, y, activo} (dedo o mouse).
- Funciones: cadaCuadro(dt => {...}) (bucle del juego; dt en segundos; llámala UNA sola vez), alTocar((x, y) => {...}) (toque o barra espaciadora/flecha arriba),
  direccion() (-1, 0 o 1 con flechas o tocando a cada lado), limpiar(color), emoji(e, x, y, tamaño), texto(t, x, y, tamaño, color), rect(x, y, w, h, color), circulo(x, y, r, color),
  choca(a, b) (círculos {x, y, r}), azar(min, max), sonar('punto'|'salto'|'golpe'|'fin'), record(puntos) (devuelve el récord), finJuego(mensaje) (muestra el final con botón «jugar otra vez»).
- Objeto A con ajustes (puede venir vacío: usa valores por defecto con A.x ?? valor).
Reglas: los gráficos son emojis y figuras; controles que sirvan con el dedo y con el teclado; muestra puntaje; termina con finJuego; dificultad que sube poco a poco;
nombres de variables y comentarios en español sencillo; máximo 140 líneas. Responde con el código dentro de un bloque \`\`\`js.`;

function progExtraerCodigo(t) {
  const m = String(t).match(/```(?:js|javascript)?\s*([\s\S]*?)```/i);
  const c = (m ? m[1] : t).trim();
  if (!/cadaCuadro\s*\(/.test(c)) throw new Error('Aura no entregó un juego completo. Intenta describirlo de otra forma.');
  if (/<\s*script|fetch\s*\(|XMLHttpRequest|import\s|eval\s*\(|document\.cookie|localStorage/i.test(c)) throw new Error('Aura entregó un código que no se puede usar aquí. Intenta otra vez.');
  return c;
}
async function progIACodigo(pedido, codigoActual) {
  const ninos = progNinos();
  const seguridad = ninos ? ' Es para un niño de ' + PERFIL.edad() + ' años: tema amable, sin violencia ni miedo (en vez de disparar, por ejemplo lanza burbujas o atrapa estrellas).' : '';
  const prompt = codigoActual
    ? `Eres un experto en programación de videojuegos. Modifica este juego según el pedido: «${pedido}».${seguridad}\n${PROG_API}\n\nCódigo actual:\n\`\`\`js\n${codigoActual}\n\`\`\`\nDevuelve el juego COMPLETO ya modificado.`
    : `Eres un experto en programación de videojuegos. Crea un juego divertido y que funcione a la primera según esta idea: «${pedido}».${seguridad}\n${PROG_API}`;
  const r = await CEREBRO.texto(prompt, {max: 6000, crudo: true, ms: 120000});
  return progExtraerCodigo(r);
}
function progCrear() {
  progLimpiar();
  const ideas = progNinos()
    ? ['Un gato que atrapa peces que caen del cielo', 'Una abeja que esquiva nubes y recoge flores', 'Un carro que va por una carretera y esquiva conos', 'Un dinosaurio que salta piedras y junta huevos']
    : ['Snake clásico con frutas y velocidad creciente', 'Breakout con ladrillos de colores y 3 vidas', 'Flappy con un búho que pasa entre árboles', 'Juego de memoria con 12 cartas de emojis'];
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">✨ Aura crea tu juego</h2>${progVolver("go('codigo')")}</div>
      <p class="muted">Cuéntale a Aura cómo quieres tu juego: el personaje, qué hace, qué debe evitar y cómo se gana. Aura lo programa y luego puedes ver y cambiar el código.</p>
      <textarea id="ideaJ" rows="4" placeholder="Ej.: un pingüino que se desliza por el hielo y recoge pescados sin chocar con los osos"></textarea>
      <div class="row" style="margin-top:8px">${ideas.map(x => `<button class="sec sm" data-idea="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <button style="width:100%;margin-top:10px" id="crearJ">✨ Crear mi juego</button>
      ${CEREBRO.hay() ? `<p class="muted" style="margin-top:8px">🧠 Aura programa con ${CEREBRO.nombre()}.</p>` : '<p class="muted" style="margin-top:8px">🔑 Necesita internet y un cerebro (Gemini, Groq o 🔷 Azure en ⚙️ Ajustes de papá). Sin internet puedes usar el Taller de juegos.</p>'}</div>`;
  view.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { $('#ideaJ').value = b.dataset.idea; });
  $('#crearJ').onclick = e => {
    const idea = $('#ideaJ').value.trim(); if (!idea) { $('#ideaJ').focus(); return; }
    conIA(() => pensando(e.currentTarget, async () => {
      const codigo = await progIACodigo(idea);
      progJuego = {id: 'owl' + Date.now(), base: 'owl', t: idea.slice(0, 36), e: '✨', perillas: [], codigo, A: {}};
      stars(1);
      progEditor(null, null);
    }));
  };
}

// ---------- Aura responde preguntas de programación (sin internet) ----------
const PROG_RE = /(program|codig|bucle|ciclo|variable|funcion|condicional|algoritm|depur|\bbug|scratch|python|javascript|\bhtml\b|\bcss\b|godot|unity|unreal|roblox|\blua\b|luau|gdevelop|makecode|pygame|sprite|colision|videojuego|\bjuegos?\b|motor de juego|personaje|salt[ae]|saltar|brinc|puntaje|puntos|vidas|enemig|nivel|record|temporizador|cronometro|dispar|rebot|lanzar|gravedad|canvas|lienzo|coordenad|arreglo|\barray\b|evento|aleatori|desarrollador|game ?jam|pixel)/;
const PROG_NO = /(como se dice|en ingles|que significa|traduc|significado|pasado de)/;
const PROG_VACIAS = new Set(['que', 'de', 'del', 'el', 'la', 'los', 'las', 'un', 'una', 'mi', 'mis', 'como', 'hago', 'hacer', 'se', 'es', 'en', 'y', 'o', 'a', 'al', 'con', 'para', 'por', 'lo', 'le', 'me', 'cuando']);
// Raíz sencilla para comparar palabras: «salte» y «saltar» → «salt»; «personajes» y «personaje» → «pers…»
const progRaiz = w => w.length >= 5 ? w.slice(0, Math.max(4, w.length - 2)) : w;
function progBuscar(q) {
  const t = ' ' + progNorm(q) + ' ';
  const palabras = progNorm(q).split(' ').filter(w => w && !PROG_VACIAS.has(w));
  const tiene = w => palabras.some(x => x === w || (w.length >= 4 && x.length >= 4 && (progRaiz(x).startsWith(progRaiz(w)) || progRaiz(w).startsWith(progRaiz(x)))));
  // Puntos de una clave: todas sus palabras importantes deben estar en la pregunta (en cualquier orden)
  const puntaje = clave => {
    const k = progNorm(clave), ws = k.split(' ').filter(w => w && !PROG_VACIAS.has(w));
    if (!ws.length) return 0;
    if (t.includes(' ' + k + ' ')) return 3 + ws.length * 3;
    return ws.every(tiene) ? 2 + ws.length * 2 : 0;
  };
  let mejor = null, puntos = 0;
  const probar = (item, claves, extra) => {
    let p = 0;
    for (const c of claves) p = Math.max(p, puntaje(c)) + (puntaje(c) ? 0.5 : 0);   // la mejor clave cuenta, las demás suman poquito
    if (p) p += extra || 0;
    if (p > puntos) { puntos = p; mejor = item; }
  };
  for (const r of PROG_RECETAS) probar({tipo: 'receta', r}, r.claves, 1.5);
  for (const l of PROG_LECCIONES) probar({tipo: 'leccion', l}, l.claves);
  for (const g of PROG_GLOSARIO) { const k = g[0].split(' / ')[0].replace(/\(.*?\)/g, '').trim(); probar({tipo: 'glosario', g}, [k], /^(que es|que son|que significa|define)/.test(progNorm(q)) ? 3 : 0); }
  for (const h of PROG_HERRAMIENTAS) probar({tipo: 'herramienta', h}, [h.n.split(' (')[0]], 2);
  return puntos >= 4 ? mejor : null;
}
function progRespuesta(q) {
  const m = progBuscar(q);
  if (!m) return null;
  const nino = progNinos();
  if (m.tipo === 'leccion') { const l = m.l; return {html: `<b>${l.e} ${esc(l.t)}</b><br>${nino ? l.nino : l.adulto}${l.ejemplo && !nino ? progCodigoHtml(l.ejemplo) : ''}<br><button class="sm" onclick="go('codigo');setTimeout(()=>progLeccion('${l.id}'),50)">📘 Ver la lección</button>`, voz: (nino ? l.nino : l.adulto).replace(/<[^>]+>/g, '')}; }
  if (m.tipo === 'receta') {
    const r = m.r;
    if (r.ver) { const l = PROG_LECCIONES.find(x => x.id === r.ver); return {html: `<b>${esc(r.t)}</b><br>${nino ? l.nino : l.adulto}${l.ejemplo ? progCodigoHtml(l.ejemplo) : ''}<button class="sm" onclick="go('codigo');setTimeout(()=>progLeccion('${l.id}'),50)">📘 Ver la lección</button>`, voz: (nino ? l.nino : l.adulto).replace(/<[^>]+>/g, '')}; }
    return {html: `<b>${esc(r.t)}</b><br>Así se hace en el Taller de juegos:${progCodigoHtml(r.codigo)}<button class="sm" onclick="go('codigo');setTimeout(progTaller,50)">🕹️ Ir al Taller</button>`, voz: r.t};
  }
  if (m.tipo === 'glosario') return {html: `<b>${esc(m.g[0])}</b>: ${esc(m.g[1])}`, voz: m.g[0] + ': ' + m.g[1]};
  if (m.tipo === 'herramienta') { const h = m.h; return {html: `<b>${esc(h.n)}</b> (${esc(h.edad)} · ${esc(h.costo)}): ${esc(h.que)}${h.url ? '<br><small>' + esc(h.url) + '</small>' : ''}`, voz: h.n + '. ' + h.que}; }
  return null;
}
// Aura sin internet («💬 Pregúntale») ahora también sabe de programación
if (typeof OWL_CHAT === 'function') {
  const OWL_CHAT_ANTES_PROG = OWL_CHAT;
  OWL_CHAT = function (q) {
    const t = progNorm(q);
    if (PROG_RE.test(t) && !PROG_NO.test(t)) { const r = progRespuesta(q); if (r) return r; }
    return OWL_CHAT_ANTES_PROG(q);
  };
}
// Aura con internet: también es experto en programación y videojuegos
if (typeof IA !== 'undefined' && IA.reglas) {
  const reglasAntes = IA.reglas.bind(IA);
  IA.reglas = function () {
    return reglasAntes() + (progNinos()
      ? ' También eres un profe experto en programación y creación de videojuegos para niños (Scratch, ScratchJr, MakeCode Arcade, JavaScript sencillo): explicas con ejemplos de juegos, pasos cortos y retos pequeños; propones juegos amables, sin violencia.'
      : ' También eres experto en programación y desarrollo de videojuegos: lógica, JavaScript y canvas, Python y Pygame, Scratch y MakeCode Arcade, Godot (GDScript), Roblox Studio (Luau), Unity (C#), GDevelop, diseño de juegos, física 2D, colisiones, game loop, arte y publicación. Das ejemplos de código cortos y correctos, explicas el porqué y propones el siguiente paso.');
  };
}

// ---------- Chat de programación (sin internet primero; con Gemini si hace falta) ----------
function progChat() {
  progLimpiar();
  const hist = progGet('prog_chat', []).slice(-20);
  const ideas = progNinos() ? ['¿Qué es un bucle?', '¿Cómo hago que mi personaje salte?', '¿Qué es Scratch?', '¿Cómo pongo vidas?'] : ['¿Qué lenguaje aprendo para hacer juegos?', '¿Cómo detecto colisiones?', '¿Godot o Unity?', '¿Qué es el game loop?'];
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">💬 Aura programador</h2>${progVolver("go('codigo')")}</div>
    <div id="pchat" class="chatbox" style="height:380px;margin-top:10px"></div>
    <div class="row" style="margin-top:8px">${ideas.map(x => `<button class="sec sm" data-idea="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input id="ppreg" placeholder="Pregunta de programación o de juegos…" style="flex:1;min-width:0"><button id="penv">Enviar</button></div>
    <div class="row" style="margin-top:6px"><button class="sec sm" id="pborrar">🧹 Empezar de nuevo</button></div></div>`;
  const caja = $('#pchat');
  const pintar = () => {
    caja.innerHTML = (hist.length ? '' : '<div class="msg owl">🔮 Pregúntame de programación: bucles, variables, cómo hacer que algo salte, qué lenguaje aprender, Scratch, Roblox, Godot… ¡Lo que quieras!</div>')
      + hist.map(m => m.yo ? `<div class="msg yo">${esc(m.t)}</div>` : `<div class="msg owl">🔮 ${m.html}</div>`).join('');
    caja.scrollTop = caja.scrollHeight;
  };
  pintar();
  const enviar = async q => {
    q = (q || $('#ppreg').value).trim(); if (!q) return;
    $('#ppreg').value = '';
    hist.push({yo: true, t: q}); pintar();
    const r = progRespuesta(q);
    if (r) { hist.push({html: r.html}); progSet('prog_chat', hist.slice(-30)); pintar(); if (r.voz) speak(r.voz.slice(0, 400)); return; }
    if (!CEREBRO.hay()) {
      hist.push({html: 'Esa pregunta no está en mi biblioteca sin internet. Prueba con palabras como <b>bucle</b>, <b>variable</b>, <b>saltar</b>, <b>colisión</b>, <b>Scratch</b> o <b>Godot</b>' + '. Con internet y un cerebro (Gemini, Groq o 🔷 Azure en ⚙️ Ajustes) te respondo cualquier pregunta.'});
      pintar(); return;
    }
    caja.insertAdjacentHTML('beforeend', '<div class="msg owl" id="ppens">🔮 Pensando…</div>'); caja.scrollTop = caja.scrollHeight;
    try {
      const html = await CEREBRO.texto(q + '\n\nResponde como experto en programación y creación de videojuegos. Paso a paso, con un ejemplo corto' + (progNinos() ? ' y palabras sencillas para un niño.' : ' de código si sirve.') + ' Máximo 200 palabras.', {max: 1600, onText:
        t => { const el = $('#ppens'); if (el) { el.innerHTML = '🔮 ' + limpiarHtml(t); caja.scrollTop = caja.scrollHeight; } }});
      hist.push({html}); progSet('prog_chat', hist.slice(-30)); pintar();
    } catch (e) { hist.push({html: '😕 ' + esc(e.message)}); pintar(); }
  };
  $('#penv').onclick = () => enviar();
  $('#ppreg').onkeydown = e => { if (e.key === 'Enter') enviar(); };
  view.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => enviar(b.dataset.idea));
  $('#pborrar').onclick = () => { hist.length = 0; progSet('prog_chat', []); pintar(); };
}

// ---------- Diccionario y herramientas ----------
function progGlosario() {
  progLimpiar();
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">📖 Diccionario del programador</h2>${progVolver("go('codigo')")}</div>
    <input id="gbus" placeholder="Busca una palabra: bucle, sprite, bug…" style="margin-top:10px"><div id="glista" style="margin-top:10px"></div></div>`;
  const pintar = () => {
    const f = progNorm($('#gbus').value);
    $('#glista').innerHTML = PROG_GLOSARIO.filter(g => !f || progNorm(g[0] + ' ' + g[1]).includes(f)).map(g => `<div class="owlm" style="margin:6px 0"><b>${esc(g[0])}</b>: ${esc(g[1])}</div>`).join('') || '<p class="muted">No la encontré. Pregúntale a Aura en «💬 Pregúntale a Aura».</p>';
  };
  $('#gbus').oninput = pintar; pintar();
}
function progHerramientas() {
  progLimpiar();
  view.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">🚀 Sigue aprendiendo</h2>${progVolver("go('codigo')")}</div>
    <p class="muted">Herramientas para crear juegos fuera de la app.${progNinos() ? ' Pídele a papá o mamá que te acompañe a entrar.' : ' Revisa la licencia y la edad mínima de cada una.'}</p>
    ${PROG_HERRAMIENTAS.map(h => `<div class="owlm" style="margin:8px 0"><b>${esc(h.n)}</b> · <small>${esc(h.edad)} · ${esc(h.costo)}</small><br>${esc(h.que)}${h.url ? `<br><small class="muted">${esc(h.url)}</small>` : ''}</div>`).join('')}</div>`;
}
