# gendy-tokens

Design tokens de **Gendy** (agenda y reservas para negocios de belleza) en el formato estándar del W3C: **Design Tokens Community Group, versión estable 2025.10**.

Es la fuente única del sistema visual: de aquí salen las variables CSS de la app (Angular), los breakpoints de TypeScript y las variables y estilos de Figma.

```
tokens/*.json  (DTCG 2025.10, se edita a mano)
   │  npm run build  (Style Dictionary 5)
   ├─ dist/css/tokens.css        variables CSS de la app
   ├─ dist/ts/breakpoints.ts     breakpoints para TypeScript
   ├─ dist/figma/tokens.json     variables, estilos de texto y sombras para el plugin de Figma
   └─ dist/themes/accent.json    los 8 acentos por negocio, con sus tonos calculados
```

## Niveles

| Nivel | Archivo | Qué es | Quién lo usa |
|---|---|---|---|
| **Primitivos** | `tokens/primitive.json` | Paleta cruda: `color.neutral.50`, `color.plum.600`, transparencias | Solo los semánticos, como fuente de alias |
| **Semánticos** | `tokens/semantic.json` | Para qué sirve: `color.text.muted`, `color.status.warning.bg`, `space.4`, `typography.body` | Componentes, pantallas y Figma |
| **Componente** | `tokens/component.json` | Medidas propias de un componente: `app-nav.bar-height`, `sheet.width.lg` | Ese componente |
| Alias en desuso | `tokens/legacy.json` | Los nombres anteriores, marcados `$deprecated` | Solo CSS, mientras dura la migración. Se quitan en v2.0.0 |

Más los **temas** en `themes/accent/`: cada negocio elige uno de 8 acentos, y solo cambia `color.accent.default`. El texto encima y los tonos derivados (`strong`, `border`, `soft`, `subtle`) se calculan.

## Nombres

**Regla:** de lo general a lo particular, en el orden categoría · rol · variante · estado.

| Lugar | Forma | Ejemplo |
|---|---|---|
| JSON (DTCG) | grupos anidados | `color` → `status` → `warning` → `bg` |
| CSS | `--mb-` + ruta con guiones | `--mb-color-status-warning-bg` |
| Figma | ruta con `/` | `color/status/warning/bg` |

**Convenciones:**
- `default` se escribe siempre.
- `bg`, `fg` y `border` solo van dentro de un rol con fondo y texto propios (`status`, `inverse`).
- `on` es "texto encima de".
- Las escalas son numéricas (`space.1…16`), de talla (`radius.sm…xl`) o por rol (`font.size.body`).

El prefijo `--mb-` viene del nombre original del proyecto (*my-book*) y se mantuvo a propósito.

## Lo que el formato no expresa y cómo se resolvió

El estándar define la forma de un token, no funciones de CSS. Lo que la app necesita y el formato no tiene va en `$extensions["app.gendy"]`:

| Clave | Para qué |
|---|---|
| `css` | Expresión CSS que la app necesita en vivo: `color-mix()` con el acento del negocio, `env()` del área segura del iPhone, la sombra de foco con alias. El `$value` guarda el resultado calculado, que es lo que usa Figma |
| `reducedMotion` | Valor con `prefers-reduced-motion: reduce` (las duraciones pasan a 0) |
| `cssUnit` | Unidad CSS de un `number` (el espaciado entre letras es en `em`, que el estándar no admite como dimensión) |
| `cssName` | Nombre CSS de un alias en desuso |
| `cssClass`, `lineHeightToken`, `letterSpacingToken` | Relación de cada `typography` con su clase `.mb-text-*` y sus tokens sueltos |

**Interlineado:** en `typography` el estándar lo pide como multiplicador (`1.25`). La app usa rem (`2.5rem`) y así se conserva en CSS, porque en CSS no son equivalentes: un multiplicador se hereda como proporción y un rem como medida fija. Figma usa los px del token `line-height.*`.

## Comandos

```bash
npm install
npm run build     # genera dist/
npm run parity    # compara contra ../gendy/src/styles/tokens.css
npm run check     # build + paridad
```

**Paridad:** `scripts/parity.mjs` carga en Chromium el `tokens.css` de la app y el generado, y compara el valor que **resuelve el navegador** para cada variable. Lo hace en tres modos: normal, movimiento reducido y acento Teal aplicado en tiempo real. Para cada variable de la app revisa que coincidan el nombre viejo de la app, el alias viejo generado y el nombre nuevo generado. Si una sola no coincide, falla. Para el navegador: `npx playwright install chromium`.

## Cómo lo usa la app

Mientras dure la migración, el CSS generado trae los **nombres nuevos y los viejos** (como alias), así que la app funciona igual con cualquiera de los dos.

Hay una excepción: `AccentThemeService` (y el decorador de acento de Storybook) tienen que escribir los nombres nuevos, `--mb-color-accent-default` y `--mb-color-accent-on`. Los tonos derivados se calculan a partir de ellos, así que, si se escribe el nombre viejo, solo cambia el color base y no sus tonos.

## Versiones

[Semver](https://semver.org/lang/es/):
- **mayor:** se quita o renombra un token (rompe a quien lo usa);
- **menor:** tokens nuevos o un cambio de valor (cambia cómo se ve; va en el CHANGELOG con antes y después);
- **parche:** descripciones, documentación o build sin cambio de salida.

Ver [CHANGELOG.md](CHANGELOG.md).
