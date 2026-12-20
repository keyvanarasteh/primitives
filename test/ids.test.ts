import { describe, expect, it } from "vitest";
import { publicId, uuid7 } from "../src/index.ts";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("uuid7", () => {
  it("produces RFC-shaped version-7 uuids", () => {
    for (let i = 0; i < 50; i++) expect(uuid7()).toMatch(UUID_RE);
  });

  it("embeds the given timestamp in the first 48 bits", () => {
    const now = 1766100000000; // 2026-12-19-ish
    const hex = uuid7(now).replace(/-/g, "");
    const ts = parseInt(hex.slice(0, 12), 16);
    expect(ts).toBe(now);
  });

  it("sorts lexicographically in time order (two injected clocks)", () => {
    const a = uuid7(1000);
    const b = uuid7(2000);
    expect(a < b).toBe(true);
  });

  it("is unique across a batch", () => {
    const ids = new Set(Array.from({ length: 500 }, () => uuid7()));
    expect(ids.size).toBe(500);
  });
});

describe("publicId", () => {
  it("prefixes and matches the requested length", () => {
    const id = publicId("usr");
    expect(id.startsWith("usr_")).toBe(true);
    expect(id).toHaveLength(4 + 12);
  });

  it("honors a custom length", () => {
    expect(publicId("itm", 8)).toMatch(/^itm_[a-z\d]{8}$/);
  });

  it("uses the lookalike-free alphabet", () => {
    for (let i = 0; i < 100; i++) {
      const body = publicId("x").slice(2);
      expect(body).toMatch(/^[abcdefghijkmnpqrstuvwxyz0-9]+$/); // no 'l', 'o', digits are fine
      expect(body).not.toMatch(/[lo]/);
    }
  });

  it("is unique across a batch", () => {
    const ids = new Set(Array.from({ length: 300 }, () => publicId("k", 16)));
    expect(ids.size).toBe(300);
  });
});
