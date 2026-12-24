// Prueba del 🔄 agente de actualizaciones (GitHub y Android simulados). Uso: node herramientas/pruebas/prueba-actualizador.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const URL0 = 'file://' + path.resolve(__dirname, '../../app/src/main/assets/index.html');
let fallas = 0; const ok = (c, m) => { console.log((c ? '✔ ' : '✘ ') + m); if (!c) fallas++; };
(async () => {
  const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await nav.newContext()).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let tag = 'v2.12.1017';
  await p.addInitScript(() => {
    window.__llamadas = [];
    const base = { versionApp: () => '2.11.1016|1016', puedeInstalar: () => true, actualizarDesde: u => { window.__llamadas.push(u); setTimeout(() => window.onActualizacion('bajando', '50'), 50); setTimeout(() => window.onActualizacion('instalando', ''), 120); } };
    window.Android = new Proxy(base, { get: (t, k) => k in t ? t[k] : (k === 'then' ? undefined : (() => '')) , has: (t, k) => k in t });
  });
  await p.route(/^https?:\/\//, r => {
    if (/api\.github\.com\/repos\/penarandam273\/aprende-y-juega\/releases\/latest/.test(r.request().url()))
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ tag_name: tag, body: '## Novedades de la versión 2.12\n- **Juegos nuevos** de dinosaurios', published_at: '2026-12-24', assets: [{ name: 'AprendeJuega.apk', size: 2600000, browser_download_url: 'https://github.com/penarandam273/aprende-y-juega/releases/download/' + tag + '/AprendeJuega.apk' }] }) });
    return r.abort();
  });
  await p.goto(URL0); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => ACTUALIZADOR.instalada().codigo === 1016), 'lee la versión instalada desde Android (2.11.1016)');
  await p.evaluate(() => ACTUALIZADOR.revisar(false)); await p.waitForTimeout(500);
  const txt = await p.$eval('#modal', e => e.textContent).catch(() => '');
  ok(/versión nueva/.test(txt) && /2\.12\.1017/.test(txt) && /Juegos nuevos/.test(txt), 'encuentra la 2.12 en GitHub y muestra las novedades');
  await p.click('#actSi'); await p.waitForTimeout(400);
  const ll = await p.evaluate(() => window.__llamadas);
  ok(ll.length === 1 && /releases\/download\/v2\.12\.1017\/AprendeJuega\.apk$/.test(ll[0]), 'con «Actualizar ahora» descarga el APK correcto');
  ok(/Instalar/.test(await p.$eval('#actMsg', e => e.textContent)), 'avisa que hay que tocar «Instalar» en Android');
  await p.evaluate(() => cerrarModal());
  tag = 'v2.11.1016';
  await p.evaluate(() => ACTUALIZADOR.revisar(false)); await p.waitForTimeout(400);
  ok(!(await p.isVisible('#actSi').catch(() => false)), 'si ya tiene la última versión no molesta');
  await p.evaluate(() => { HACI.abrir(); }); await p.fill('#haciQ', 'actualiza la app'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  ok(/revisando si hay una versión nueva/.test(await p.$eval('#haciC', c => c.textContent)), 'Aura entiende «actualiza la app»');
  await p.evaluate(() => { HACI.cerrar && HACI.cerrar(); ACTUALIZADOR.ajustes(); }); await p.waitForTimeout(300);
  ok(/Agente de actualizaciones/.test(await p.$eval('#modal', e => e.textContent)), 'tiene su pantalla en ⚙️ Ajustes de papá');
  ok(!errs.length, 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await nav.close(); console.log(fallas ? fallas + ' falla(s)' : 'Todas las pruebas del agente de actualizaciones pasaron.'); process.exit(fallas ? 1 : 0);
})();
