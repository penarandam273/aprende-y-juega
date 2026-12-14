// Pasa los .js de assets a una sintaxis que entiende el WebView 71 (Android 9 sin actualizar)
// y reemplaza "inset:" en el CSS por top/right/bottom/left. Se corre en GitHub Actions antes de compilar.
// Uso: node herramientas/compat-webview.js app/src/main/assets [--revisar]
const fs = require('fs'), path = require('path');
const ts = require('typescript');
const dir = process.argv[2], soloRevisar = process.argv.includes('--revisar');
const K = ts.SyntaxKind;
const OPS = new Set([K.QuestionQuestionToken, K.QuestionQuestionEqualsToken, K.BarBarEqualsToken, K.AmpersandAmpersandEqualsToken]);
function moderno(src) {
  // Revisa el árbol de sintaxis (no el texto), así no confunde código dentro de cadenas o ejemplos
  const sf = ts.createSourceFile('x.js', src, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const hall = new Set();
  (function ver(n) {
    if (n.questionDotToken) hall.add('?.');
    if (n.kind === K.BinaryExpression && OPS.has(n.operatorToken.kind)) hall.add(K[n.operatorToken.kind]);
    if (n.kind === K.PrivateIdentifier) hall.add('#privado');
    if (n.kind === K.NumericLiteral && n.getText(sf).includes('_')) hall.add('separador numérico');
    if (n.kind === K.PropertyDeclaration) hall.add('campo de clase');
    if (n.kind === K.ClassStaticBlockDeclaration) hall.add('bloque static');
    ts.forEachChild(n, ver);
  })(sf);
  return [...hall];
}
const inset = css => css.replace(/(^|[;{\s"'`])inset\s*:\s*([^;}"'`]+)/g, (m, pre, val) => {
  const v = val.trim().split(/\s+/);
  const [t, r = t, b = t, l = r] = v;
  return `${pre}top:${t};right:${r};bottom:${b};left:${l}`;
});
let cambiados = 0;
for (const f of fs.readdirSync(dir)) {
  const p = path.join(dir, f);
  if (f.endsWith('.js')) {
    const src = fs.readFileSync(p, 'utf8');
    const h = moderno(src);
    let out = src;
    if (h.length) {
      out = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2018, module: ts.ModuleKind.None, removeComments: false, noEmitHelpers: false, importHelpers: false }, reportDiagnostics: false }).outputText;
      out = out.replace(/^"use strict";\r?\n/, '');
      const resto = moderno(out);
      if (resto.length) { console.error('Quedó sintaxis moderna en', f, resto); process.exitCode = 1; }
    }
    const out2 = inset(out);
    if (out2 !== src) { cambiados++; console.log((h.length ? 'sintaxis ' + h.join(',') : '') + (out2 !== out ? ' css-inset' : ''), '→', f); if (!soloRevisar) fs.writeFileSync(p, out2); }
  } else if (f.endsWith('.html') || f.endsWith('.css')) {
    const src = fs.readFileSync(p, 'utf8'), out = inset(src);
    if (out !== src) { cambiados++; console.log('css-inset →', f); if (!soloRevisar) fs.writeFileSync(p, out); }
  }
}
console.log(cambiados + ' archivos adaptados al WebView viejo');
