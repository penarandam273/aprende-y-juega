/**
 * Tareas de Jana · nube de «Aprende y Juega» (Google Apps Script)
 * Se publica con la cuenta de Google de la estudiante (janamendozap@gmail.com).
 *
 * Qué hace:
 *  - guarda los trabajos de la app como Documentos de Google en la carpeta «Tareas de Jana (Aprende y Juega)», una subcarpeta por materia;
 *  - sube archivos (Word, PowerPoint, PDF…) a esa misma carpeta;
 *  - sincroniza la lista de tareas entre celulares;
 *  - guarda comprimido (gzip) el conocimiento de Aura en dos copias que se turnan, para no llenar el Drive;
 *  - envía a papá un resumen de tareas pendientes y terminadas (a pedido o cada domingo).
 *
 * Primera vez:
 *  1. Ejecuta la función configurarPrimeraVez (menú Ejecutar) y acepta los permisos.
 *  2. Copia el TOKEN que aparece en el registro de ejecución.
 *  3. (Opcional) En Configuración del proyecto → Propiedades del script agrega CORREO_PAPA con el correo de papá.
 *  4. Implementar → Nueva implementación → Aplicación web · Ejecutar como: Yo · Acceso: Cualquier persona.
 *  5. En la app: Tareas con Owl → ☁️ Google → pega la URL (termina en /exec) y el token.
 */

const NOMBRE_CARPETA = 'Tareas de Jana (Aprende y Juega)';
const ARCHIVO_TAREAS = 'tareas-aprende-y-juega.json';
const VERSION_SCRIPT = 3;   // 3: conocimiento de Aura comprimido en el Drive

function doGet() {
  return salida_({ok: true, app: 'Tareas de Jana', version: VERSION_SCRIPT});
}

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (x) { return salida_({ok: false, error: 'Pedido no válido'}); }
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN_APP');
  if (!token) return salida_({ok: false, error: 'Falta ejecutar configurarPrimeraVez en el script'});
  if (!iguales_(String(p.token || ''), token)) return salida_({ok: false, error: 'Token incorrecto'});
  // Consultas que solo leen: van sin candado para que Haci responda rápido
  try {
    if (p.accion === 'bib_buscar') return salida_({ok: true, resultados: bibBuscar_(p.q, p.max)});
    if (p.accion === 'bib_lista') return salida_({ok: true, archivos: bibLista_()});
    if (p.accion === 'bib_bajar') return salida_(bibBajar_(p.nombre));
    if (p.accion === 'con_estado') return salida_({ok: true, ranuras: conEstado_()});
    if (p.accion === 'con_bajar') return salida_(conBajar_(p.ranura, p.parte));
    if (p.accion === 'version') return salida_({ok: true, version: VERSION_SCRIPT});
  } catch (err) {
    return salida_({ok: false, error: String(err && err.message || err)});
  }
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(25000)) return salida_({ok: false, error: 'Google está ocupado, intenta en un momento'});
  try {
    switch (p.accion) {
      case 'ping': return salida_({ok: true, correo: Session.getEffectiveUser().getEmail()});
      case 'guardar_doc': return salida_(guardarDoc_(p.doc || {}));
      case 'subir_archivo': return salida_(subirArchivo_(p));
      case 'tareas_sync': return salida_({ok: true, tareas: sincronizar_(p.tareas || [])});
      case 'resumen_papa': return salida_(enviarResumen_(p.nombre));
      case 'traer': return salida_(traer_(p.url));
      case 'haci_memoria': return salida_(guardarMemoria_(p.perfil, p.memoria));
      case 'haci_memoria_leer': return salida_({ok: true, memoria: leerMemoria_(p.perfil)});
      case 'recordatorios_activar': return salida_(activarRecordatorios_());
      case 'bib_subir': return salida_(bibSubir_(p.nombre, p.b64));
      case 'con_subir': return salida_(conSubir_(p));
      default: return salida_({ok: false, error: 'Acción desconocida'});
    }
  } catch (err) {
    return salida_({ok: false, error: String(err && err.message || err)});
  } finally {
    candado.releaseLock();
  }
}

