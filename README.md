<p align="center">
  <img src="assets/cover.png" alt="@tgstack/primitives" width="100%" />
</p>
<!-- COVER_IMAGE_PROMPT: Apple-style minimalist product hero cover (16:9, 1600x900) on a clean #F5F5F7 off-white background: centered bold tight-tracked SF Pro sans-serif title "@tgstack/primitives" in #1D1D1F with subtle #86868B subtitle "UUIDv7 IDs and OKLCH color math", and below it a minimalist vector overlapping color-wheel arc and precision geometric cube in #0071E3 Apple blue and #D2D2D7 hairlines, generous whitespace -->

# @tgstack/primitives

[![PR checks](https://github.com/keyvanarasteh/primitives/actions/workflows/pr.yml/badge.svg)](https://github.com/keyvanarasteh/primitives/actions/workflows/pr.yml)
[![Publish](https://github.com/keyvanarasteh/primitives/actions/workflows/publish.yml/badge.svg)](https://github.com/keyvanarasteh/primitives/actions/workflows/publish.yml)
[![npm](https://img.shields.io/npm/v/@tgstack/primitives.svg)](https://www.npmjs.com/package/@tgstack/primitives)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/github/stars/keyvanarasteh/primitives?style=flat)](https://github.com/keyvanarasteh/primitives)

Pure-TS primitives: time-ordered UUIDv7 / opaque IDs and OKLCH-to-sRGB color math with WCAG contrast calculations.

## Why

Time-sortable UUIDv7 identifiers and perceptually uniform OKLCH color/WCAG contrast helpers are tiny building blocks that shouldn’t require heavy npm dependency trees. @tgstack/primitives implements both in pure TypeScript.

## Install

```bash
bun add @tgstack/primitives
# or
npm install @tgstack/primitives
```

## Abilities

| Module / Feature | Description |
| --- | --- |
| `UUIDv7 & Opaque IDs` | Monotonic time-ordered UUIDv7 and URL-safe public IDs |
| `OKLCH -> sRGB` | Accurate gamut-mapped OKLCH to sRGB color conversion |
| `WCAG Contrast` | Relative luminance and WCAG AA/AAA contrast ratio checks |

## Development

```bash
bun install
bun run typecheck
bun run test
bun run build
```

## Publishing

```bash
npm login
npm publish --access public
```

Or trigger the **Publish Package** GitHub Actions workflow (`.github/workflows/publish.yml`) with npm Trusted Publishing (OIDC) or `NPM_TOKEN`.

## License

Apache-2.0 License. See [LICENSE](LICENSE).
