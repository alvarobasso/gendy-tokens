// Parity check: the generated CSS resolves exactly like the app's own tokens.css.
// Usage: node scripts/parity.mjs <path to the app's src/styles/tokens.css>
//
// For every custom property in the app it compares, in Chromium, the value the browser resolves:
//   app (old name)  =  generated (old name, deprecated alias)  =  generated (new name)
// in 3 modes: default, reduced motion, and the Teal accent (#1F6F6B) applied the way the app does at runtime.
// Exits with code 1 if anything differs.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const appCssPath = process.argv[2];
if (!appCssPath) { console.error('Usage: node scripts/parity.mjs <path to the app\'s src/styles/tokens.css>'); process.exit(2); }
const appCss = await readFile(appCssPath, 'utf8');
const genCss = await readFile('dist/css/tokens.css', 'utf8');

// $type of every CSS name (new and old), read from the tokens.
const EXT = 'app.gendy';
const typeOf = new Map(); // CSS name → $type
const newOf = new Map();  // old name → new name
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
      out[name] = raw === '' ? '∅ (missing)' : getComputedStyle(probe).getPropertyValue(prop);
      probe.style.removeProperty(prop);
    }
    probe.remove();
    return out;
  }, { names, probeProp });
}

const TEAL = '#1F6F6B';
const modes = {
  default: { app: {}, gen: {} },
  'reduced motion': { reducedMotion: 'reduce', app: {}, gen: {} },
  'Teal accent': { app: { '--mb-accent': TEAL, '--mb-on-accent': '#FFFFFF' }, gen: { '--mb-color-accent-default': TEAL, '--mb-color-accent-on': '#FFFFFF' } },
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
      if (got !== expected) { problems++; console.log(`✗ [${mode}] ${genName}${genName !== name ? ` (was ${name})` : ''}: app ${expected} · generated ${got}`); }
    }
  }
}
function* Modes() { yield* Object.entries(modes); }
await browser.close();

const missing = appNames.filter((n) => !typeOfName(n));
if (missing.length) { problems += missing.length; console.log(`✗ No token in this repo for: ${missing.join(', ')}`); }
console.log(`${appNames.length} app custom properties · ${checks} comparisons in ${Object.keys(modes).length} modes`);
console.log(problems === 0 ? '✓ Exact parity: the generated CSS resolves exactly like the app' : `✗ ${problems} differences`);
process.exit(problems === 0 ? 0 : 1);
