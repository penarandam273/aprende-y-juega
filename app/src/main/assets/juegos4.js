// Aprende y Juega · Juegos nuevos (2.8): quiz de todas las materias, gramática en inglés, verbos irregulares y
// verdadero o falso de ciencias. Usan la ronda de preguntas de juegos3.js y la biblioteca de conocimiento.
'use strict';

// --- 📚 Quiz de materias: lee la explicación y adivina de qué tema es (usa las 400+ fichas de Aura) ---
function quizMaterias(materia) {
  const ms = (typeof TAR_MATERIAS !== 'undefined' ? TAR_MATERIAS : []).filter(m => m.fichas && m.fichas.length >= 4);
  if (!materia) {
    view.innerHTML = `<div class="card"><h2>📚 Quiz de materias</h2><p class="muted">Lee la explicación y elige el tema. Escoge una materia o juega con todas.</p>
      <div class="grid"><button class="tile" data-m=""><span class="em" style="background:#EEE9FF">🌈</span>Todas</button>${ms.map(m => `<button class="tile" data-m="${esc(m.id)}"><span class="em" style="background:${m.c || '#EEE9FF'}">${m.e || '📚'}</span>${esc(m.n)}</button>`).join('')}</div><p>${backJuegos}</p></div>`;
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => quizMaterias(b.dataset.m || '*'));
    return;
  }
  const pool = ms.filter(m => materia === '*' || m.id === materia).flatMap(m => m.fichas.map(f => ({m, f})));
  const usadas = new Set();
  rondaOpciones({titulo: '📚 Quiz de materias', record: 'rec_quiz_' + materia, alFinal: `quizMaterias('${materia}')`, gen: () => {
    let x; do { x = pool[Math.floor(Math.random() * pool.length)]; } while (usadas.has(x.f[0]) && usadas.size < pool.length - 1);
    usadas.add(x.f[0]);
    // se tapan las palabras del título para que no sea obvio
    const tapar = String(x.f[1]).split(/(\s+)/).map(w => { const n = norm(w).replace(/[^a-z0-9ñ]/g, ''); return n.length > 3 && norm(x.f[0]).includes(n.slice(0, 5)) ? '▁▁▁' : w; }).join('');
    const falsas = shuffle(pool.filter(y => y.f[0] !== x.f[0] && (y.m === x.m || Math.random() < .3)).map(y => y.f[0])).slice(0, 6);
    const o = mezclarOpciones(x.f[0], falsas);
    return {html: `<p class="muted">${x.m.e || ''} ${esc(x.m.n)}</p><p style="text-align:left;font-size:17px">${esc(tapar.slice(0, 260))}${tapar.length > 260 ? '…' : ''}</p>`, ops: o.ops.map(esc), ok: o.ok, explica: `Era <b>${esc(x.f[0])}</b>: ${esc(x.f[1].slice(0, 200))}`};
  }});
}

