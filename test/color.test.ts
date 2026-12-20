// Goldens derived from an independent forward+inverse round-trip against
// Björn Ottosson's published matrices (scratch script, 2026-12-19):
//   #ff8000 -> oklch(0.7319 0.1858 52.98) -> #ff8000 (exact)
//   #0000ff -> oklch(0.4520 0.3132 264.05) -> #0000ff (exact)
//   #dc2626 -> oklch(0.5771 0.2152 27.33)  -> #dc2626 (exact)
import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  generatePalette,
  oklchStr,
  oklchToHex,
  relativeLuminance,
  slugify,
  wcagLevel,
} from "../src/index.ts";

describe("oklchToHex", () => {
  it("maps the achromatic axis exactly", () => {
    expect(oklchToHex({ l: 1, c: 0, h: 0 })).toBe("#ffffff");
    expect(oklchToHex({ l: 0, c: 0, h: 0 })).toBe("#000000");
  });

  it("matches Ottosson round-trip goldens", () => {
    expect(oklchToHex({ l: 0.7319, c: 0.1858, h: 52.98 })).toBe("#ff8000");
    expect(oklchToHex({ l: 0.452, c: 0.3132, h: 264.05 })).toBe("#0000ff");
    expect(oklchToHex({ l: 0.5771, c: 0.2152, h: 27.33 })).toBe("#dc2626");
  });

  it("is deterministic and clamps out-of-gamut values", () => {
    const a = oklchToHex({ l: 0.5, c: 0.4, h: 30 });
    expect(oklchToHex({ l: 0.5, c: 0.4, h: 30 })).toBe(a); // same input, same hex
    expect(oklchToHex({ l: 2, c: 1, h: 0 })).toMatch(/^#[0-9a-f]{6}$/); // clamped, valid
  });
});

describe("oklchStr", () => {
  it("rounds deterministically (3/3/1 digits)", () => {
    expect(oklchStr(0.123456, 0.012345, 12.34)).toBe("oklch(0.123 0.012 12.3)");
  });
});

describe("WCAG contrast", () => {
  it("relative luminance of black is 0, of white is 1", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
  });

  it("known ratios", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 2);
    expect(contrastRatio("#ffffff", "#767676")).toBeCloseTo(4.542, 2); // just over AA
    expect(contrastRatio("#ffffff", "#777777")).toBeCloseTo(4.478, 2); // just under AA
  });

  it("is symmetric and order-free", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBe(contrastRatio("#000000", "#ffffff"));
  });

  it("accepts shorthand hex", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 2);
  });

  it("classifies levels", () => {
    expect(wcagLevel(7)).toBe("AAA");
    expect(wcagLevel(4.5)).toBe("AA");
    expect(wcagLevel(3)).toBe("AA Large");
    expect(wcagLevel(2.9)).toBe("Fail");
  });
});

describe("generatePalette", () => {
  it("produces all roles with matching tokens and valid hex", () => {
    const p = generatePalette({ name: "Brand Teal", hue: 180 });
    expect(p.slug).toBe("brand-teal");
    expect(p.colors.map((c) => c.name)).toEqual([
      "background", "surface", "border", "muted", "text", "accent", "on-accent",
    ]);
    for (const c of p.colors) expect(c.hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(Object.keys(p.tokens)).toEqual(p.colors.map((c) => `--${c.name}`));
    expect(p.mode).toBe("light");
  });

  it("dark mode flips the lightness axis", () => {
    const light = generatePalette({ name: "x", hue: 200 });
    const dark = generatePalette({ name: "x", hue: 200, mode: "dark" });
    const bgL = (p: typeof light) => p.colors.find((c) => c.name === "background")!.hex;
    expect(relativeLuminance(bgL(dark))).toBeLessThan(relativeLuminance(bgL(light)));
  });

  it("text stays readable on its background (the point of the contrast step)", () => {
    for (const hue of [0, 90, 180, 270, 350]) {
      const p = generatePalette({ name: `h${hue}`, hue });
      const textBg = p.contrast.find((c) => c.fg === "text" && c.bg === "background")!;
      expect(textBg.ratio).toBeGreaterThanOrEqual(4.5);
      expect(["AA", "AAA"]).toContain(textBg.level);
    }
  });

  it("normalizes hue and clamps chroma multiplier", () => {
    const a = generatePalette({ name: "x", hue: 420, chroma: 99 });
    const b = generatePalette({ name: "x", hue: 60, chroma: 2 });
    expect(a.colors.map((c) => c.hex)).toEqual(b.colors.map((c) => c.hex));
  });
});

describe("slugify", () => {
  it("lowercases, replaces runs of junk, trims dashes", () => {
    expect(slugify("  Brand -- Teal! ")).toBe("brand-teal");
    expect(slugify("Çığlık")).toBe("l-k"); // non a-z0-9 collapses to dashes (documents current behavior)
  });
});
