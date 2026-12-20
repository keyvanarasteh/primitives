// ---------------------------------------------------------------------------
// Color math for palette generators — from iQ-iUX `src/lib/global/server/color.ts`
// (lineage: iBone Global). OKLCH → sRGB hex (Björn Ottosson's OKLab matrices),
// WCAG 2.1 contrast, and a deterministic role-based palette generator.
// Pure functions, zero dependencies — same input, same hex (determinism rule).
// ---------------------------------------------------------------------------

export interface Oklch {
  l: number // 0..1 perceived lightness
  c: number // chroma
  h: number // hue in degrees
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

function gammaEncode(v: number): number {
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055
}

function channelToHex(v: number): string {
  return Math.round(clamp01(v) * 255)
    .toString(16)
    .padStart(2, '0')
}

/** OKLCH → sRGB hex. Values outside the sRGB gamut are clamped. */
export function oklchToHex({ l, c, h }: Oklch): string {
  const hr = (h * Math.PI) / 180
  const a = c * Math.cos(hr)
  const b = c * Math.sin(hr)

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = l - 0.0894841775 * a - 1.291485548 * b

  const L = l_ * l_ * l_
  const M = m_ * m_ * m_
  const S = s_ * s_ * s_

  const r = gammaEncode(
    clamp01(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
  )
  const g = gammaEncode(
    clamp01(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
  )
  const bl = gammaEncode(
    clamp01(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  )

  return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(bl)}`
}

/** Canonical oklch() CSS string, deterministically rounded. */
export function oklchStr(l: number, c: number, h: number): string {
  return `oklch(${round(l, 3)} ${round(c, 3)} ${round(h, 1)})`
}

function round(v: number, digits: number): number {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

// ---------------------------------------------------------------------------
// WCAG 2.1 contrast
// ---------------------------------------------------------------------------

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean
  const r = parseInt(full.slice(0, 2), 16) / 255
  const g = parseInt(full.slice(2, 4), 16) / 255
  const b = parseInt(full.slice(4, 6), 16) / 255
  return [r, g, b]
}

function linearize(v: number): number {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}

/** WCAG relative luminance from a hex color. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb01(hex)
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

/** WCAG contrast ratio between two hex colors (1..21). */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex)
  const l2 = relativeLuminance(bgHex)
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

export type WcagLevel = 'AAA' | 'AA' | 'AA Large' | 'Fail'

export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  if (ratio >= 3) return 'AA Large'
  return 'Fail'
}

// ---------------------------------------------------------------------------
// Deterministic role-based palette generator
// ---------------------------------------------------------------------------

export interface PaletteColorDraft {
  name: string
  role: string
  oklch: string
  hex: string
}

export interface ContrastPair {
  fg: string
  bg: string
  ratio: number
  level: WcagLevel
}

export interface GeneratedPalette {
  name: string
  slug: string
  description: string
  mode: 'light' | 'dark'
  colors: PaletteColorDraft[]
  contrast: ContrastPair[]
  tokens: Record<string, string>
  tags: string[]
}

interface RoleSpec {
  name: string
  role: string
  l: number
  c: number
}

const LIGHT_ROLES: RoleSpec[] = [
  { name: 'background', role: 'bg', l: 0.975, c: 0.012 },
  { name: 'surface', role: 'surface', l: 0.945, c: 0.016 },
  { name: 'border', role: 'border', l: 0.86, c: 0.022 },
  { name: 'muted', role: 'muted', l: 0.5, c: 0.024 },
  { name: 'text', role: 'text', l: 0.25, c: 0.022 },
  { name: 'accent', role: 'accent', l: 0.55, c: 0.14 },
  { name: 'on-accent', role: 'on-accent', l: 0.98, c: 0.012 },
]

const DARK_ROLES: RoleSpec[] = [
  { name: 'background', role: 'bg', l: 0.17, c: 0.02 },
  { name: 'surface', role: 'surface', l: 0.215, c: 0.024 },
  { name: 'border', role: 'border', l: 0.3, c: 0.03 },
  { name: 'muted', role: 'muted', l: 0.7, c: 0.026 },
  { name: 'text', role: 'text', l: 0.94, c: 0.02 },
  { name: 'accent', role: 'accent', l: 0.72, c: 0.14 },
  { name: 'on-accent', role: 'on-accent', l: 0.16, c: 0.03 },
]

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export interface GeneratePaletteOptions {
  name: string
  hue: number // 0..360
  chroma?: number // multiplier, default 1
  mode?: 'light' | 'dark'
  description?: string
  tags?: string[]
}

export function generatePalette(opts: GeneratePaletteOptions): GeneratedPalette {
  const hue = ((Math.round(opts.hue) % 360) + 360) % 360
  const cm = Math.min(2, Math.max(0.2, opts.chroma ?? 1))
  const mode = opts.mode ?? 'light'
  const roles = mode === 'dark' ? DARK_ROLES : LIGHT_ROLES

  const colors: PaletteColorDraft[] = roles.map((r) => {
    const isAccentish = r.role === 'accent' || r.role === 'on-accent'
    const c = isAccentish ? r.c * cm : r.c * Math.min(cm, 1.2)
    const l = r.role === 'accent' && mode === 'light' ? Math.min(0.62, r.l + (cm - 1) * 0.05) : r.l
    const ok = oklchStr(l, round(c, 3), hue)
    return { name: r.name, role: r.role, oklch: ok, hex: oklchToHex({ l, c, h: hue }) }
  })

  const hexByName = new Map(colors.map((col) => [col.name, col.hex]))
  const pairDefs: [string, string][] = [
    ['text', 'background'],
    ['text', 'surface'],
    ['muted', 'surface'],
    ['on-accent', 'accent'],
  ]
  const contrast: ContrastPair[] = pairDefs.map(([fg, bg]) => {
    const ratio = contrastRatio(hexByName.get(fg) ?? '#000', hexByName.get(bg) ?? '#fff')
    return { fg, bg, ratio: round(ratio, 2), level: wcagLevel(ratio) }
  })

  const tokens: Record<string, string> = {}
  for (const col of colors) tokens[`--${col.name}`] = col.oklch

  return {
    name: opts.name,
    slug: slugify(opts.name),
    description:
      opts.description ??
      `Generated ${mode} palette on hue ${hue}° — OKLCH roles with precomputed WCAG contrast.`,
    mode,
    colors,
    contrast,
    tokens,
    tags: opts.tags ?? [mode, 'oklch', 'generated'],
  }
}
