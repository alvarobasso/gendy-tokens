// Chequeo de paridad: el CSS generado resuelve exactamente igual que el tokens.css de la app.
// Uso: node scripts/parity.mjs <ruta al src/styles/tokens.css de la app>
//
// Para cada variable de la app compara, en Chromium, el valor que resuelve el navegador:
//   app (nombre viejo)  =  generado (nombre viejo, alias en desuso)  =  generado (nombre nuevo)
// en 3 modos: normal, movimiento reducido y acento Teal (#1F6F6B) aplicado como en tiempo real.
// Sale con código 1 si algo no coincide.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const appCssPath = process.argv[2];
if (!appCssPath) { console.error('Uso: node scripts/parity.mjs <ruta a src/styles/tokens.css de la app>'); process.exit(2); }
const appCss = await readFile(appCssPath, 'utf8');
const genCss = await readFile('dist/css/tokens.css', 'utf8');

// Tipo de cada nombre CSS (nuevo y viejo), leído de los tokens.
const EXT = 'app.gendy';
const typeOf = new Map(); // nombre CSS → $type
const newOf = new Map();  // nombre viejo → nombre nuevo
const byPath = new Map();
function walk(node, path, inherited) {
  const type = node.$type ?? inherited;
  if ('$value' in node) { byPath.set(path.join('.'), { node, type }); return; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k], type);
}
for (const f of ['primitive', 'semantic', 'component', 'legacy']) walk(JSON.parse(await readFile(`tokens/${f}.json`, 'utf8')), [], undefined);
const cssName = (p) => `--mb-${p.replace(/\./g, '-')}`;
for (const [p, { node, type }] of byPath) {
  if (p.startsWith('legacy.')) {
    const target = node.$value.slice(1, -1);
    newOf.set(node.$extensions[EXT].cssName, cssName(target));
  } else typeOf.set(cssName(p), type);
}
for (const [oldName, newName] of newOf) typeOf.set(oldName, typeOf.get(newName));
const typeOfName = (n) => typeOf.get(n) ?? typeOf.get(newOf.get(n) ?? n);

const appNames = [...new Set([...appCss.matchAll(/^\s*(--mb-[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
const probeProp = { color: 'color', dimension: 'width', duration: 'transition-duration', cubicBezier: 'transition-timing-function', fontFamily: 'font-family', fontWeight: 'font-weight', number: 'z-index', shadow: 'box-shadow' };

async function resolveAll(page, names) {
  return page.evaluate(({ names, probeProp }) => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:relative;font-size:16px';
    document.body.append(probe);
    const out = {};
    for (const [name, type] of names) {
      const prop = name.startsWith('--mb-letter-spacing') ? 'letter-spacing' : probeProp[type] ?? 'width';
      probe.style.setProperty(prop, `var(${name})`);
      const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      out[name] = raw === '' ? '∅ (no existe)' : getComputedStyle(probe).getPropertyValue(prop);
      probe.style.removeProperty(prop);
    }
    probe.remove();
    return out;
  }, { names, probeProp });
}

const TEAL = '#1F6F6B';
const modes = {
  normal: { app: {}, gen: {} },
  'movimiento reducido': { reducedMotion: 'reduce', app: {}, gen: {} },
  'acento Teal': { app: { '--mb-accent': TEAL, '--mb-on-accent': '#FFFFFF' }, gen: { '--mb-color-accent-default': TEAL, '--mb-color-accent-on': '#FFFFFF' } },
};

const browser = await chromium.launch();
let problems = 0;
let checks = 0;
for (const [mode, cfg] of Modes()) {
  const results = {};
  for (const [side, css] of [['app', appCss], ['gen', genCss]]) {
    const page = await browser.newPage();
    if (cfg.reducedMotion) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent(`<!doctype html><style>${css}</style><body></body>`);
    await page.evaluate((vars) => { for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v); }, cfg[side]);
    const names = side === 'app' ? appNames : [...appNames, ...appNames.map((n) => newOf.get(n) ?? n)];
    results[side] = await resolveAll(page, [...new Set(names)].map((n) => [n, typeOfName(n)]));
    await page.close();
  }
  for (const name of appNames) {
    const expected = results.app[name];
    for (const genName of new Set([name, newOf.get(name) ?? name])) {
      checks++;
      const got = results.gen[genName];
      if (got !== expected) { problems++; console.log(`✗ [${mode}] ${genName}${genName !== name ? ` (antes ${name})` : ''}: app ${expected} · generado ${got}`); }
    }
  }
}
function* Modes() { yield* Object.entries(modes); }
await browser.close();

const missing = appNames.filter((n) => !typeOfName(n));
if (missing.length) { problems += missing.length; console.log(`✗ Sin token en el repo: ${missing.join(', ')}`); }
console.log(`${appNames.length} variables de la app · ${checks} comparaciones en ${Object.keys(modes).length} modos`);
console.log(problems === 0 ? '✓ Paridad exacta: el CSS generado resuelve igual que la app' : `✗ ${problems} diferencias`);
process.exit(problems === 0 ? 0 : 1);