// --- 🇬🇧 Gramática en inglés: completa la frase ---
const GRAM_EN = [
  ['She ___ to school every day.', 'goes', ['go', 'going', 'gone'], 'Presente simple con she: verbo + s/es.'],
  ['They ___ playing soccer now.', 'are', ['is', 'am', 'be'], 'Presente continuo: they + are + -ing.'],
  ['I ___ a movie yesterday.', 'watched', ['watch', 'watching', 'watches'], 'Pasado simple: yesterday → -ed.'],
  ['We ___ to the beach last summer.', 'went', ['go', 'goed', 'gone'], 'go es irregular: go → went.'],
  ['___ you like pizza?', 'Do', ['Does', 'Are', 'Is'], 'Preguntas en presente con you: Do.'],
  ['He ___ like vegetables.', "doesn't", ["don't", "isn't", "aren't"], 'Negativo con he/she/it: does not.'],
  ['There ___ three cats in the garden.', 'are', ['is', 'be', 'am'], 'There are con plural.'],
  ['The book is ___ the table.', 'on', ['in', 'at', 'under the'], 'on = encima de una superficie.'],
  ['My birthday is ___ May.', 'in', ['on', 'at', 'to'], 'in con meses.'],
  ['The class starts ___ 7 o’clock.', 'at', ['in', 'on', 'by'], 'at con horas.'],
  ['An elephant is ___ than a dog.', 'bigger', ['big', 'biggest', 'more big'], 'Comparativo corto: big → bigger.'],
  ['This is the ___ day of my life!', 'best', ['good', 'better', 'goodest'], 'good → better → the best.'],
  ['I have ___ apple.', 'an', ['a', 'the a', 'some a'], 'an antes de sonido de vocal.'],
  ['You ___ wear a helmet on a bike.', 'should', ['shoulds', 'to should', 'shouldn'], 'should + verbo: consejo.'],
  ['I ___ swim very well.', 'can', ['cans', 'can to', 'am can'], 'can + verbo sin to.'],
  ['I’m ___ to visit my grandma tomorrow.', 'going', ['go', 'gone', 'will'], 'be going to + verbo: plan.'],
  ['If it rains, I ___ stay home.', 'will', ['would', 'am', 'did'], 'Primer condicional: if + presente, will.'],
  ['If I ___ a bird, I would fly.', 'were', ['am', 'is', 'be'], 'Segundo condicional: if + were.'],
  ['I have ___ finished my homework.', 'already', ['yet', 'ago', 'since'], 'Presente perfecto: already en afirmativas.'],
  ['She has lived here ___ 2020.', 'since', ['for', 'ago', 'from'], 'since + punto de inicio; for + duración.'],
  ['How ___ water do you drink?', 'much', ['many', 'often', 'long'], 'much con incontables (water).'],
  ['How ___ brothers do you have?', 'many', ['much', 'old', 'long'], 'many con contables.'],
  ['I enjoy ___ books.', 'reading', ['read', 'to read', 'reads'], 'enjoy + -ing.'],
  ['I want ___ a doctor.', 'to be', ['be', 'being', 'been'], 'want + to + verbo.'],
  ['This bag is ___ (de ella).', 'hers', ['her', 'she', 'his'], 'Posesivo solo: hers.'],
  ['The cake was ___ by my mom.', 'made', ['make', 'making', 'maked'], 'Voz pasiva: was + participio.'],
  ['I was sleeping ___ you called.', 'when', ['while', 'during', 'because'], 'Pasado continuo + when + pasado simple.'],
  ['Children ___ playing in the park.', 'are', ['is', 'was', 'am'], 'children es plural.'],
  ['___ is your favorite color?', 'What', ['Who', 'Where', 'When'], 'What = qué.'],
  ['___ do you live? — In Valledupar.', 'Where', ['When', 'Who', 'Why'], 'Where = dónde.']
];
function gramaticaIngles() {
  const l = shuffle(GRAM_EN.slice());
  rondaOpciones({titulo: '🇬🇧 Completa la frase', record: 'rec_gram_en', alFinal: 'gramaticaIngles()', gen: n => {
    const [f, bien, mal, porque] = l[n % l.length], o = mezclarOpciones(bien, mal);
    setTimeout(() => { try { if (typeof speakEn === 'function') speakEn(f.replace('___', '...')); } catch (e) { } }, 50);
    return {html: `<p style="font-size:22px"><b>${esc(f)}</b></p>`, ops: o.ops.map(esc), ok: o.ok, explica: `✔ <b>${esc(f.replace('___', bien))}</b><br><small>${esc(porque)}</small>`};
  }});
}

// --- ⏪ Verbos irregulares: ¿cuál es el pasado? ---
const IRREG = [['go', 'went'], ['have', 'had'], ['do', 'did'], ['see', 'saw'], ['eat', 'ate'], ['come', 'came'], ['make', 'made'], ['take', 'took'], ['get', 'got'], ['give', 'gave'],
  ['write', 'wrote'], ['buy', 'bought'], ['think', 'thought'], ['run', 'ran'], ['swim', 'swam'], ['drink', 'drank'], ['sing', 'sang'], ['speak', 'spoke'], ['break', 'broke'], ['choose', 'chose'],
  ['drive', 'drove'], ['fly', 'flew'], ['know', 'knew'], ['grow', 'grew'], ['draw', 'drew'], ['sleep', 'slept'], ['feel', 'felt'], ['leave', 'left'], ['meet', 'met'], ['teach', 'taught'],
  ['catch', 'caught'], ['bring', 'brought'], ['find', 'found'], ['say', 'said'], ['tell', 'told'], ['sell', 'sold'], ['stand', 'stood'], ['understand', 'understood'], ['wear', 'wore'], ['begin', 'began']];
function verbosIrregulares() {
  const l = shuffle(IRREG.slice());
  rondaOpciones({titulo: '⏪ Pasado de verbos irregulares', record: 'rec_irreg', alFinal: 'verbosIrregulares()', gen: n => {
    const [b, p] = l[n % l.length];
    const falsas = [b + 'ed', b + 'd', ...shuffle(IRREG.filter(x => x[1] !== p).map(x => x[1])).slice(0, 2)];
    const o = mezclarOpciones(p, falsas);
    return {html: `<p class="muted">¿Cuál es el pasado de…?</p><p style="font-size:30px"><b>to ${esc(b)}</b></p>`, ops: o.ops.map(esc), ok: o.ok, explica: `${esc(b)} → <b>${esc(p)}</b>`};
  }});
}

