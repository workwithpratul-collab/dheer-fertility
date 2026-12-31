// Facts and rules of the clinic. No page access, always tested. Prices are samples in rupees. Medical lines need a doctor's approval.
/** Births out of 100 embryos transferred. HFEA, Fertility treatment 2024: trends and figures (preliminary), own eggs. */
export const CHANCE = { a34: 38, all: 30, a44: 8 };
export const HFEA = "https://www.hfea.gov.uk/about-us/publications/research-and-data/fertility-treatment-2024-trends-and-figures";
export const STUDY = "https://pmc.ncbi.nlm.nih.gov/articles/PMC5010816";
/** In the order a couple meets them. `some`: only for some couples. */
export const COSTS = {
  base: { from: 110000, to: 140000 },
  meds: { from: 45000, to: 90000 },
  scans: { from: 10000, to: 18000 },
  anaes: { from: 9000, to: 15000 },
  icsi: { from: 22000, to: 35000, some: true },
  freeze: { from: 18000, to: 30000, some: true },
  fet: { from: 35000, to: 55000, some: true },
};
/** @param {(keyof typeof COSTS)[]} keys */
export const total = (keys) => keys.reduce((s, k) => ({ from: s.from + COSTS[k].from, to: s.to + COSTS[k].to }), { from: 0, to: 0 });
export const ALWAYS = /** @type {(keyof typeof COSTS)[]} */ (Object.keys(COSTS).filter((k) => !(/** @type {{some?:boolean}} */ (COSTS[/** @type {keyof typeof COSTS} */ (k)]).some)));
export const MARKS = ["leaf", "moon", "boat", "kite", "star", "drop", "sun", "bird"];
export const PLACES = ["tube", "dish", "warm", "cold", "bed"];
/** Days of a usual cycle, counted from day one. */
export const DAYS = [{ d: 1, k: "start" }, { d: 6, k: "scan" }, { d: 8, k: "scan" }, { d: 10, k: "scan" }, { d: 12, k: "scan" }, { d: 14, k: "egg" }, { d: 19, k: "move" }, { d: 33, k: "test" }];
/** @param {Date} from @returns {{date:Date, k:string|null}[]} every day of the plan, with what happens on it */
export function plan(from) {
  const n = DAYS[DAYS.length - 1].d;
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(from);
    date.setDate(date.getDate() + i);
    return { date, k: DAYS.find((x) => x.d === i + 1)?.k ?? null };
  });
}
/** Which lights come on: spread out, and the same ones each time for a number. @param {number} n */
export function lights(n) {
  const L = Array.from({ length: 100 }, (_, i) => i);
  let s = 41;
  for (let i = 99; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L.slice(0, n);
}
export const SLOTS = { am: [9, 12], pm: [12, 16], eve: [16, 20] };
/** @typedef {{id:string, q:string, key?:string, how:"wa"|"call", when:keyof typeof SLOTS, num:string, at:number, state:"new"|"done"|"visit"}} Ask */
/** @param {{q:string, num:string}} f */
export function check(f) {
  /** @type {Record<string, true>} */
  const e = {};
  if (f.q.trim().length < 4) e.q = true;
  if (!/^[6-9]\d{9}$/.test(f.num.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))) e.num = true;
  return e;
}
/** May this person be reached right now without risk to them? Clinic time is Indian time. @param {Ask} a @param {Date} now */
export function safe(a, now) {
  if (a.how === "wa") return true;
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(now)), [x, y] = SLOTS[a.when];
  return h >= x && h < y;
}
/** Unanswered first, those who can safely be reached before the rest, then whoever has waited longest. @param {Ask[]} L @param {Date} now */
export const order = (L, now) => L.toSorted((a, b) => +(b.state === "new") - +(a.state === "new") || +safe(b, now) - +safe(a, now) || a.at - b.at);
/** @param {number} now @returns {Ask[]} */
export const samples = (now) => [
  { id: "s1", q: "", key: "s.1", how: "wa", when: "am", num: "98000 00001", at: now - 3 * 3600e3, state: "new" },
  { id: "s2", q: "", key: "s.2", how: "call", when: "am", num: "98000 00002", at: now - 9 * 3600e3, state: "new" },
  { id: "s3", q: "", key: "s.3", how: "call", when: "eve", num: "98000 00003", at: now - 6 * 3600e3, state: "new" },
  { id: "s4", q: "", key: "s.4", how: "call", when: "pm", num: "98000 00004", at: now - 28 * 3600e3, state: "visit" },
];