// ---------- utilidades ----------
function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function iguales_(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function limpio_(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200); }
function carpetaRaiz_() {
  const it = DriveApp.getFoldersByName(NOMBRE_CARPETA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(NOMBRE_CARPETA);
}
function carpetaMateria_(materia) {
  const raiz = carpetaRaiz_(), nombre = limpio_(materia, 60) || 'General';
  const it = raiz.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : raiz.createFolder(nombre);
}
const texto_ = r => (r || []).map(x => String(x && x.t || '')).join('');

// ---------- Documento de Google a partir de los bloques de la app ----------
function guardarDoc_(doc) {
  const titulo = limpio_(doc.titulo, 120) || 'Documento';
  const d = DocumentApp.create(titulo), cuerpo = d.getBody();
  cuerpo.appendParagraph(titulo).setHeading(DocumentApp.ParagraphHeading.TITLE);
  if (doc.materia) cuerpo.appendParagraph(limpio_(doc.materia, 80) + ' · ' + Utilities.formatDate(new Date(), 'America/Bogota', 'dd/MM/yyyy')).setItalic(true);
  const conFormato = (par, r) => {
    let pos = 0; const t = par.editAsText();
    (r || []).forEach(x => {
      const s = String(x.t || '').replace(/\n/g, ' '); if (!s) return;
      if (x.b) t.setBold(pos, pos + s.length - 1, true);
      if (x.i) t.setItalic(pos, pos + s.length - 1, true);
      pos += s.length;
    });
  };
  (doc.bloques || []).slice(0, 2000).forEach(b => {
    if (b.t === 'h') cuerpo.appendParagraph(texto_(b.r)).setHeading(b.n === 1 ? DocumentApp.ParagraphHeading.HEADING1 : DocumentApp.ParagraphHeading.HEADING2);
    else if (b.t === 'p' || b.t === 'cita') {
      const par = cuerpo.appendParagraph(texto_(b.r).replace(/\n/g, ' ')); if (!par.getText()) return;
      par.setBold(false).setItalic(b.t === 'cita'); conFormato(par, b.r);
      if (b.t === 'cita') par.setIndentStart(36);
    } else if (b.t === 'ul' || b.t === 'ol') {
      let primero = null;
      (b.items || []).forEach(r => {
        const li = cuerpo.appendListItem(texto_(r).replace(/\n/g, ' ') || ' ');
        li.setGlyphType(b.t === 'ul' ? DocumentApp.GlyphType.BULLET : DocumentApp.GlyphType.NUMBER).setBold(false).setItalic(false);
        if (primero) li.setListId(primero); else primero = li;
        conFormato(li, r);
      });
    } else if (b.t === 'tabla' && b.enc && b.enc.length) {
      const n = b.enc.length;
      const filas = [b.enc.map(String)].concat((b.filas || []).map(f => Array.from({length: n}, (_, k) => String(f[k] == null ? '' : f[k]))));
      const tabla = cuerpo.appendTable(filas);
      for (let k = 0; k < n; k++) tabla.getCell(0, k).editAsText().setBold(true);
    }
  });
  // quita el párrafo vacío con el que nace el documento
  if (cuerpo.getNumChildren() > 1 && cuerpo.getChild(0).asText().getText() === '') cuerpo.getChild(0).removeFromParent();
  d.saveAndClose();
  const archivo = DriveApp.getFileById(d.getId());
  archivo.moveTo(carpetaMateria_(doc.materia));
  return {ok: true, url: d.getUrl(), id: d.getId()};
}

function subirArchivo_(p) {
  const nombre = limpio_(p.nombre, 120) || 'archivo';
  const bytes = Utilities.base64Decode(String(p.b64 || ''));
  if (!bytes.length) throw new Error('El archivo llegó vacío');
  const f = carpetaMateria_(p.materia).createFile(Utilities.newBlob(bytes, limpio_(p.mime, 120) || 'application/octet-stream', nombre));
  return {ok: true, url: f.getUrl(), id: f.getId()};
}

// ---------- Lista de tareas compartida entre celulares ----------
function leerTareas_() {
  const it = carpetaRaiz_().getFilesByName(ARCHIVO_TAREAS);
  if (!it.hasNext()) return [];
  try { const l = JSON.parse(it.next().getBlob().getDataAsString('UTF-8')); return Array.isArray(l) ? l : []; } catch (e) { return []; }
}
function guardarTareas_(l) {
  const raiz = carpetaRaiz_(), it = raiz.getFilesByName(ARCHIVO_TAREAS), txt = JSON.stringify(l);
  if (it.hasNext()) it.next().setContent(txt); else raiz.createFile(ARCHIVO_TAREAS, txt, MimeType.PLAIN_TEXT);
}
function sincronizar_(entrantes) {
  const mapa = {};
  leerTareas_().forEach(t => { if (t && t.id) mapa[t.id] = t; });
  (Array.isArray(entrantes) ? entrantes : []).slice(0, 2000).forEach(t => {
    if (!t || !t.id) return;
    const limpia = {id: limpio_(t.id, 40), titulo: limpio_(t.titulo, 90), materia: limpio_(t.materia, 20), detalle: limpio_(t.detalle, 600), entrega: limpio_(t.entrega, 10),
      estado: ['pendiente', 'haciendo', 'lista'].indexOf(t.estado) >= 0 ? t.estado : 'pendiente', creada: Number(t.creada) || 0, act: Number(t.act) || 0, terminada: Number(t.terminada) || 0, borrada: !!t.borrada};
    const viejo = mapa[limpia.id];
    if (!viejo || (Number(viejo.act) || 0) <= limpia.act) mapa[limpia.id] = limpia;
  });
  // las borradas se recuerdan 60 días para que no reaparezcan desde otro celular
  const limite = Date.now() - 60 * 86400000;
  const lista = Object.keys(mapa).map(k => mapa[k]).filter(t => !(t.borrada && t.act < limite));
  guardarTareas_(lista);
  return lista;
}

// ---------- Resumen para papá ----------
function enviarResumen_(nombre) {
  const correo = PropertiesService.getScriptProperties().getProperty('CORREO_PAPA');
  if (!correo) throw new Error('Falta la propiedad CORREO_PAPA en el script');
  const quien = limpio_(nombre, 40) || 'Jana';
  const l = leerTareas_().filter(t => !t.borrada);
  const hoy = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd');
  const semana = Date.now() - 7 * 86400000;
  const pend = l.filter(t => t.estado !== 'lista').sort((a, b) => String(a.entrega || '9999').localeCompare(String(b.entrega || '9999')));
  const hechas = l.filter(t => t.estado === 'lista' && (Number(t.terminada) || Number(t.act)) >= semana);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fila = t => '<li><b>' + esc(t.titulo) + '</b>' + (t.entrega ? ' — entrega ' + esc(t.entrega) + (t.entrega < hoy ? ' <span style="color:#c00">(vencida)</span>' : '') : '') + (t.estado === 'haciendo' ? ' · la está haciendo' : '') + '</li>';
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px">' +
    '<h2>📚 Tareas de ' + esc(quien) + '</h2>' +
    '<h3>Pendientes (' + pend.length + ')</h3>' + (pend.length ? '<ul>' + pend.map(fila).join('') + '</ul>' : '<p>¡No tiene tareas pendientes!</p>') +
    '<h3>Terminadas en los últimos 7 días (' + hechas.length + ')</h3>' + (hechas.length ? '<ul>' + hechas.map(fila).join('') + '</ul>' : '<p>Ninguna registrada.</p>') +
    '<p style="color:#777;font-size:12px">Enviado por Aprende y Juega · ' + Utilities.formatDate(new Date(), 'America/Bogota', 'dd/MM/yyyy HH:mm') + '</p></div>';
  MailApp.sendEmail({to: correo, subject: 'Resumen de tareas de ' + quien, htmlBody: html});
  return {ok: true, a: correo.replace(/^(.).*(@.*)$/, '$1***$2')};
}
function resumenSemanal() { enviarResumen_('Jana'); }

// ---------- Haci: memoria y recordatorios ----------
// Los libros y artículos de bibliotecas gratuitas los descarga la app directamente (no hace falta permiso extra en Google).
function traer_() { throw new Error('La nube no descarga bibliotecas; la app lo hace directamente desde el equipo'); }
function archivoMemoria_(perfil) { return 'haci-memoria-' + (limpio_(perfil, 40).replace(/[^\wáéíóúñ -]/gi, '') || 'estudiante') + '.json'; }
function guardarMemoria_(perfil, memoria) {
  const raiz = carpetaRaiz_(), nombre = archivoMemoria_(perfil), txt = JSON.stringify(memoria || {}).slice(0, 500000);
  const it = raiz.getFilesByName(nombre);
  if (it.hasNext()) it.next().setContent(txt); else raiz.createFile(nombre, txt, MimeType.PLAIN_TEXT);
  return {ok: true};
}
function leerMemoria_(perfil) {
  const it = carpetaRaiz_().getFilesByName(archivoMemoria_(perfil));
  if (!it.hasNext()) return null;
  try { return JSON.parse(it.next().getBlob().getDataAsString('UTF-8')); } catch (e) { return null; }
}
// Cada tarde revisa las tareas que vencen mañana y manda un recordatorio al correo de la estudiante
function recordatoriosDiarios() {
  const correo = Session.getEffectiveUser().getEmail();
  const manana = Utilities.formatDate(new Date(Date.now() + 86400000), 'America/Bogota', 'yyyy-MM-dd');
  const l = leerTareas_().filter(t => !t.borrada && t.estado !== 'lista' && t.entrega === manana);
  if (!l.length) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  MailApp.sendEmail({to: correo, subject: '⏰ Haci: mañana entregas ' + l.length + ' tarea' + (l.length > 1 ? 's' : ''),
    htmlBody: '<div style="font-family:Arial;font-size:15px"><p>¡Hola! Soy Haci ✨. Mañana tienes que entregar:</p><ul>' + l.map(t => '<li><b>' + esc(t.titulo) + '</b></li>').join('') + '</ul><p>¡Tú puedes! Abre Aprende y Juega y te ayudo.</p></div>'});
}
function activarRecordatorios_() {
  const ya = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'recordatoriosDiarios');
  if (!ya) ScriptApp.newTrigger('recordatoriosDiarios').timeBased().everyDays(1).atHour(17).create();
  return {ok: true, mensaje: ya ? 'Los recordatorios ya estaban activos ⏰' : 'Listo: cada tarde Haci revisa las tareas de mañana y avisa por correo ⏰'};
}

