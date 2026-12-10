// Build de gendy-tokens: tokens/*.json (DTCG 2025.10) → dist/
//   dist/css/tokens.css        variables CSS de la app (nombres D7 + alias en desuso)
//   dist/ts/breakpoints.ts     breakpoints para TypeScript
//   dist/figma/tokens.json     variables, estilos de texto y sombras para el plugin de Figma
//   dist/themes/accent.json    los 8 acentos con sus tonos calculados
// Style Dictionary lee y valida los tokens y resuelve los alias; los formatos son propios porque el CSS
// tiene que conservar lo dinámico (color-mix con el acento, env(), movimiento reducido) y las unidades originales.
import StyleDictionary from 'style-dictionary';
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';

const PREFIX = 'mb';
const EXT = 'app.gendy';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const HEADER = `gendy-tokens v${pkg.version} · generado por scripts/build.mjs desde tokens/*.json. No editar a mano.`;

// ───────── utilidades de valores ─────────
const cssName = (path) => `--${PREFIX}-${path.join('-')}`;
const refToVar = (s) => s.replace(/\{([^}]+)\}/g, (_, p) => `var(${cssName(p.split('.'))})`);
const isRef = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v);
const num = (n) => String(n);

function cssColor(c) {
  if (isRef(c)) return refToVar(c);
  const [r, g, b] = c.components.map((x) => Math.round(x * 255));
  if ((c.alpha ?? 1) === 1) return c.hex ?? `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  return `rgb(${r} ${g} ${b} / ${c.alpha})`;
}
const cssDim = (d) => (isRef(d) ? refToVar(d) : d.value === 0 ? '0' : `${num(d.value)}${d.unit}`);
const cssFamily = (list) => list.map((f) => (/[\s\d]/.test(f) && !/^(system-ui|sans-serif|serif|monospace)$/.test(f) ? `'${f}'` : f)).join(', ');
const cssShadow = (v) => (Array.isArray(v) ? v : [v]).map((l) => `${[l.offsetX, l.offsetY, l.blur, l.spread].map(cssDim).join(' ')} ${cssColor(l.color)}`).join(', ');

function cssValue(token) {
  const o = token.original;
  const ext = o.$extensions?.[EXT] ?? {};
  if (ext.css) return refToVar(ext.css);
  const v = o.$value;
  if (isRef(v)) return refToVar(v);
  switch (token.$type) {
    case 'color': return cssColor(v);
    case 'dimension': return cssDim(v);
    case 'duration': return `${v.value}${v.unit}`;
    case 'cubicBezier': return `cubic-bezier(${v.join(', ')})`;
    case 'fontFamily': return cssFamily(v);
    case 'shadow': return cssShadow(v);
    case 'number': case 'fontWeight': return `${v}${ext.cssUnit ?? ''}`;
    default: throw new Error(`Tipo sin formato CSS: ${token.$type} (${token.path.join('.')})`);
  }
}

// color-mix(in srgb, A p%, B): interpolación lineal de los valores sRGB, como el navegador.
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgbToHex = (c) => '#' + c.map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, p) => hexToRgb(a).map((x, i) => x * p + hexToRgb(b)[i] * (1 - p));
const lum = (h) => { const [r, g, b] = hexToRgb(h).map((s) => (s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const pickOn = (bg) => (contrast(bg, '#ffffff') >= contrast(bg, '#2b2522') ? '#ffffff' : '#2b2522'); // igual que pickOnColor de la app

// ───────── formatos ─────────
const tierOf = (t) => (t.filePath.includes('primitive') ? 'primitive' : t.filePath.includes('component') ? 'component' : t.filePath.includes('legacy') ? 'legacy' : 'semantic');
const inCss = (t) => !['typography'].includes(t.$type) && t.path[0] !== 'breakpoint';

StyleDictionary.registerFormat({
  name: 'gendy/css',
  format: ({ dictionary }) => {
    const sections = { primitive: 'Primitivos (solo como fuente de alias)', semantic: 'Semánticos', component: 'Componente', legacy: 'Alias en desuso: nombres anteriores a la taxonomía D7. Se quitan en v2.0.0' };
    const out = [`/* ${HEADER} */`, '', ':root {'];
    for (const [tier, title] of Object.entries(sections)) {
      const list = dictionary.allTokens.filter((t) => tierOf(t) === tier && inCss(t));
      out.push(`  /* ───────── ${title} ───────── */`);
      for (const t of list) {
        const name = tier === 'legacy' ? t.original.$extensions[EXT].cssName : cssName(t.path);
        const desc = tier === 'legacy' ? ` /* ${t.original.$deprecated} */` : t.original.$description ? ` /* ${t.original.$description} */` : '';
        out.push(`  ${name}: ${cssValue(t)};${desc}`);
      }
      out.push('');
    }
    out[out.length - 1] = '}';
    const reduced = dictionary.allTokens.filter((t) => t.original.$extensions?.[EXT]?.reducedMotion);
    out.push('', '@media (prefers-reduced-motion: reduce) {', '  :root {');
    for (const t of reduced) { const r = t.original.$extensions[EXT].reducedMotion; out.push(`    ${cssName(t.path)}: ${r.value}${r.unit};`); }
    out.push('  }', '}', '');
    return out.join('\n');
  },
});

StyleDictionary.registerFormat({
  name: 'gendy/ts-breakpoints',
  format: ({ dictionary }) => {
    const bps = dictionary.allTokens.filter((t) => t.path[0] === 'breakpoint');
    const lines = bps.map((t) => `  /** ${t.original.$description} */\n  ${t.path[1]}: ${t.original.$value.value},`).join('\n');
    return `// ${HEADER}\n\n/** Breakpoints en px. CSS no acepta variables en @media: úsalos desde aquí. */\nexport const BREAKPOINTS = {\n${lines}\n} as const;\n`;
  },
});

