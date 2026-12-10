# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); versiones con [semver](https://semver.org/lang/es/).

## [1.0.0] · 2026-12-10

Primera versión: los tokens de la app (`gendy/src/styles/tokens.css`, commit `e918bc5`) pasan a formato DTCG 2025.10 con la taxonomía de nombres D7.

### Agregado
- 148 tokens transcritos con su valor exacto: 31 primitivos, 107 semánticos y 10 de componente. La paridad contra la app es exacta en los modos normal, movimiento reducido y acento Teal.
- 10 tokens `typography` (los estilos de texto, equivalentes a las clases `.mb-text-*`).
- `letter-spacing.tight` (−0.01em) y `letter-spacing.wide` (0.02em), que hoy están escritos a mano en `base.css`.
- `breakpoint.medium` (600 px) y `breakpoint.expanded` (1024 px), solo para TypeScript.
- 8 temas de acento (`themes/accent/`) con sus tonos calculados en `dist/themes/accent.json`.
- Salidas: `tokens.css`, `breakpoints.ts`, JSON para Figma (3 colecciones, 10 estilos de texto y 5 sombras).
- `scripts/parity.mjs`: chequeo de paridad contra la app.

### En desuso
- Los 111 nombres anteriores a la taxonomía (por ejemplo `--mb-tone-warning` → `--mb-color-status-warning-bg`) siguen en el CSS como alias marcados `$deprecated`. Se quitan en 2.0.0.
