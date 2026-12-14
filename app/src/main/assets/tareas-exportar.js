// Aprende y Juega · Exportar documentos de «Tareas con Aura» y conexión con Google (Apps Script).
// Un documento es: {titulo, materia, bloques:[{t:'h',n:1|2,r}, {t:'p',r}, {t:'ul'|'ol',items:[r]}, {t:'tabla',enc,filas}, {t:'cita',r}], diapos?:[{titulo,puntos,notas}]}
// r = lista de trozos de texto {t, b (negrita), i (cursiva)}.
// Formatos: Word (.docx), PDF (imprimir → Guardar como PDF), PowerPoint (.pptx), Texto (.txt), Página web (.html), Markdown (.md), RTF (.rtf).
'use strict';

const TEXP = (() => {
  // ---------- librerías (se cargan solo cuando se necesitan) ----------
  const cargando = {};
  function cargar(src, global) {
    if (window[global]) return Promise.resolve(window[global]);
    if (cargando[src]) return cargando[src];
    return (cargando[src] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src;
      s.onload = () => window[global] ? ok(window[global]) : no(new Error('No se pudo preparar ' + global));
      s.onerror = () => { delete cargando[src]; no(new Error('No se pudo cargar ' + src)); };
      document.head.appendChild(s);
    }));
  }

  // ---------- utilidades ----------
  const R = t => [{t: String(t == null ? '' : t), b: false, i: false}];
  const texto = r => (r || []).map(x => x.t).join('');
  const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fecha = () => new Date().toLocaleDateString('es-CO', {day: 'numeric', month: 'long', year: 'numeric'});
  const archivo = (doc, ext) => (String(doc.titulo || 'Documento').replace(/[\\/:*?"<>|\n\r]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Documento') + '.' + ext;
  function unirTrozos(lista) {
    const out = [];
    for (const x of lista) {
      const u = out[out.length - 1];
      if (u && u.b === x.b && u.i === x.i && x.t !== '\n' && u.t !== '\n') u.t += x.t; else out.push({...x});
    }
    while (out.length && /^\s*$/.test(out[0].t) && out[0].t !== '\n') out.shift();
    while (out.length && (out[out.length - 1].t === '\n' || /^\s*$/.test(out[out.length - 1].t))) out.pop();
    if (out.length) { out[0].t = out[0].t.replace(/^\s+/, ''); out[out.length - 1].t = out[out.length - 1].t.replace(/\s+$/, ''); }
    return out;
  }

  // ---------- HTML de Aura (b, i, br, p, ul, ol, li, h1-h4, table) → documento ----------
  function desdeHtml(html, titulo, materia) {
    const raiz = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html').body.firstChild;
    const bloques = [];
    const trozos = nodo => {
      const out = [];
      const andar = (n, b, i) => {
        if (n.nodeType === 3) { if (n.textContent) out.push({t: n.textContent.replace(/\s+/g, ' '), b, i}); return; }
        if (n.nodeType !== 1) return;
        const tg = n.nodeName;
        if (tg === 'BR') { out.push({t: '\n', b, i}); return; }
        n.childNodes.forEach(c => andar(c, b || tg === 'B' || tg === 'STRONG', i || tg === 'I' || tg === 'EM'));
      };
      andar(nodo, false, false);
      return unirTrozos(out);
    };
    let suelto = [];
    const soltar = () => {
      if (!suelto.length) return;
      const caja = document.createElement('p'); suelto.forEach(n => caja.appendChild(n.cloneNode(true))); suelto = [];
      parrafo(trozos(caja));
    };
    function parrafo(r) {
      if (!r.length) return;
      // Un párrafo corto todo en negrita es un subtítulo
      const t = texto(r).trim();
      if (r.every(x => x.b || !x.t.trim()) && t.length <= 90 && !/\n/.test(t)) bloques.push({t: 'h', n: 2, r: [{t: t.replace(/:$/, ''), b: false, i: false}]});
      else {
        // Varias líneas con viñetas escritas a mano → lista
        const lineas = t.split('\n').map(s => s.trim()).filter(Boolean);
        if (lineas.length > 1 && lineas.every(l => /^([-•*]|\d+[.)])\s+/.test(l))) {
          bloques.push({t: /^\d/.test(lineas[0]) ? 'ol' : 'ul', items: lineas.map(l => R(l.replace(/^([-•*]|\d+[.)])\s+/, '')))});
        } else bloques.push({t: 'p', r});
      }
    }
    raiz.childNodes.forEach(n => {
      if (n.nodeType === 3) { if (n.textContent.trim()) suelto.push(n); return; }
      if (n.nodeType !== 1) return;
      const tg = n.nodeName;
      if (['B', 'STRONG', 'I', 'EM', 'SPAN', 'A', 'BR', 'SMALL', 'U'].includes(tg)) { if (tg === 'BR' && suelto.length && suelto[suelto.length - 1].nodeName === 'BR') soltar(); else suelto.push(n); return; }
      soltar();
      if (/^H[1-6]$/.test(tg)) bloques.push({t: 'h', n: tg === 'H1' || tg === 'H2' ? 1 : 2, r: R(n.textContent.trim())});
      else if (tg === 'UL' || tg === 'OL') bloques.push({t: tg === 'UL' ? 'ul' : 'ol', items: [...n.children].filter(li => li.nodeName === 'LI').map(trozos).filter(r => r.length)});
      else if (tg === 'TABLE') {
        const filas = [...n.querySelectorAll('tr')].map(tr => [...tr.children].map(td => td.textContent.trim()));
        if (filas.length) bloques.push({t: 'tabla', enc: filas[0], filas: filas.slice(1)});
      } else if (tg === 'BLOCKQUOTE') bloques.push({t: 'cita', r: trozos(n)});
      else if (tg === 'HR') { /* nada */ }
      else parrafo(trozos(n));
    });
    soltar();
    return {titulo: titulo || 'Documento', materia: materia || '', bloques};
  }

  // ---------- documento → HTML (vista, impresión, página web) ----------
  const ESTILOS = {
    normal: {n: 'Normal', fuente: 'Arial', pt: 12, linea: 1.15, sangria: 0, marg: [2.54, 2.54, 2.54, 2.54], just: false},
    apa: {n: 'Normas APA 7', fuente: 'Times New Roman', pt: 12, linea: 2, sangria: 1.27, marg: [2.54, 2.54, 2.54, 2.54], just: false},
    icontec: {n: 'Normas ICONTEC', fuente: 'Arial', pt: 12, linea: 1.5, sangria: 0, marg: [3, 2, 3, 3], just: true} // arriba, derecha, abajo, izquierda (cm)
  };
  const trozosHtml = r => (r || []).map(x => x.t === '\n' ? '<br>' : (x.b ? '<b>' : '') + (x.i ? '<i>' : '') + escH(x.t) + (x.i ? '</i>' : '') + (x.b ? '</b>' : '')).join('');
  function cuerpoHtml(doc) {
    return doc.bloques.map(b => {
      switch (b.t) {
        case 'h': return b.n === 1 ? '<h2>' + trozosHtml(b.r) + '</h2>' : '<h3>' + trozosHtml(b.r) + '</h3>';
        case 'p': return '<p>' + trozosHtml(b.r) + '</p>';
        case 'ul': return '<ul>' + b.items.map(r => '<li>' + trozosHtml(r) + '</li>').join('') + '</ul>';
        case 'ol': return '<ol>' + b.items.map(r => '<li>' + trozosHtml(r) + '</li>').join('') + '</ol>';
        case 'cita': return '<blockquote>' + trozosHtml(b.r) + '</blockquote>';
        case 'tabla': return '<table><thead><tr>' + b.enc.map(h => '<th>' + escH(h) + '</th>').join('') + '</tr></thead><tbody>' +
          b.filas.map(f => '<tr>' + f.map(c => '<td>' + escH(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
      }
      return '';
    }).join('\n');
  }
  function portadaHtml(doc, port) {
    if (!port) return '';
    const lineas = [port.autor, port.curso, port.docente ? 'Docente: ' + port.docente : '', port.institucion, [port.ciudad, port.anio].filter(Boolean).join(', ')].filter(Boolean);
    return '<section class="portada"><h1>' + escH(doc.titulo) + '</h1>' + (doc.materia ? '<p>' + escH(doc.materia) + '</p>' : '') + lineas.map(l => '<p>' + escH(l) + '</p>').join('') + '</section>';
  }
  function paginaHtml(doc, estilo, port) {
    const E = ESTILOS[estilo] || ESTILOS.normal;
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escH(doc.titulo) + '</title><style>' +
      '@page{size:letter;margin:' + E.marg[0] + 'cm ' + E.marg[1] + 'cm ' + E.marg[2] + 'cm ' + E.marg[3] + 'cm}' +
      'body{font-family:"' + E.fuente + '",Arial,sans-serif;font-size:' + E.pt + 'pt;line-height:' + E.linea + ';color:#111;max-width:780px;margin:0 auto;padding:16px}' +
      'p{margin:0 0 .6em;text-indent:' + E.sangria + 'cm;text-align:' + (E.just ? 'justify' : 'left') + '}h1{font-size:1.5em;text-align:center}h2{font-size:1.25em;margin:1em 0 .4em}h3{font-size:1.08em;margin:.9em 0 .3em}' +
      'table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:.92em;line-height:1.3}th,td{border:1px solid #999;padding:5px 7px;vertical-align:top;text-align:left}th{background:#eee}' +
      'blockquote{margin:.6em 2em;font-style:italic}.portada{text-align:center;min-height:85vh;display:flex;flex-direction:column;justify-content:center;page-break-after:always}.portada p{text-indent:0;text-align:center}' +
      '.pie{margin-top:2em;color:#777;font-size:.8em;text-align:center}</style></head><body>' +
      (port ? portadaHtml(doc, port) : '<h1>' + escH(doc.titulo) + '</h1>') + cuerpoHtml(doc) + '</body></html>';
  }

  // ---------- Word (.docx) ----------
  async function aDocx(doc, estilo, port) {
    const D = await cargar('lib/docx.iife.js', 'docx');
    const E = ESTILOS[estilo] || ESTILOS.normal;
    const cm = x => Math.round(x * 567); // 1 cm = 567 twips
    const tam = E.pt * 2, ancho = 12240 - cm(E.marg[1]) - cm(E.marg[3]);
    const corridas = (r, extra = {}) => (r || []).map(x => x.t === '\n' ? new D.TextRun({break: 1}) : new D.TextRun({text: x.t, bold: x.b || extra.bold, italics: x.i || extra.italics}));
    const linea = Math.round(240 * E.linea);
    const hijos = [];
    if (port) {
      hijos.push(new D.Paragraph({spacing: {before: 2400}, alignment: D.AlignmentType.CENTER, children: [new D.TextRun({text: doc.titulo, bold: true, size: tam + 4})]}));
      if (doc.materia) hijos.push(new D.Paragraph({alignment: D.AlignmentType.CENTER, children: [new D.TextRun(doc.materia)]}));
      [port.autor, port.curso, port.docente ? 'Docente: ' + port.docente : '', port.institucion, [port.ciudad, port.anio].filter(Boolean).join(', ')].filter(Boolean)
        .forEach((l, k) => hijos.push(new D.Paragraph({spacing: {before: k ? 0 : 1200}, alignment: D.AlignmentType.CENTER, children: [new D.TextRun(l)]})));
      hijos.push(new D.Paragraph({children: [new D.PageBreak()]}));
      if (estilo === 'apa') hijos.push(new D.Paragraph({alignment: D.AlignmentType.CENTER, children: [new D.TextRun({text: doc.titulo, bold: true})]}));
    } else {
      hijos.push(new D.Paragraph({heading: D.HeadingLevel.TITLE, alignment: D.AlignmentType.CENTER, children: [new D.TextRun(doc.titulo)]}));
      if (doc.materia) hijos.push(new D.Paragraph({alignment: D.AlignmentType.CENTER, children: [new D.TextRun({text: doc.materia + ' · ' + fecha(), italics: true, color: '555555'})]}));
    }
    let lista = 0;
    for (const b of doc.bloques) {
      if (b.t === 'h') hijos.push(new D.Paragraph({heading: b.n === 1 ? D.HeadingLevel.HEADING_1 : D.HeadingLevel.HEADING_2, children: corridas(b.r)}));
      else if (b.t === 'p') hijos.push(new D.Paragraph({children: corridas(b.r), alignment: E.just ? D.AlignmentType.JUSTIFIED : D.AlignmentType.LEFT, indent: E.sangria ? {firstLine: cm(E.sangria)} : undefined}));
      else if (b.t === 'cita') hijos.push(new D.Paragraph({children: corridas(b.r, {italics: true}), indent: {left: cm(1.27)}}));
      else if (b.t === 'ul') b.items.forEach(r => hijos.push(new D.Paragraph({children: corridas(r), numbering: {reference: 'vinetas', level: 0}})));
      else if (b.t === 'ol') { lista++; b.items.forEach(r => hijos.push(new D.Paragraph({children: corridas(r), numbering: {reference: 'numeros', level: 0, instance: lista}}))); }
      else if (b.t === 'tabla') {
        const n = Math.max(1, b.enc.length), col = Math.floor(ancho / n);
        const celda = (t, enc) => new D.TableCell({width: {size: col, type: D.WidthType.DXA}, margins: {top: 60, bottom: 60, left: 100, right: 100},
          shading: enc ? {fill: 'E8EEF7', type: D.ShadingType.CLEAR, color: 'auto'} : undefined,
          children: [new D.Paragraph({spacing: {line: 240}, children: [new D.TextRun({text: String(t == null ? '' : t), bold: enc, size: tam - 2})]})]});
        hijos.push(new D.Table({width: {size: col * n, type: D.WidthType.DXA}, columnWidths: Array(n).fill(col),
          rows: [new D.TableRow({tableHeader: true, children: b.enc.map(h => celda(h, true))}), ...b.filas.map(f => new D.TableRow({children: Array.from({length: n}, (_, k) => celda(f[k], false))}))]}));
        hijos.push(new D.Paragraph({children: []}));
      }
    }
    const numPag = new D.Paragraph({alignment: estilo === 'apa' ? D.AlignmentType.RIGHT : D.AlignmentType.CENTER, children: [new D.TextRun({children: [D.PageNumber.CURRENT]})]});
    const d = new D.Document({
      creator: 'Aprende y Juega', title: doc.titulo,
      styles: {
        default: {document: {run: {font: E.fuente, size: tam}, paragraph: {spacing: {line: linea, after: 120}}}},
        paragraphStyles: [
          {id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: {font: E.fuente, size: tam + 12, bold: true, color: '000000'}, paragraph: {spacing: {after: 120}}},
          {id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: {font: E.fuente, size: tam + 4, bold: true, color: '000000'}, paragraph: {spacing: {before: 240, after: 120}, outlineLevel: 0}},
          {id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: {font: E.fuente, size: tam + 2, bold: true, color: '000000'}, paragraph: {spacing: {before: 200, after: 100}, outlineLevel: 1}}
        ]
      },
      numbering: {config: [
        {reference: 'vinetas', levels: [{level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: {paragraph: {indent: {left: 720, hanging: 360}}}}]},
        {reference: 'numeros', levels: [{level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.LEFT, style: {paragraph: {indent: {left: 720, hanging: 360}}}}]}
      ]},
      sections: [{
        properties: {page: {size: {width: 12240, height: 15840}, margin: {top: cm(E.marg[0]), right: cm(E.marg[1]), bottom: cm(E.marg[2]), left: cm(E.marg[3])}}},
        headers: estilo === 'apa' ? {default: new D.Header({children: [numPag]})} : undefined,
        footers: estilo === 'apa' ? undefined : {default: new D.Footer({children: [numPag]})},
        children: hijos
      }]
    });
    return D.Packer.toBlob(d);
  }

  // ---------- PowerPoint (.pptx) ----------
  function diapositivas(doc) {
    if (doc.diapos && doc.diapos.length) return doc.diapos;
    const out = []; let actual = null;
    const nueva = t => { actual = {titulo: t, puntos: [], tabla: null}; out.push(actual); };
    for (const b of doc.bloques) {
      if (b.t === 'h') { nueva(texto(b.r)); continue; }
      if (!actual) nueva(doc.titulo);
      if (b.t === 'tabla') { if (actual.puntos.length || actual.tabla) nueva(actual.titulo + ' (cont.)'); actual.tabla = b; continue; }
      const items = b.t === 'ul' || b.t === 'ol' ? b.items.map(texto) : [texto(b.r)];
      items.forEach(t => {
        t = t.replace(/\s+/g, ' ').trim(); if (!t) return;
        if (t.length > 260) t = t.slice(0, 257).replace(/\s+\S*$/, '') + '…';
        if (actual.puntos.length >= 6 || actual.tabla) nueva(actual.titulo.replace(/ \(cont\.\)$/, '') + ' (cont.)');
        actual.puntos.push(t);
      });
    }
    return out.filter(d => d.puntos.length || d.tabla);
  }
  async function aPptx(doc, port) {
    const P = await cargar('lib/pptxgen.bundle.js', 'PptxGenJS');
    const p = new P(); p.layout = 'LAYOUT_WIDE'; p.title = doc.titulo;
    const COL = ['6C4BF4', '1E9BF0', '2BB673', 'FF7A59', 'EC4899', 'FFB020'];
    const t0 = p.addSlide(); t0.background = {color: '1F1B4D'};
    t0.addText(doc.titulo, {x: 0.7, y: 2.2, w: 11.9, h: 1.6, fontSize: 40, bold: true, color: 'FFFFFF', fontFace: 'Arial', fit: 'shrink'});
    const sub = [doc.materia, port && port.autor, port && port.curso, fecha()].filter(Boolean).join('  ·  ');
    t0.addText(sub, {x: 0.7, y: 3.9, w: 11.9, h: 0.7, fontSize: 18, color: 'DADAFF', fontFace: 'Arial'});
    diapositivas(doc).forEach((d, k) => {
      const s = p.addSlide(), c = COL[k % COL.length];
      s.addShape(p.ShapeType.rect, {x: 0, y: 0, w: 13.33, h: 0.18, fill: {color: c}, line: {color: c}});
      s.addText(d.titulo, {x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontSize: 30, bold: true, color: '1F1B4D', fontFace: 'Arial', fit: 'shrink'});
      if (d.tabla) {
        const filas = [d.tabla.enc, ...d.tabla.filas.slice(0, 9)].map((f, i) => f.map(x => ({text: String(x == null ? '' : x).slice(0, 160), options: {bold: i === 0, fill: {color: i === 0 ? 'E8EEF7' : 'FFFFFF'}}})));
        s.addTable(filas, {x: 0.6, y: 1.45, w: 12.1, fontSize: 13, fontFace: 'Arial', border: {type: 'solid', color: 'BBBBBB', pt: 0.75}, autoPage: false});
      }
      if (d.puntos && d.puntos.length) {
        const largo = d.puntos.join(' ').length;
        s.addText(d.puntos.map(t => ({text: t, options: {bullet: {code: '25CF'}, breakLine: true, paraSpaceAfter: 8}})),
          {x: 0.7, y: d.tabla ? 5.2 : 1.5, w: 11.9, h: d.tabla ? 1.9 : 5.5, fontSize: largo > 700 ? 16 : largo > 400 ? 19 : 22, color: '222222', fontFace: 'Arial', valign: 'top', fit: 'shrink'});
      }
      if (d.notas) s.addNotes(d.notas);
    });
    return p.write({outputType: 'blob'});
  }

  // ---------- texto, Markdown y RTF ----------
  function aTxt(doc) {
    const out = [doc.titulo.toUpperCase(), doc.materia ? doc.materia + ' · ' + fecha() : fecha(), ''];
    doc.bloques.forEach(b => {
      if (b.t === 'h') out.push('', texto(b.r).toUpperCase());
      else if (b.t === 'p' || b.t === 'cita') out.push(texto(b.r), '');
      else if (b.t === 'ul') { b.items.forEach(r => out.push('• ' + texto(r))); out.push(''); }
      else if (b.t === 'ol') { b.items.forEach((r, i) => out.push((i + 1) + '. ' + texto(r))); out.push(''); }
      else if (b.t === 'tabla') { [b.enc, ...b.filas].forEach(f => out.push(f.join(' | '))); out.push(''); }
    });
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function aMd(doc) {
    const md = r => (r || []).map(x => x.t === '\n' ? '  \n' : (x.b ? '**' : '') + (x.i ? '*' : '') + x.t + (x.i ? '*' : '') + (x.b ? '**' : '')).join('');
    const out = ['# ' + doc.titulo, ''];
    if (doc.materia) out.push('*' + doc.materia + ' · ' + fecha() + '*', '');
    doc.bloques.forEach(b => {
      if (b.t === 'h') out.push((b.n === 1 ? '## ' : '### ') + texto(b.r), '');
      else if (b.t === 'p') out.push(md(b.r), '');
      else if (b.t === 'cita') out.push('> ' + md(b.r), '');
      else if (b.t === 'ul') { b.items.forEach(r => out.push('- ' + md(r))); out.push(''); }
      else if (b.t === 'ol') { b.items.forEach((r, i) => out.push((i + 1) + '. ' + md(r))); out.push(''); }
      else if (b.t === 'tabla') { out.push('| ' + b.enc.join(' | ') + ' |', '|' + b.enc.map(() => ' --- |').join('')); b.filas.forEach(f => out.push('| ' + f.map(c => String(c).replace(/\|/g, '/')).join(' | ') + ' |')); out.push(''); }
    });
    return out.join('\n');
  }
  function aRtf(doc, estilo) {
    const E = ESTILOS[estilo] || ESTILOS.normal;
    const esc = s => String(s).replace(/[\\{}]/g, c => '\\' + c).replace(/[^\x00-\x7f]/g, c => { const n = c.charCodeAt(0); return '\\u' + (n > 32767 ? n - 65536 : n) + '?'; });
    const corr = r => (r || []).map(x => x.t === '\n' ? '\\line ' : (x.b ? '{\\b ' : '') + (x.i ? '{\\i ' : '') + esc(x.t) + (x.i ? '}' : '') + (x.b ? '}' : '')).join('');
    const fs = E.pt * 2, sl = Math.round(240 * E.linea);
    const par = (contenido, extra = '') => '{\\pard\\sl' + sl + '\\slmult1\\sa120' + extra + ' ' + contenido + '\\par}\n';
    let s = '{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0 ' + E.fuente + ';}}\\fs' + fs + '\n';
    s += par('{\\b\\fs' + (fs + 12) + ' ' + esc(doc.titulo) + '}', '\\qc');
    if (doc.materia) s += par('{\\i ' + esc(doc.materia + ' · ' + fecha()) + '}', '\\qc');
    doc.bloques.forEach(b => {
      if (b.t === 'h') s += par('{\\b\\fs' + (fs + (b.n === 1 ? 6 : 3)) + ' ' + corr(b.r) + '}', '\\sb240');
      else if (b.t === 'p') s += par(corr(b.r), (E.sangria ? '\\fi' + Math.round(E.sangria * 567) : '') + (E.just ? '\\qj' : ''));
      else if (b.t === 'cita') s += par('{\\i ' + corr(b.r) + '}', '\\li720');
      else if (b.t === 'ul') b.items.forEach(r => { s += par('\\bullet\\tab ' + corr(r), '\\fi-360\\li720'); });
      else if (b.t === 'ol') b.items.forEach((r, i) => { s += par((i + 1) + '.\\tab ' + corr(r), '\\fi-360\\li720'); });
      else if (b.t === 'tabla') [b.enc, ...b.filas].forEach((f, i) => { s += par((i ? '' : '{\\b ') + f.map(esc).join(' \\tab | ') + (i ? '' : '}')); });
    });
    return s + '}';
  }

  // ---------- PDF (ventana de imprimir: «Guardar como PDF») ----------
  function aPdf(doc, estilo, port) {
    const html = paginaHtml(doc, estilo, port);
    if (window.Android && Android.printHtml) { Android.printHtml(html, doc.titulo); toast('Elige «Guardar como PDF» en la ventana de imprimir'); return; }
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    f.srcdoc = html; f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('No se pudo imprimir'); } setTimeout(() => f.remove(), 60000); };
  }

  // ---------- guardar o compartir un archivo ----------
  function entregar(blob, nombre, compartir) {
    return new Promise(ok => {
      const r = new FileReader();
      r.onload = () => {
        const [meta, b64] = String(r.result).split(','), mime = meta.slice(5).split(';')[0] || blob.type || 'application/octet-stream';
        if (window.Android && Android.saveFile) toast(compartir && Android.shareFile ? Android.shareFile(b64, nombre, mime) : Android.saveFile(b64, nombre, mime));
        else { const a = document.createElement('a'); a.href = r.result; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); toast('Archivo descargado: ' + nombre); }
        ok({b64, mime});
      };
      r.readAsDataURL(blob);
    });
  }
  const MIME = {docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    txt: 'text/plain', html: 'text/html', md: 'text/markdown', rtf: 'application/rtf'};
  async function crear(doc, formato, estilo, port) {
    if (formato === 'docx') return aDocx(doc, estilo, port);
    if (formato === 'pptx') return aPptx(doc, port);
    const txt = formato === 'txt' ? aTxt(doc) : formato === 'md' ? aMd(doc) : formato === 'rtf' ? aRtf(doc, estilo) : paginaHtml(doc, estilo, port);
    return new Blob([formato === 'txt' || formato === 'md' ? '\ufeff' + txt : txt], {type: MIME[formato] + (formato === 'rtf' ? '' : ';charset=utf-8')});
  }

  // ---------- ventana «Exportar» ----------
  function dialogo(doc) {
    if (!doc || !doc.bloques || !doc.bloques.length) return toast('No hay nada para exportar todavía');
    const p = typeof PERFIL !== 'undefined' ? PERFIL.actual() : null;
    const port = Object.assign({autor: p ? p.nombre : '', curso: '', docente: '', institucion: '', ciudad: '', anio: String(new Date().getFullYear())}, typeof tGet === 'function' ? tGet('portada', {}) : {});
    const g = typeof TGOOGLE !== 'undefined' && TGOOGLE.lista();
    modal(`<h2>📤 Exportar</h2><p class="muted" style="margin-top:-6px">«${escH(doc.titulo)}»</p>
      <label class="muted">Formato del texto</label>
      <select id="exEst">${Object.entries(ESTILOS).map(([k, v]) => `<option value="${k}" ${k === (doc.estilo || 'normal') ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
      <label style="display:flex;gap:8px;align-items:center;margin:10px 0"><input type="checkbox" id="exPort" style="width:auto"> Con portada</label>
      <div id="exPortD" hidden>
        ${[['autor', 'Nombre'], ['curso', 'Curso o grado'], ['docente', 'Docente'], ['institucion', 'Institución'], ['ciudad', 'Ciudad'], ['anio', 'Año']].map(([k, l]) => `<input data-pt="${k}" placeholder="${l}" value="${escH(port[k] || '')}" style="margin-bottom:6px">`).join('')}
      </div>
      <label style="display:flex;gap:8px;align-items:center;margin:6px 0 10px"><input type="checkbox" id="exComp" style="width:auto"> Compartir al terminar (WhatsApp, correo, Drive…)</label>
      <div class="grid">
        <button class="tile" data-f="docx"><span class="em" style="background:#DCEFFF">📘</span>Word<small>.docx</small></button>
        <button class="tile" data-f="pdf"><span class="em" style="background:#FFE3D8">📕</span>PDF<small>Imprimir o guardar</small></button>
        <button class="tile" data-f="pptx"><span class="em" style="background:#FFF1CC">📙</span>PowerPoint<small>.pptx</small></button>
        <button class="tile" data-f="txt"><span class="em" style="background:#EEE">📄</span>Texto<small>.txt</small></button>
        <button class="tile" data-f="html"><span class="em" style="background:#DDF5E8">🌐</span>Página web<small>.html</small></button>
        <button class="tile" data-f="md"><span class="em" style="background:#E9E1FF">Ⓜ️</span>Markdown<small>.md</small></button>
        <button class="tile" data-f="rtf"><span class="em" style="background:#FFDDEE">📝</span>RTF<small>Word, WPS, LibreOffice</small></button>
        <button class="tile" data-f="copiar"><span class="em" style="background:#EEE9FF">📋</span>Copiar<small>El texto</small></button>
      </div>
      ${g ? `<button id="exG" style="width:100%;margin-top:10px">☁️ Guardar en Google Drive (Documento de Google)</button>` : ''}
      <div class="row" style="margin-top:10px"><button class="sec" data-cerrar>Cerrar</button></div>`, m => {
      m.querySelector('#exPort').onchange = e => { m.querySelector('#exPortD').hidden = !e.target.checked; };
      const datos = () => {
        const con = m.querySelector('#exPort').checked, pt = {};
        m.querySelectorAll('[data-pt]').forEach(i => { pt[i.dataset.pt] = i.value.trim().slice(0, 80); });
        if (con && typeof tSet === 'function') tSet('portada', pt);
        return {estilo: m.querySelector('#exEst').value, port: con ? pt : null, compartir: m.querySelector('#exComp').checked};
      };
      m.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => {
        const f = b.dataset.f, o = datos();
        if (f === 'copiar') { try { await navigator.clipboard.writeText(aTxt(doc)); toast('Texto copiado'); } catch (e) { toast('No se pudo copiar'); } return; }
        if (f === 'pdf') { aPdf(doc, o.estilo, o.port); return; }
        const t = b.innerHTML; b.disabled = true; b.innerHTML = '⏳ Preparando…';
        try { await entregar(await crear(doc, f, o.estilo, o.port), archivo(doc, f), o.compartir); if (typeof stars === 'function') stars(1); }
        catch (e) { toast('No se pudo crear el archivo: ' + (e.message || e)); }
        finally { b.disabled = false; b.innerHTML = t; }
      });
      const bg = m.querySelector('#exG');
      if (bg) bg.onclick = async () => {
        const t = bg.textContent; bg.disabled = true; bg.textContent = '☁️ Guardando…';
        try { const r = await TGOOGLE.guardarDoc(doc); modalLink(r.url); }
        catch (e) { toast(e.message || 'No se pudo guardar en Drive'); }
        finally { bg.disabled = false; bg.textContent = t; }
      };
    });
  }
  function modalLink(url) {
    modal(`<h2>☁️ Guardado en Google Drive</h2><p>Quedó en la carpeta <b>Tareas de Jana (Aprende y Juega)</b>.</p>
      <div class="row"><a class="link" href="${escH(url)}" target="_blank" rel="noopener"><button>Abrir el documento</button></a><button class="sec" data-cerrar>Listo</button></div>`);
  }

  return {desdeHtml, paginaHtml, cuerpoHtml, aDocx, aPptx, aTxt, aMd, aRtf, aPdf, crear, entregar, archivo, dialogo, texto, R, ESTILOS, diapositivas, cargar};
})();

// ---------- Google (Apps Script de la cuenta de Jana) ----------
const TGOOGLE = {
  cfg() { return (typeof tGet === 'function' ? tGet('google', null) : null) || {url: '', token: ''}; },
  lista() { const c = this.cfg(); return !!(c.url && c.token); },
  async llamar(accion, datos = {}) {
    const c = this.cfg();
    if (!c.url || !c.token) throw new Error('Primero conecta Google en «☁️ Google»');
    if (navigator.onLine === false) throw new Error('No hay internet');
    const ctl = new AbortController(), reloj = setTimeout(() => ctl.abort(), 45000);
    try {
      const r = await fetch(c.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({token: c.token, accion, ...datos}), signal: ctl.signal, redirect: 'follow'});
      const t = await r.text(); let j;
      try { j = JSON.parse(t); } catch (e) { throw new Error('Google no respondió bien. Revisa que la implementación sea «Cualquier persona».'); }
      if (!j.ok) throw new Error(j.error || 'Google rechazó el pedido');
      return j;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('Google tardó demasiado. Intenta otra vez.');
      throw e;
    } finally { clearTimeout(reloj); }
  },
  guardarDoc(doc) { return this.llamar('guardar_doc', {doc: {titulo: doc.titulo, materia: doc.materia || 'General', bloques: doc.bloques}}); },
  async subirArchivo(blob, nombre, materia) {
    const b64 = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
    return this.llamar('subir_archivo', {nombre, mime: blob.type || 'application/octet-stream', b64, materia: materia || 'General'});
  }
};