// --- ✅ ¿Verdadero o falso? (ciencias y cultura general) ---
const VF = [
  ['El Sol es una estrella.', true, 'Es la estrella más cercana a la Tierra.'], ['Las arañas son insectos.', false, 'Son arácnidos: tienen 8 patas; los insectos, 6.'],
  ['El agua hierve a 100 °C al nivel del mar.', true, 'A más altura hierve a menos temperatura.'], ['Los murciélagos son aves.', false, 'Son mamíferos que vuelan.'],
  ['La Luna tiene luz propia.', false, 'Refleja la luz del Sol.'], ['El corazón humano tiene 4 cavidades.', true, '2 aurículas y 2 ventrículos.'],
  ['Los antibióticos sirven contra los virus.', false, 'Sirven contra bacterias.'], ['La fotosíntesis produce oxígeno.', true, 'Las plantas liberan O₂.'],
  ['El símbolo químico del oro es Go.', false, 'Es Au (del latín aurum).'], ['Un triángulo tiene ángulos que suman 180°.', true, 'Siempre, en un plano.'],
  ['El río Amazonas pasa por Colombia.', true, 'Leticia queda a orillas del Amazonas.'], ['Bogotá es la capital del Cesar.', false, 'La capital del Cesar es Valledupar.'],
  ['La ballena es un pez.', false, 'Es un mamífero: respira aire y amamanta.'], ['El sonido viaja más rápido que la luz.', false, 'La luz es muchísimo más rápida.'],
  ['El ADN guarda la información genética.', true, 'Está en el núcleo de las células.'], ['Júpiter es el planeta más grande del sistema solar.', true, 'Es un gigante gaseoso.'],
  ['El 0 es un número primo.', false, 'Los primos empiezan en 2.'], ['Simón Bolívar ganó la Batalla de Boyacá.', true, 'El 7 de agosto de 1819.'],
  ['Los páramos ayudan a producir agua.', true, 'Guardan agua como una esponja.'], ['El plástico se descompone en pocos días.', false, 'Puede tardar cientos de años.'],
  ['La Constitución de Colombia es de 1991.', true, 'Reemplazó a la de 1886.'], ['El hielo es agua en estado sólido.', true, 'Se funde a 0 °C.'],
  ['Los peces respiran con pulmones.', false, 'Respiran con branquias.'], ['Gabriel García Márquez ganó el Premio Nobel.', true, 'De Literatura, en 1982.'],
  ['La Tierra gira alrededor del Sol en un día.', false, 'Tarda un año; en un día gira sobre sí misma.'], ['El vallenato nació en la región Caribe.', true, 'Con acordeón, caja y guacharaca.'],
  ['Los imanes atraen la madera.', false, 'Atraen metales como el hierro.'], ['El cerebro es parte del sistema nervioso.', true, 'Es parte del sistema nervioso central.'],
  ['1 kilómetro tiene 100 metros.', false, 'Tiene 1000 metros.'], ['La sangre lleva oxígeno a todo el cuerpo.', true, 'Gracias a los glóbulos rojos.']
];
function verdaderoFalso() {
  const l = shuffle(VF.slice());
  rondaOpciones({titulo: '✅ ¿Verdadero o falso?', record: 'rec_vf', alFinal: 'verdaderoFalso()', gen: n => {
    const [f, v, porque] = l[n % l.length];
    return {html: `<p style="font-size:22px"><b>${esc(f)}</b></p>`, ops: ['✅ Verdadero', '❌ Falso'], ok: v ? 0 : 1, explica: `${v ? 'Verdadero' : 'Falso'}: ${esc(porque)}`};
  }});
}

// se agregan al menú de juegos (los nuevos salen primero)
if (typeof nuevosJuegos !== 'undefined') {
  nuevosJuegos.unshift(
    ['quizMaterias()', '📚', '#E9E1FF', 'Quiz de materias', 'Todas las materias del colegio'],
    ['gramaticaIngles()', '🇬🇧', '#DCEFFF', 'Completa la frase', 'Gramática en inglés'],
    ['verbosIrregulares()', '⏪', '#FFF1CC', 'Verbos irregulares', 'El pasado en inglés'],
    ['verdaderoFalso()', '✅', '#DDF5E8', '¿Verdadero o falso?', 'Ciencias y cultura']);
  const sj = SECCIONES.find(s => s.id === 'juegos'); if (sj) sj.d = `${nuevosJuegos.length + 8} juegos para aprender`;
}
