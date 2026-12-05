// Smoke test sin navegador para una Fit App de un solo archivo.
// Uso: node smoke.js <archivo.html> <rutas,separadas,por,coma> <personas,separadas,por,coma>
// Renderiza cada ruta; en cada persona recorre pestañas, semanas, días y tipos de día.
// Falla (exit 1) si el HTML generado contiene "undefined" o "NaN".
const fs = require('fs');
const [file, routesArg = '', peopleArg = ''] = process.argv.slice(2);
if (!file) { console.error('Uso: node smoke.js <archivo.html> <rutas> <personas>'); process.exit(2); }
const html = fs.readFileSync(file, 'utf8');
const json = html.split('id="inbody">')[1].split('</script>')[0];
JSON.parse(json);
const js = html.split('<script id="main">')[1].split('</script>')[0];

let appHTML = '', bad = 0;
const listeners = {}, store = {};
const el = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains() { return false } }, setAttribute() {}, style: {}, set textContent(v) {} });
global.document = {
  getElementById: id => id === 'inbody' ? { textContent: json } : id === 'app' ? { set innerHTML(v) { appHTML = v } } : null,
  createElement: () => el(), body: { appendChild() {} }, querySelector: () => null,
  addEventListener: (t, f) => { listeners[t] = f }
};
global.window = { addEventListener: (t, f) => { listeners['w' + t] = f }, scrollTo() {} };
global.localStorage = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = v }, removeItem: k => { delete store[k] } };
global.location = { hash: '' };
global.navigator = {};
new Function(js)();

const check = where => { const m = appHTML.match(/.{0,60}(undefined|NaN).{0,40}/); if (m) { bad++; console.log('MAL en', where, '→', m[0]) } };
const go = r => { location.hash = '#' + r; listeners.whashchange(); };
const click = attrs => listeners.click({ target: { closest: () => ({ dataset: attrs, textContent: '' }) } });

for (const r of routesArg.split(',').filter(Boolean)) { go(r); check(r); console.log('ruta', r, appHTML.length, 'caracteres'); }
for (const p of peopleArg.split(',').filter(Boolean)) {
  go(p);
  for (const t of ['progreso', 'entreno', 'comida']) { click({ tab: t }); check(p + '/' + t); }
  click({ tab: 'entreno' });
  for (let w = 1; w <= 8; w++) for (const d of ['lun', 'mar', 'mie', 'jue', 'vie']) { click({ week: String(w) }); click({ day: d }); check(`${p}/s${w}/${d}`); }
  click({ chk: '0' });
  click({ tab: 'comida' });
  for (const dt of ['n', 'a']) { click({ dt }); check(p + '/comida/' + dt); }
}
console.log(bad ? `FALLÓ: ${bad} problemas` : 'OK: todo renderiza sin undefined ni NaN');
process.exit(bad ? 1 : 0);