// ---------- Bibliotecas comprimidas de Haci (subcarpeta «Bibliotecas de Haci») ----------
// Cada paquete es {v, tipo, items:[{id, tipo, titulo, texto, fecha}]} en JSON, comprimido con gzip (.json.gz) o sin comprimir (.json).
function carpetaBib_() {
  const raiz = carpetaRaiz_(), it = raiz.getFoldersByName('Bibliotecas de Haci');
  return it.hasNext() ? it.next() : raiz.createFolder('Bibliotecas de Haci');
}
function carpetaAnteriores_() {
  const b = carpetaBib_(), it = b.getFoldersByName('Anteriores');
  return it.hasNext() ? it.next() : b.createFolder('Anteriores');
}
function nombreBib_(nombre) {
  const n = String(nombre || '').trim();
  if (!/^[\w\-. ]{1,80}\.json(\.gz)?$/i.test(n)) throw new Error('Nombre de biblioteca no válido');
  return n;
}
function bibSubir_(nombre, b64) {
  const n = nombreBib_(nombre);
  const bytes = Utilities.base64Decode(String(b64 || ''));
  if (!bytes.length) throw new Error('El paquete llegó vacío');
  const carpeta = carpetaBib_();
  // La versión anterior no se borra: se mueve a «Anteriores» con la fecha
  const viejos = carpeta.getFilesByName(n);
  while (viejos.hasNext()) {
    const f = viejos.next();
    f.setName(n + ' (' + Utilities.formatDate(f.getLastUpdated(), 'America/Bogota', 'yyyy-MM-dd HHmm') + ')');
    f.moveTo(carpetaAnteriores_());
  }
  const f = carpeta.createFile(Utilities.newBlob(bytes, /\.gz$/i.test(n) ? 'application/gzip' : 'application/json', n));
  CacheService.getScriptCache().remove('bibidx');
  return {ok: true, id: f.getId(), tamano: bytes.length};
}
function bibLista_() {
  const out = [], it = carpetaBib_().getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (/\.json(\.gz)?$/i.test(f.getName())) out.push({nombre: f.getName(), tamano: f.getSize(), fecha: f.getLastUpdated().getTime(), id: f.getId()});
  }
  return out.sort((a, b) => a.nombre.localeCompare(b.nombre));
}
function bibBajar_(nombre) {
  const n = nombreBib_(nombre), it = carpetaBib_().getFilesByName(n);
  if (!it.hasNext()) throw new Error('No encontré ' + n);
  return {ok: true, nombre: n, b64: Utilities.base64Encode(it.next().getBlob().getBytes())};
}
// Texto del paquete (descomprimido), guardado en caché en trozos de 90 KB durante 6 horas
function bibTexto_(f) {
  const cache = CacheService.getScriptCache(), base = 'bib:' + f.getId() + ':' + f.getLastUpdated().getTime();
  const nTxt = cache.get(base + ':n');
  if (nTxt) {
    const claves = []; for (let i = 0; i < +nTxt; i++) claves.push(base + ':' + i);
    const partes = cache.getAll(claves);
    if (claves.every(k => partes[k] != null)) return claves.map(k => partes[k]).join('');
  }
  let blob = f.getBlob();
  if (/\.gz$/i.test(f.getName())) blob = Utilities.ungzip(blob.setContentType('application/x-gzip'));
  const txt = blob.getDataAsString('UTF-8');
  const T = 90000, n = Math.ceil(txt.length / T);
  if (n <= 200) {
    const valores = {}; for (let i = 0; i < n; i++) valores[base + ':' + i] = txt.slice(i * T, (i + 1) * T);
    try { cache.putAll(valores, 21600); cache.put(base + ':n', String(n), 21600); } catch (e) {}
  }
  return txt;
}
const sinTildes_ = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VACIAS_ = ['para', 'como', 'cual', 'cuales', 'que', 'quien', 'donde', 'cuando', 'sobre', 'entre', 'esta', 'este', 'esto', 'tiene', 'hace', 'explica', 'explicame', 'dime', 'what', 'which', 'with', 'from', 'that', 'this', 'there', 'about'];
function bibBuscar_(q, max) {
  const palabras = sinTildes_(q).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && VACIAS_.indexOf(w) < 0).map(w => w.length > 6 ? w.slice(0, 6) : w);
  if (!palabras.length) return [];
  const res = [], it = carpetaBib_().getFiles(), limite = Date.now() + 20000;
  while (it.hasNext() && Date.now() < limite) {
    const f = it.next(); if (!/\.json(\.gz)?$/i.test(f.getName())) continue;
    let paq; try { paq = JSON.parse(bibTexto_(f)); } catch (e) { continue; }
    (paq.items || []).forEach(x => {
      const titulo = sinTildes_(x.titulo), texto = String(x.texto || ''), bajo = sinTildes_(texto);
      let punt = 0, pos = -1;
      palabras.forEach(w => {
        if (titulo.indexOf(w) >= 0) punt += 5;
        let i = bajo.indexOf(w), veces = 0;
        while (i >= 0 && veces < 20) { if (pos < 0) pos = i; veces++; i = bajo.indexOf(w, i + w.length); }
        punt += Math.min(veces, 10);
      });
      if (punt < 2) return;
      const ini = Math.max(0, (pos < 0 ? 0 : pos) - 300);
      res.push({de: 'Biblioteca en Drive', titulo: String(x.titulo || '').slice(0, 120), t: (ini ? '…' : '') + texto.slice(ini, ini + 1200), punt: punt});
    });
  }
  res.sort((a, b) => b.punt - a.punt);
  return res.slice(0, Math.min(6, Math.max(1, Number(max) || 3))).map(r => ({de: r.de, titulo: r.titulo, t: r.t}));
}

