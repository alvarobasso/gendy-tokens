# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [semver](https://semver.org/).

## [2.14.0] · 2026-12-29

No visual change: exact parity with 2.13.0; the token for the last component, the actions behind an appointment.

### Added
- **`swipe.action`** (76 px): the width of an action, written by hand until now.

### Changed
- `npm run parity` compares with `v2.13.0`.

## [2.13.0] · 2026-12-28

No visual change: exact parity with 2.12.0; tokens for the fifth pair of the fourth batch of components (month calendar and file picker).

### Added
- **`file-picker.preview.wide`** (56 px) and **`square`** (80 px): the square with the image or the icon of the chosen file.
- **`day-picker.day`** (56 px): the width of a day in the strip, written by hand until now.

### Changed
- `npm run parity` compares with `v2.12.0`.

## [2.12.0] · 2026-12-27

No visual change: exact parity with 2.11.0; tokens for the third pair of the fourth batch of components (appointment card and time block).

### Added
- **`appointment-card.stub`** (124 px) and **`appointment-card.notch`** (14 px): the stub of the ticket and its two notches.
- **`appointment-card.height.default`** (98 px) and **`date`** (114 px): the height of the stub, the shortest a card can be. In CSS it comes out by itself; Figma needs it, because there a layer that fills the height does not push its parent.

### Changed
- `npm run parity` compares with `v2.11.0`.

## [2.11.0] · 2026-12-25

No visual change: exact parity with 2.10.0; tokens for the first pair of the fourth batch of components (service card and summary bar).

### Added
- **`typography.body-sm-medium`** (14/20 medium): the duration and the price of a service. Class `.mb-text-body-sm-medium` in the app.
- **`counter.size`** (24 px): how many services were chosen, on a category and on the summary bar.

### Changed
- `npm run parity` compares with `v2.10.0`.

## [2.10.0] · 2026-12-23

No visual change: exact parity with 2.9.0; tokens for the third batch of components (page header, list item, detail list, alert, toast, sheet, dialog, page actions and app nav).

### Added
- **`shadow.glass`**: the bottom bar. The first shadow list with an inset one; in Figma its style also has the blur of what is behind (`$extensions["app.gendy"].backdropBlurToken`), at twice the CSS value.
- **`typography.body-sm-bold`** (14/20 bold): the title of an alert, the action of a toast.
- **`color.alpha.light-70`**, **`opacity.muted`** (0.8) and **`layout.bar-max`** (448 px).
- Component tokens: **`app-nav.bar.bg|border|blur`**, **`app-nav.badge`**, **`app-nav.action`**, **`alert.icon-offset`** and **`list-item.min-height`**.

### Changed
- `npm run parity` compares with `v2.9.0`.

## [2.9.0] · 2026-12-22

No visual change: exact parity with 2.8.0; tokens for the second batch of components (field, checkbox, switch, segmented control, choice group and quantity stepper).

### Added
- **`space.0-5`** (2 px) and **`space.3-5`** (14 px). Both were written by hand in the app.
- **`radius.xs`** (4 px): the checkbox.
- **`opacity.disabled`** (0.5): the switch.
- **`typography.hint-medium`** (13/18 medium): the error of a field. **`typography.caption-bold`** (12/16 bold): counters.
- Component tokens: **`field.height-multiline`**, **`checkbox.size`**, **`switch.track.width|height`**, **`switch.thumb`**, **`segmented-control.count`**, **`choice.card-height`**, **`choice.check`**, **`quantity-stepper.button`** and **`quantity-stepper.value-width`**.

### Changed
- `npm run parity` compares with `v2.8.0`.

## [2.8.0] · 2026-12-22

No visual change: exact parity with 2.7.0; tokens for the first batch of components (avatar, back link, card, section, icon tile, logo, progress steps, appointment time and skeleton).

### Added
- **`typography.body-bold`** (16/24 bold): the title of a card. Class `.mb-text-body-bold` in the app.
- **`typography.title-display`** (Outfit 20/28 semibold): the date of an appointment and the name of the business. Class `.mb-text-title-display` in the app.
- **`color.brand.on`**: what is drawn on `color.brand.default` (the g of the logo).
- Component tokens: **`avatar.size.md|lg`**, **`avatar.palette.*`** (7 pairs of `bg` and `fg`), **`logo.height.sm|md|lg`**, **`skeleton.height.text|title|card|panel`** and **`skeleton.width.badge`**. They were written by hand in the app.

### Changed
- `npm run parity` compares with `v2.7.0`.

## [2.7.0] · 2026-12-19

No visual change: exact parity with 2.6.0 (516 comparisons in 3 modes); 1 token and 1 text style added, for the Button component.

### Added
- **`typography.body-sm-strong`**: `body-sm` (14/20) in semibold. Class `.mb-text-body-sm-strong` in the app. The label of the small button uses it; the label of the medium one uses `body-strong`.
- **`button.disabled.bg`**, component token, an alias of `color.border.default`: the background of a disabled button. It has its own name so a background does not take a border token.

