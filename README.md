# gendy-tokens

Design tokens for **Gendy**, a booking and scheduling app for beauty businesses, written in the W3C standard format: **Design Tokens Community Group (DTCG), stable version 2025.10**.

This repo is the single source of the visual system. The app's CSS custom properties, its breakpoints, and the Figma variables and styles are all generated from it.

```
tokens/*.json  (DTCG 2025.10, edited by hand)
   │  npm run build  (Style Dictionary 5)
   ├─ dist/css/tokens.css          CSS custom properties for the app
   ├─ dist/js/breakpoints.js       breakpoints for JavaScript (+ .d.ts types)
   ├─ dist/figma/tokens.json       variables, text styles and shadows for the Figma plugin
   └─ dist/themes/accent.json      the 8 per-business accents with their computed tones
```

## Tiers

| Tier | File | What it holds | Used by |
|---|---|---|---|
| **Primitive** | `tokens/primitive.json` | Raw palette: `color.neutral.50`, `color.plum.600`, alpha colors | Semantic tokens only, as alias sources |
| **Semantic** | `tokens/semantic.json` | What a value is for: `color.text.muted`, `color.status.warning.bg`, `space.4`, `typography.body` | Components, screens and Figma |
| **Component** | `tokens/component.json` | Sizes owned by one component: `app-nav.bar-height`, `sheet.width.lg` | That component |

Semantic tokens are aliases: `color.background.page` holds `{color.neutral.50}`, and the actual color lives once, in `primitive.json`.

**Themes** live in `themes/accent/`: each business picks one of 8 accents, and only `color.accent.default` changes. The text color on top and the derived tones (`strong`, `border`, `soft`, `subtle`) are computed.

## Naming

**Rule:** from general to specific, in the order category · role · variant · state.

| Where | Shape | Example |
|---|---|---|
| JSON (DTCG) | nested groups | `color` → `status` → `warning` → `bg` |
| CSS | `--mb-` + path with hyphens | `--mb-color-status-warning-bg` |
| Figma | path with `/` | `color/status/warning/bg` |

**Conventions:**
- `default` is always written out.
- `bg`, `fg` and `border` only appear inside a role that has its own background and text (`status`, `inverse`).
- `on` means "text on top of".
- Scales are numeric (`space.1…16`), t-shirt sizes (`radius.sm…xl`) or by role (`font.size.body`).

The `--mb-` prefix comes from the project's original name (*my-book*) and was kept on purpose.

## Beyond the standard

DTCG describes token values; it has no CSS functions. What the app needs and the format cannot express lives in `$extensions["app.gendy"]`. Tools that do not know this namespace (Figma importers, Tokens Studio) ignore it and read the plain `$value`.

| Key | Purpose |
|---|---|
| `css` | A CSS expression the app needs live: `color-mix()` with the business accent, `env()` for the iPhone safe area |
| `reducedMotion` | Value under `prefers-reduced-motion: reduce` (durations drop to 0) |
| `cssUnit` | CSS unit for a `number` token. Letter spacing is in `em`, which a DTCG dimension does not allow |
| `cssClass`, `lineHeightToken`, `letterSpacingToken` | Link each `typography` token to its `.mb-text-*` class and to its standalone tokens |

**Computed colors have one source.** For a `color-mix()` token, the expression is the source. The build computes the color from it and fails if the stored `$value` does not match; `npm run build:fix` rewrites it.

## Commands

```bash
npm install
npm run build       # generate dist/ (and check computed colors)
npm run build:fix   # rewrite out-of-sync computed colors, then build
npm run parity      # compare with the previous version (v2.1.0)
npm run check       # build + parity
```

**Parity** (`scripts/parity.mjs`) loads a reference version and the generated CSS in Chromium, and compares the value the **browser resolves** for every custom property they share. It runs in three modes: default, reduced motion, and the Teal accent applied at runtime. A name missing from the build is only allowed if the reference marked it deprecated. The reference is the previous release, read from git (today `v2.1.0`). The chain goes back to `v1.1.0`, which matched the app's own `tokens.css` exactly before the app moved to this package. Quoted and unquoted font names count as the same font. Needs a browser: `npx playwright install chromium`.

Before a release that should not change how things look, run `npm run check`. A release that does change values names them with `--expect=<name>,…`: they must differ, any other difference still fails, and the before and after go to the CHANGELOG.

## Using it in the app

```css
@import 'gendy-tokens/tokens.css';
```

```ts
import { BREAKPOINTS } from 'gendy-tokens/breakpoints';
```

**Runtime theming:** the code that sets the business accent writes `--mb-color-accent-default` and `--mb-color-accent-on`. The derived tones (`strong`, `border`, `soft`, `subtle`) are computed from them in CSS.

The names from before the current naming (for example `--mb-tone-warning`) were removed in 2.0.0. The CHANGELOG for 1.0.0 explains them, and the [taxonomy mapping](https://github.com/alvarobasso/gendy-tokens/blob/v1.1.0/tokens/legacy.json) is kept in the v1.1.0 tag.

## Versioning

[Semver](https://semver.org/):
- **major:** a token is removed or renamed (breaks consumers);
- **minor:** new tokens, a new output, or a value change (changes how things look; listed in the CHANGELOG with before and after);
- **patch:** descriptions, docs or build changes with identical output.

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) for the tokens, scripts and generated files. The license does not cover the Gendy name or logo.