const figmaType = { color: 'COLOR', dimension: 'FLOAT', fontWeight: 'FLOAT', fontFamily: 'STRING', number: 'FLOAT' };
const toPx = (d) => d.value * (d.unit === 'rem' ? 16 : 1);
const figmaColor = (hex, a = 1) => { const [r, g, b] = hexToRgb(hex); return { r, g, b, a }; };


StyleDictionary.registerFormat({
  name: 'gendy/figma',
  format: ({ dictionary }) => {
    const byPath = new Map(dictionary.allTokens.map((t) => [t.path.join('.'), t]));
    const hexOf = (t) => (isRef(t.original.$value) ? hexOf(byPath.get(t.original.$value.slice(1, -1))) : t.original.$value.hex ?? rgbToHex(t.original.$value.components));
    const collectionOf = { primitive: 'Primitives', semantic: 'Semantic', component: 'Component' };
    const collections = { Primitives: [], Semantic: [], Component: [] };
    const valueOf = (t) => {
      const o = t.original.$value;
      if (isRef(o)) { const target = byPath.get(o.slice(1, -1)); return { alias: { collection: collectionOf[tierOf(target)], name: target.path.join('/') } }; }
      switch (t.$type) {
        case 'color': return { value: figmaColor(o.hex ?? rgbToHex(o.components), o.alpha ?? 1) };
        case 'dimension': return { value: toPx(o) };
        case 'fontFamily': return { value: o.find((f) => !/Variable|system-ui|sans-serif/.test(f)) ?? o[0] };
        default: return { value: o };
      }
    };
    for (const t of dictionary.allTokens) {
      const tier = tierOf(t);
      if (tier === 'legacy' || !figmaType[t.$type] || ['breakpoint', 'letter-spacing', 'z'].includes(t.path[0])) continue;
      const css = t.original.$extensions?.[EXT]?.css;
      collections[collectionOf[tier]].push({
        name: t.path.join('/'), type: figmaType[t.$type], ...valueOf(t), css: cssName(t.path),
        description: [t.original.$description, css && `En la app: ${css.replace(/\{([^}]+)\}/g, '$1')}`].filter(Boolean).join('. ') || undefined,
      });
    }
    const textStyles = dictionary.allTokens.filter((t) => t.$type === 'typography').map((t) => {
      const v = t.$value; const ext = t.original.$extensions[EXT];
      const lh = toPx(byPath.get(ext.lineHeightToken.slice(1, -1)).original.$value);
      const size = toPx(byPath.get(t.original.$value.fontSize.slice(1, -1)).original.$value);
      const fam = byPath.get(t.original.$value.fontFamily.slice(1, -1)).original.$value;
      return {
        name: t.path.join('/'), description: `Clase ${ext.cssClass} de la app`,
        fontFamily: fam.find((f) => !/Variable|system-ui|sans-serif/.test(f)), fontWeight: Number(v.fontWeight),
        fontSize: size,
        lineHeight: { unit: 'PIXELS', value: lh },
        letterSpacing: { unit: 'PERCENT', value: ext.letterSpacingToken ? byPath.get(ext.letterSpacingToken.slice(1, -1)).original.$value * 100 : 0 },
        variables: { fontSize: `font/size/${t.original.$value.fontSize.slice(1, -1).split('.').pop()}`, lineHeight: ext.lineHeightToken.slice(1, -1).replace(/\./g, '/'), fontWeight: t.original.$value.fontWeight.slice(1, -1).replace(/\./g, '/') },
      };
    });
    const effectStyles = dictionary.allTokens.filter((t) => t.$type === 'shadow').map((t) => ({
      name: t.path.join('/'), description: t.original.$description,
      effects: (Array.isArray(t.original.$value) ? t.original.$value : [t.original.$value]).map((l) => {
        const c = isRef(l.color) ? byPath.get(l.color.slice(1, -1)) : null;
        const color = c ? figmaColor(hexOf(c)) : figmaColor(l.color.hex, l.color.alpha);
        return { type: 'DROP_SHADOW', color, offset: { x: toPx(l.offsetX), y: toPx(l.offsetY) }, radius: toPx(l.blur), spread: toPx(l.spread), ...(c && { colorVariable: c.path.join('/') }) };
      }),
    }));
    return JSON.stringify({ $comment: HEADER, version: pkg.version, collections, textStyles, effectStyles }, null, 2) + '\n';
  },
});