### Changed
- `npm run parity` compares with `v2.6.0`.

## [2.6.0] · 2026-12-19

No visual change: exact parity with 2.5.0 (513 comparisons in 3 modes); 1 token and 1 text style added, for the Empty state component.

### Added
- **`typography.body-strong`**: `body` (16/24) in semibold. Class `.mb-text-body-strong` in the app. The title of the empty state uses it, and so does other text that the components set in body size and semibold.
- **`empty-state.text-max`** (352 px), component token: the longest line of the empty state's description.

### Changed
- `npm run parity` compares with `v2.5.0`.

## [2.5.0] · 2026-12-19

No visual change: exact parity with 2.4.0 (501 comparisons in 3 modes); 4 tokens and 1 text style added, for the Badge component.

### Added
- **`space.1-5` (6 px) and `space.2-5` (10 px)**, off the 4 px scale on purpose (decision D6: an in-between step for a value that repeats). 6 px is the gap between an icon and its text in badges, alerts and fields; 10 px is the side padding of small pieces.
- **`typography.label-sm`**: like `label` (semibold, letter spacing `wide`), at the caption size (12/16). Class `.mb-text-label-sm` in the app. The small badge uses it.
- **`badge.height.md` (28 px) and `badge.height.sm` (24 px)**, component tokens.

### Changed
- `npm run parity` compares with `v2.4.0`.

## [2.4.0] · 2026-12-18

No visual change: exact parity with 2.3.0 (468 comparisons in 3 modes); 11 tokens added.

### Added
- **`size.icon.xs` … `4xl`** (14, 16, 18, 20, 22, 24, 32 and 36 px): the sizes the app gives `mb-icon`, so the Icon component in Figma binds each size variant to a token. `lg` (20) is the default of `mb-icon`.
- **`stroke.icon.light`, `regular` and `bold`** (1.6, 2 and 2.4): the stroke width of the icons, measured on their 24 × 24 grid like SVG `stroke-width`. On screen it scales with the icon (size × stroke ÷ 24 px), which the Figma plugin computes for each size. Today the app also uses 2.2 and 2.6; moving them to these three is a separate, visual step in the app.

### Changed
- `npm run parity` compares with `v2.3.0`.

## [2.3.0] · 2026-12-18

No visual change: exact parity with 2.2.0 (468 comparisons in 3 modes).

### Changed
- **`app-nav.bar-gap` is an alias of `space.3`** in the token (`"$value": "{space.3}"`), so the Figma output makes it a real alias of `space/3` instead of a typed 12. The CSS keeps its expression with the iPhone safe area (`max(…, calc(env(safe-area-inset-bottom, 0px) - …))`).
- `npm run parity` compares with `v2.2.0`.

## [2.2.0] · 2026-12-14

No visual change: the CSS output is the same as in 2.1.0.

### Added
- **Text styles in the Figma output name their font family variable:** `variables.fontFamily` (`font/family/display` or `font/family/body`), next to `fontSize`, `lineHeight` and `fontWeight`. The Figma plugin binds it, so a text style no longer has the family typed in by hand.
- MIT license (`LICENSE`, and `license` in `package.json`).

### Changed
- `npm run parity` compares with `v2.1.0`.

## [2.1.0] · 2026-12-13

First release with design decisions (step 8 of the refactor). One value changes on purpose; everything else keeps exact parity with 2.0.0 (450 comparisons in 3 modes).

### Changed
- **`color.surface.disabled`** now points to `color.neutral.100` (`#f2efec`), the same as `color.surface.muted`. Before: `color.neutral.75` (`#f7f4f1`), which was almost the page background (ΔE 0.6 against `neutral.50`). Closed days in the day picker and taken time slots now read as disabled at a glance.

### Added
- **A border for every status tone:** `color.status.success.border`, `info.border`, `neutral.border` and `accent.border`, so the 6 tones have the same shape (`bg`, `border`, `fg`). No component uses them yet.
- `color.green.100` (`#b9e2c7`) and `color.blue.100` (`#c5d7f5`), the sources of the success and info borders. `green.200` and `blue.200` were much stronger than `amber.200` and `red.200`; with the new steps, the 5 borders have a similar contrast against their background (1.24 to 1.34:1). The neutral border uses `neutral.300`, and the accent border reuses `color.accent.border`.
- `npm run parity` accepts `--expect=<name>` for values a release changes on purpose: they must differ, and their before and after are printed.
- Token descriptions in the CSS also show `$deprecated` notes.

### Deprecated
- `color.neutral.75`. Nothing uses it any more. Use `color.neutral.100`. Removed in 3.0.0. It is left out of the Figma output.

### Kept on purpose
- `color.status.neutral.fg` stays at `neutral.700`, even though it is close to `neutral.600` (`text.muted`): every status tone uses its 700 step for text. Now documented in its description.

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
