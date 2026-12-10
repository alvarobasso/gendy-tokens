# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [semver](https://semver.org/).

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
