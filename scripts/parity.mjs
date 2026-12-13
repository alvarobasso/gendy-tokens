// Parity check: the generated CSS resolves exactly like a previous version of this package.
// Usage: node scripts/parity.mjs <git ref>        e.g. v2.0.0 (reads <ref>:dist/css/tokens.css)
//        node scripts/parity.mjs <path to a .css>  any reference file
//        --expect=<name>[,<name>…]                 values that this release changes on purpose
//
// The reference is the previous release. v1.1.0 had exact parity with the app's own tokens.css before the app moved
// to this package, so the chain goes back to the app. An expected name must differ (otherwise the check fails too),
// and its before and after are printed for the CHANGELOG.
// In Chromium, for every custom property in both files, it compares the value the browser resolves, in 3 modes:
// default, reduced motion, and the Teal accent (#1F6F6B) applied the way the app does at runtime.
// A name in the reference but not in the build is only allowed if the reference marked it deprecated.
// Exits with code 1 if anything differs.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const ref = args.find((a) => !a.startsWith('--'));
const expected = new Set(args.filter((a) => a.startsWith('--expect=')).flatMap((a) => a.slice(9).split(',')).filter(Boolean));
const changed = new Set();
if (!ref) { console.error('Usage: node scripts/parity.mjs <git ref | path to a .css>'); process.exit(2); }
const refCss = existsSync(ref) ? await readFile(ref, 'utf8') : execFileSync('git', ['show', `${ref}:dist/css/tokens.css`], { encoding: 'utf8' });
const genCss = await readFile('dist/css/tokens.css', 'utf8');

// $type of every CSS name, read from the tokens.
const typeOf = new Map();
function walk(node, path, inherited) {
  const type = node.$type ?? inherited;
  if ('$value' in node) { typeOf.set(`--mb-${path.join('-')}`, type); return; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && v && typeof v === 'object') walk(v, [...path, k], type);
}
for (const f of ['primitive', 'semantic', 'component']) walk(JSON.parse(await readFile(`tokens/${f}.json`, 'utf8')), [], undefined);

const names = (css) => [...new Set([...css.replace(/@media[^{]+\{[\s\S]*?\}\s*\}/g, '').matchAll(/^\s*(--mb-[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
// Deprecated in the reference: the "Deprecated aliases" section (1.x) or a "Use --mb-…" note.
const deprecatedSection = refCss.split(/\/\*[^*]*Deprecated aliases/)[1] ?? '';
const deprecated = new Set([...names(deprecatedSection), ...[...refCss.matchAll(/^\s*(--mb-[a-z0-9-]+)\s*:[^;]*;\s*\/\*\s*Use --mb-/gm)].map((m) => m[1])]);
const refNames = names(refCss);
const genNames = names(genCss);
const common = refNames.filter((n) => genNames.includes(n));
const removed = refNames.filter((n) => !genNames.includes(n));
const added = genNames.filter((n) => !refNames.includes(n));

const probeProp = { color: 'color', dimension: 'width', duration: 'transition-duration', cubicBezier: 'transition-timing-function', fontFamily: 'font-family', fontWeight: 'font-weight', number: 'z-index', shadow: 'box-shadow' };
// Quoted and unquoted family names are the same font: "Outfit" = Outfit.
const normalize = (type, v) => (type === 'fontFamily' ? v.replace(/["']/g, '') : v);

async function resolveAll(page, list) {
  return page.evaluate(({ list, probeProp }) => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:relative;font-size:16px';
    document.body.append(probe);
    const out = {};
    for (const [name, type] of list) {
      const prop = name.startsWith('--mb-letter-spacing') ? 'letter-spacing' : probeProp[type] ?? 'width';
      probe.style.setProperty(prop, `var(${name})`);
      const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      out[name] = raw === '' ? '∅ (missing)' : getComputedStyle(probe).getPropertyValue(prop);
      probe.style.removeProperty(prop);
    }
    probe.remove();
    return out;
  }, { list, probeProp });
}

const TEAL = { '--mb-color-accent-default': '#1F6F6B', '--mb-color-accent-on': '#FFFFFF' };
const modes = { default: {}, 'reduced motion': { reducedMotion: 'reduce' }, 'Teal accent': { vars: TEAL } };

const browser = await chromium.launch();
let problems = 0;
let checks = 0;
for (const [mode, cfg] of Object.entries(modes)) {
  const results = {};
  for (const [side, css] of [['ref', refCss], ['gen', genCss]]) {
    const page = await browser.newPage();
    if (cfg.reducedMotion) await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent(`<!doctype html><style>${css}</style><body></body>`);
    await page.evaluate((vars) => { for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v); }, cfg.vars ?? {});
    results[side] = await resolveAll(page, common.map((n) => [n, typeOf.get(n)]));
    await page.close();
  }
  for (const name of common) {
    checks++;
    const type = typeOf.get(name);
    const [a, b] = [results.ref[name], results.gen[name]];
    if (normalize(type, a) === normalize(type, b)) continue;
    if (expected.has(name)) { changed.add(name); console.log(`~ [${mode}] ${name} (expected): ${ref} ${a} · generated ${b}`); }
    else { problems++; console.log(`✗ [${mode}] ${name}: ${ref} ${a} · generated ${b}`); }
  }
}
await browser.close();

const unchanged = [...expected].filter((n) => !changed.has(n));
if (unchanged.length) { problems += unchanged.length; console.log(`✗ Expected to change but did not: ${unchanged.join(', ')}`); }
const untyped = common.filter((n) => !typeOf.get(n));
if (untyped.length) { problems += untyped.length; console.log(`✗ No token in this repo for: ${untyped.join(', ')}`); }
const removedUnannounced = removed.filter((n) => !deprecated.has(n));
if (removedUnannounced.length) { problems += removedUnannounced.length; console.log(`✗ Removed without being deprecated in ${ref}: ${removedUnannounced.join(', ')}`); }
console.log(`Reference ${ref}: ${refNames.length} custom properties · ${checks} comparisons in ${Object.keys(modes).length} modes`);
if (removed.length > removedUnannounced.length) console.log(`Removed (deprecated in ${ref}): ${removed.length - removedUnannounced.length}`);
if (added.length) console.log(`Added: ${added.join(', ')}`);
if (changed.size) console.log(`Changed on purpose: ${[...changed].join(', ')}`);
console.log(problems === 0 ? `✓ ${changed.size ? 'Parity' : 'Exact parity'} with ${ref}${changed.size ? ', apart from the expected changes' : ''}` : `✗ ${problems} differences`);
process.exit(problems === 0 ? 0 : 1);