// ---------- Configuración (ejecutar desde el editor) ----------
function configurarPrimeraVez() {
  const props = PropertiesService.getScriptProperties();
  let token = props.getProperty('TOKEN_APP');
  if (!token) { token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8); props.setProperty('TOKEN_APP', token); }
  carpetaRaiz_();
  Logger.log('Carpeta lista: ' + NOMBRE_CARPETA);
  Logger.log('TOKEN para pegar en la app: ' + token);
  Logger.log(props.getProperty('CORREO_PAPA') ? 'Correo de papá configurado.' : 'Falta CORREO_PAPA (opcional) en Propiedades del script.');
}
function instalarResumenSemanal() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'resumenSemanal').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('resumenSemanal').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(18).create();
  Logger.log('Listo: cada domingo a las 6 p. m. llega el resumen a papá.');
}
function cambiarToken() {
  PropertiesService.getScriptProperties().deleteProperty('TOKEN_APP');
  configurarPrimeraVez();
}


// ---------- Conocimiento de Aura comprimido (dos ranuras que se turnan: A y B) ----------
// La app manda el paquete en partes; cada parte se guarda comprimida con gzip (texto base64) en
// «Conocimiento de Aura (comprimido)». Siempre quedan la copia más nueva y la anterior: el Drive no crece.
function carpetaCon_() {
  const raiz = carpetaRaiz_(), it = raiz.getFoldersByName('Conocimiento de Aura (comprimido)');
  return it.hasNext() ? it.next() : raiz.createFolder('Conocimiento de Aura (comprimido)');
}
function conRanura_(r) { const x = String(r || '').toUpperCase(); if (x !== 'A' && x !== 'B') throw new Error('Ranura no válida'); return x; }
function conEscribir_(nombre, texto) {
  const c = carpetaCon_(), it = c.getFilesByName(nombre);
  if (it.hasNext()) it.next().setContent(texto); else c.createFile(nombre, texto, MimeType.PLAIN_TEXT);
}
function conLeer_(nombre) { const it = carpetaCon_().getFilesByName(nombre); return it.hasNext() ? it.next().getBlob().getDataAsString() : null; }
function conSubir_(p) {
  const r = conRanura_(p.ranura), parte = Math.floor(+p.parte), total = Math.floor(+p.total);
  if (!(total >= 1 && total <= 200 && parte >= 0 && parte < total)) throw new Error('Parte no válida');
  const bytes = Utilities.base64Decode(String(p.b64 || ''));
  if (!bytes.length) throw new Error('La parte llegó vacía');
  // si la app no pudo comprimir (tablet vieja), comprime aquí
  const yaGz = !!p.gz, dato = yaGz ? bytes : Utilities.gzip(Utilities.newBlob(bytes, 'application/json')).getBytes();
  if (parte === 0) conEscribir_('aura-conocimiento-' + r + '.json', JSON.stringify({ranura: r, completa: false, fecha: Date.now()}));
  conEscribir_('aura-conocimiento-' + r + '-' + parte + '.gz.txt', Utilities.base64Encode(dato));
  const m = {ranura: r, completa: parte === total - 1, partes: total, fecha: Date.now(), bytesOriginal: +p.bytes || 0, gzApp: yaGz,
    tamanoDrive: 0, resumen: limpio_(p.resumen, 300)};
  if (m.completa) {
    for (let i = 0; i < total; i++) { const t = conLeer_('aura-conocimiento-' + r + '-' + i + '.gz.txt'); m.tamanoDrive += t ? t.length : 0; }
    conEscribir_('aura-conocimiento-' + r + '.json', JSON.stringify(m));
  }
  return {ok: true, completa: m.completa};
}
function conEstado_() {
  const out = {};
  ['A', 'B'].forEach(r => { const t = conLeer_('aura-conocimiento-' + r + '.json'); out[r] = t ? JSON.parse(t) : null; });
  return out;
}
function conBajar_(ranura, parte) {
  const r = conRanura_(ranura), t = conLeer_('aura-conocimiento-' + r + '.json');
  const m = t ? JSON.parse(t) : null; if (!m || !m.completa) throw new Error('Esa copia no está completa');
  const i = Math.floor(+parte); if (!(i >= 0 && i < m.partes)) throw new Error('Parte no válida');
  const gz = Utilities.base64Decode(conLeer_('aura-conocimiento-' + r + '-' + i + '.gz.txt') || '');
  // se devuelve tal como la mandó la app: descomprimido si lo comprimió el servidor
  const bytes = m.gzApp ? gz : Utilities.ungzip(Utilities.newBlob(gz, 'application/x-gzip')).getBytes();
  return {ok: true, b64: Utilities.base64Encode(bytes), partes: m.partes, gzApp: m.gzApp};
}
