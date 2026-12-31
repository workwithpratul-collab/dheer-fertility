import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALWAYS, CHANCE, COSTS, DAYS, QS, check, days, join, lights, order, pack, plan, safe, samples, total, unpack } from "../../src/domain/clinic.js";

const at = (/** @type {string} */ h) => new Date(`2027-01-05T${h}:00+05:30`);
it("blooms exactly as many flowers as there were births, each one once", () => { for (const n of Object.values(CHANCE)) expect(new Set(lights(n)).size).toBe(n); expect(lights(35)).toEqual(lights(35)); });
it("adds costs honestly", () => { expect(total([])).toEqual({ from: 0, to: 0 }); expect(total(ALWAYS)).toEqual({ from: 174000, to: 263000 }); for (const c of Object.values(COSTS)) expect(c.to).toBeGreaterThan(c.from); });
it("plans every day, across a change of month", () => { const p = plan(new Date(2027, 0, 25)); expect(p.filter((x) => x.k)).toHaveLength(DAYS.length); expect(p[13].k).toBe("egg"); expect(p[13].date.getDate()).toBe(7); });
it("keeps eggs and transfers on their day, and moves every other visit off a Sunday", () => {
  for (let i = 0; i < 28; i++) {
    const p = plan(new Date(2027, 1, 1 + i)), on = p.filter((x) => x.k);
    expect(on.map((x) => x.k), String(i)).toEqual(DAYS.map((d) => d.k));
    for (const x of on) if (x.date.getDay() === 0) expect(["egg", "move"]).toContain(x.k);
    expect(p[13].k).toBe("egg");
  }
});
it("offers days to come, never today and never a Sunday", () => { const D = days(new Date(2027, 0, 1)); expect(D).toHaveLength(6); expect(D[0].getDate()).toBe(2); expect(D.every((d) => d.getDay() !== 0)).toBe(true); });
it("carries worries in a link and back", () => { for (let i = 0; i < 64; i++) { const L = QS.filter((_, k) => i & (1 << k)); expect(unpack(pack(L))).toEqual(L); } expect(unpack("9<x>")).toEqual([]); expect(unpack(null)).toEqual([]); });
it("joins two people without saying who picked what", () => { const a = ["cost", "us"], b = ["cost", "know"]; expect(join(a, b)).toEqual({ both: ["cost"], one: ["us", "know"] }); expect(join(a, b)).toEqual(join(b, a)); });
it("never says call when the person said not to", () => {
  const [wa, am] = samples(+at("10:00"));
  expect(safe(am, at("10:00"))).toBe(true);
  expect(safe(am, at("12:00"))).toBe(false);
  expect(safe(am, at("20:00"))).toBe(false);
  expect(safe(wa, at("23:00"))).toBe(true);
});
it("puts whoever can be reached now first, and finished ones last", () => { const L = order(samples(+at("17:00")), at("17:00")); expect(L.map((a) => a.id)).toEqual(["s3", "s1", "s2", "s4"]); });
it("accepts Indian mobile numbers written in the usual ways", () => { for (const n of ["98000 00001", "+91 98000 00001", "09800000001"]) expect(check({ num: n })).toEqual({}); expect(check({ num: "123" })).toEqual({ num: true }); });
it("has every phrase in both languages, and no promise of success or hint of choosing a sex", () => {
  const W = JSON.parse(readFileSync("src/data/words.json", "utf8"));
  for (const [k, w] of Object.entries(W)) {
    expect(w.en && w.hi, k).toBeTruthy();
    if (k !== "lang") expect(/[ऀ-ॿ]/.test(w.hi), k).toBe(true);
    expect(w.en, k).not.toMatch(/guarantee|100% success|baby boy|baby girl|\bsons?\b/i);
    expect((w.en.match(/\{\w+\}/g) ?? []).sort(), k).toEqual((w.hi.match(/\{\w+\}/g) ?? []).sort());
  }
});
