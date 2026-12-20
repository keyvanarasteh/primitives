# Public npm / Bun Plan: `@tgstack/primitives`

- **Source**: `packages/primitives`
- **Tier**: 1 (Best standalone candidate)
- **Internal dependencies**: None

## Why publish
Pure-TypeScript primitives: UUIDv7 / opaque IDs and OKLCH→sRGB color math with WCAG contrast calculations.

## Publish checklist
- [ ] Write a dedicated `packages/primitives/README.md` documenting ID and color/WCAG APIs.
- [ ] Add `license` (`Apache-2.0`), `keywords`, and `homepage` in `tools/publish-prep.mjs`.
- [ ] Emit `dist/*.js` + `dist/*.d.ts` for Node/tsc compatibility alongside Bun.
- [ ] Set `publishConfig: { "registry": "https://registry.npmjs.org", "access": "public" }`.
- [ ] Verify `bun add` and `npm publish --dry-run`.
