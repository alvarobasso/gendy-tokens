# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [semver](https://semver.org/).

## [2.0.0] · 2026-12-12

No visual change: exact parity with 1.1.0 for every name that remains (450 comparisons in 3 modes). The app had already moved all its uses to the new names.

### Removed
- **The 111 deprecated aliases** (`tokens/legacy.json`), names from before the naming taxonomy, such as `--mb-tone-warning`. Use the new name each one pointed to: `--mb-color-status-warning-bg`. The full mapping stays in [`tokens/legacy.json` at v1.1.0](https://github.com/alvarobasso/gendy-tokens/blob/v1.1.0/tokens/legacy.json).
- `dist/ts/breakpoints.ts` and its export `gendy-tokens/breakpoints.ts`, deprecated in 1.1.0. Use `gendy-tokens/breakpoints`.
- The `cssName` key of `$extensions["app.gendy"]`, which only the aliases used.

### Changed
- Font family names are quoted as in the app's original CSS: `'Outfit'` instead of `Outfit`. The browser treats both as the same font.
- `npm run parity` now compares the build with a previous version (`v1.1.0` by default, read from git) instead of the app's `tokens.css`, which the app no longer has. A removed name is only accepted if that version marked it deprecated.

## [1.1.0] · 2026-12-10

No visual change: exact parity with the app, as in 1.0.0.

### Added
- `dist/js/breakpoints.js` and `breakpoints.d.ts`, exported as `gendy-tokens/breakpoints`. Angular does not compile `.ts` files from `node_modules`.
- `npm run build:fix`.

### Changed
- **Computed colors have a single source.** For `color-mix()` tokens (`color.brand.strong` and `color.accent.strong|border|soft|subtle`), the build computes the color from the expression and fails if the stored `$value` does not match. `color.accent.border` had a rounding difference in its components (same hex, `#ceadbb`) and was fixed.
- `shadow.focus` is generated from its `$value`; its duplicated CSS expression was removed.
- Docs, token descriptions, script comments and generated file headers are now in English.

### Deprecated
- `dist/ts/breakpoints.ts` (now `gendy-tokens/breakpoints.ts`). Use `gendy-tokens/breakpoints`.

## [1.0.0] · 2026-12-10

First version: the app's tokens (`gendy/src/styles/tokens.css`, commit `e918bc5`) in DTCG 2025.10 format with the D7 naming taxonomy.

### Added
- 148 tokens transcribed with their exact values: 31 primitive, 107 semantic and 10 component. Exact parity with the app in default, reduced-motion and Teal-accent modes.
- 10 `typography` tokens (text styles, matching the `.mb-text-*` classes).
- `letter-spacing.tight` (−0.01em) and `letter-spacing.wide` (0.02em), hard-coded today in the app's `base.css`.
- `breakpoint.medium` (600 px) and `breakpoint.expanded` (1024 px).
- 8 accent themes (`themes/accent/`) with their computed tones in `dist/themes/accent.json`.
- Outputs: `tokens.css`, `breakpoints.ts`, Figma JSON (3 collections, 10 text styles, 5 shadows).
- `scripts/parity.mjs`: parity check against the app.

### Deprecated
- The 111 names from before the taxonomy (for example `--mb-tone-warning` → `--mb-color-status-warning-bg`) remain in the CSS as `$deprecated` aliases. They are removed in 2.0.0.
