import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALWAYS, CHANCE, COSTS, DAYS, check, lights, order, plan, safe, samples, total } from "../../src/domain/clinic.js";

const at = (/** @type {string} */ h) => new Date(`2027-01-05T${h}:00+05:30`);
it("lights exactly as many lamps as there were births, each one once", () => { for (const n of Object.values(CHANCE)) expect(new Set(lights(n)).size).toBe(n); expect(lights(38)).toEqual(lights(38)); });
it("adds costs honestly", () => { expect(total([])).toEqual({ from: 0, to: 0 }); expect(total(ALWAYS)).toEqual({ from: 174000, to: 263000 }); for (const c of Object.values(COSTS)) expect(c.to).toBeGreaterThan(c.from); });
it("plans every day, across a change of month", () => { const p = plan(new Date(2027, 0, 25)); expect(p).toHaveLength(33); expect(p.filter((x) => x.k)).toHaveLength(DAYS.length); expect(p[13].k).toBe("egg"); expect(p[13].date.getDate()).toBe(7); });
it("never says call when the person said not to", () => {
  const [wa, am] = samples(+at("10:00"));
  expect(safe(am, at("10:00"))).toBe(true);
  expect(safe(am, at("12:00"))).toBe(false);
  expect(safe(am, at("20:00"))).toBe(false);
  expect(safe(wa, at("23:00"))).toBe(true);
});
it("puts whoever can be reached now first, and finished ones last", () => { const L = order(samples(+at("17:00")), at("17:00")); expect(L.map((a) => a.id)).toEqual(["s3", "s1", "s2", "s4"]); });
it("accepts Indian mobile numbers written in the usual ways", () => { for (const n of ["98000 00001", "+91 98000 00001", "09800000001"]) expect(check({ q: "What should we bring?", num: n })).toEqual({}); expect(check({ q: "", num: "123" })).toEqual({ q: true, num: true }); });
it("has every phrase in both languages, and no promise of success or hint of choosing a sex", () => {
  const W = JSON.parse(readFileSync("src/data/words.json", "utf8"));
  for (const [k, w] of Object.entries(W)) {
    expect(w.en && w.hi, k).toBeTruthy();
    if (k !== "lang") expect(/[ऀ-ॿ]/.test(w.hi), k).toBe(true);
    expect(w.en, k).not.toMatch(/guarantee|100% success|baby boy|baby girl|\bsons?\b/i);
    expect((w.en.match(/\{\w+\}/g) ?? []).sort(), k).toEqual((w.hi.match(/\{\w+\}/g) ?? []).sort());
  }
});