// ───────── build ─────────
StyleDictionary.registerTransform({
  name: 'gendy/name', type: 'name',
  transform: (t) => (t.path[0] === 'legacy' ? t.original.$extensions[EXT].cssName : cssName(t.path)),
});
const transforms = ['gendy/name'];
const sd = new StyleDictionary({
  source: ['tokens/primitive.json', 'tokens/semantic.json', 'tokens/component.json', 'tokens/legacy.json'],
  usesDtcg: true,
  log: { verbosity: 'default', warnings: 'error' },
  platforms: {
    css: { transforms, buildPath: 'dist/css/', files: [{ destination: 'tokens.css', format: 'gendy/css' }] },
    ts: { transforms, buildPath: 'dist/ts/', files: [{ destination: 'breakpoints.ts', format: 'gendy/ts-breakpoints' }] },
    figma: { transforms, buildPath: 'dist/figma/', files: [{ destination: 'tokens.json', format: 'gendy/figma' }] },
  },
});
await sd.buildAllPlatforms();

// Temas de acento: los mismos cálculos que hace la app en tiempo real.
const semantic = JSON.parse(await readFile('tokens/semantic.json', 'utf8'));
const derived = Object.entries(semantic.color.accent).filter(([, t]) => t.$extensions?.[EXT]?.css?.startsWith('color-mix'));
const themes = [];
for (const file of (await readdir('themes/accent')).sort()) {
  const t = JSON.parse(await readFile(`themes/accent/${file}`, 'utf8'));
  const accent = t.color.accent.default.$value.hex;
  const tones = Object.fromEntries(derived.map(([name, tok]) => {
    const [, p, other] = tok.$extensions[EXT].css.match(/\{color\.accent\.default\} (\d+)%, (#[0-9a-f]+)\)/i);
    return [name, rgbToHex(mix(accent, other.toLowerCase(), Number(p) / 100))];
  }));
  themes.push({ name: file.replace('.json', ''), description: t.$description, default: accent, on: pickOn(accent), ...tones });
}
await mkdir('dist/themes', { recursive: true });
await writeFile('dist/themes/accent.json', JSON.stringify({ $comment: HEADER, themes }, null, 2) + '\n');
console.log(`✔︎ dist/themes/accent.json (${themes.length} acentos)`);
