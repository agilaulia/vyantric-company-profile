import { describe, expect, it } from "vitest";
import { SlidingWindowLimiter, getClientIp } from "@/server/lib/rate-limit";
import { hasValidApiKey, safeEqual } from "@/server/lib/auth";
import { referenceCodeSchema } from "@/server/validators/query.validator";

describe("SlidingWindowLimiter", () => {
  it("allows up to the limit then blocks", () => {
    const l = new SlidingWindowLimiter(3, 60_000);
    const t = 1_000_000;
    expect(l.check("ip", t).allowed).toBe(true);
    expect(l.check("ip", t + 1).allowed).toBe(true);
    const third = l.check("ip", t + 2);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);
    const blocked = l.check("ip", t + 3);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("frees capacity once the window slides past old hits", () => {
    const l = new SlidingWindowLimiter(1, 1_000);
    expect(l.check("ip", 0).allowed).toBe(true);
    expect(l.check("ip", 500).allowed).toBe(false);
    expect(l.check("ip", 1_001).allowed).toBe(true);
  });

  it("tracks keys independently", () => {
    const l = new SlidingWindowLimiter(1, 60_000);
    expect(l.check("a", 0).allowed).toBe(true);
    expect(l.check("b", 0).allowed).toBe(true);
    expect(l.check("a", 1).allowed).toBe(false);
  });
});

describe("getClientIp", () => {
  it("prefers the first x-forwarded-for entry", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
  });
  it("falls back to x-real-ip then unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("api key auth", () => {
  it("safeEqual compares correctly regardless of length", () => {
    expect(safeEqual("secret", "secret")).toBe(true);
    expect(safeEqual("secret", "secreT")).toBe(false);
    expect(safeEqual("short", "a-much-longer-value")).toBe(false);
  });

  it("accepts only the configured key", () => {
    expect(hasValidApiKey(new Headers({ "x-api-key": "k" }), "k")).toBe(true);
    expect(hasValidApiKey(new Headers({ "x-api-key": "wrong" }), "k")).toBe(false);
  });

  it("rejects when the header or the server key is missing", () => {
    expect(hasValidApiKey(new Headers(), "k")).toBe(false);
    expect(hasValidApiKey(new Headers({ "x-api-key": "k" }), "")).toBe(false);
    expect(hasValidApiKey(new Headers({ "x-api-key": "k" }), undefined)).toBe(false);
  });
});

describe("referenceCodeSchema", () => {
  it("normalises case and accepts valid codes", () => {
    expect(referenceCodeSchema.parse(" vyn-cra-2026-0007 ")).toBe("VYN-CRA-2026-0007");
  });
  it("rejects malformed codes", () => {
    expect(referenceCodeSchema.safeParse("VYN-2026-7").success).toBe(false);
    expect(referenceCodeSchema.safeParse("'; DROP TABLE--").success).toBe(false);
  });
});
