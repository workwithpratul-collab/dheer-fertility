// Facts and rules of the clinic. No page access, always tested. Prices are samples in rupees. Medical lines need a doctor's approval.
/** Births out of 100 embryos transferred. HFEA, Fertility treatment 2022: preliminary trends and figures. Fresh transfers, own eggs. All five from one table, so they can be compared. */
export const CHANCE = { a34: 35, a37: 26, a39: 18, a42: 10, a44: 5 };
export const HFEA = "https://www.hfea.gov.uk/about-us/publications/research-and-data/fertility-treatment-2022-preliminary-trends-and-figures/";
/** The four worries two people can lay side by side on the home page. */
export const WORRIES = ["chance", "cost", "us", "know"];
export const LAW = "https://future.indiankanoon.org/doc/199591761/";
/** The six worries, always in this order. Their numbers travel in links, so never reorder them. */
export const QS = /** @type {const} */ (["chance", "cost", "mix", "us", "days", "know"]);
/** @param {string[]} L @returns {string} */
export const pack = (L) => QS.map((q, i) => (L.includes(q) ? String(i + 1) : "")).join("");
/** @param {string|null|undefined} s @returns {string[]} */
export const unpack = (s) => QS.filter((_, i) => (s ?? "").includes(String(i + 1)));
/** Two people's worries as one page: what they share, and what only one of them picked, without saying who. @param {string[]} a @param {string[]} b */
export const join = (a, b) => ({ both: QS.filter((q) => a.includes(q) && b.includes(q)), one: QS.filter((q) => a.includes(q) !== b.includes(q)) });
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
  const n = DAYS[DAYS.length - 1].d + 1;
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(from);
    date.setDate(date.getDate() + i);
    return { date, k: /** @type {string|null} */ (null) };
  }).map((x, i, P) => {
    // eggs and embryos cannot wait for Monday, everything else can
    const here = DAYS.find((q) => q.d === i + 1), before = DAYS.find((q) => q.d === i), waits = (/** @type {string} */ k) => k !== "egg" && k !== "move";
    if (x.date.getDay() === 0) return { ...x, k: here && !waits(here.k) ? here.k : null };
    if (i && P[i - 1].date.getDay() === 0 && before && waits(before.k)) return { ...x, k: before.k };
    return { ...x, k: here?.k ?? null };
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
/** The next days somebody can come: never today, never a Sunday. @param {Date} now */
export function days(now, n = 6) {
  /** @type {Date[]} */
  const L = [];
  for (let i = 1; L.length < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (d.getDay()) L.push(d);
  }
  return L;
}
export const SLOTS = { am: [9, 12], pm: [12, 16], eve: [16, 20] };
/** @typedef {{id:string, q:string, key?:string, how:"wa"|"call", when:keyof typeof SLOTS, day?:string, slot?:keyof typeof SLOTS, num:string, at:number, state:"new"|"done"|"visit"}} Ask */
/** @param {{num:string}} f */
export function check(f) {
  /** @type {Record<string, true>} */
  const e = {};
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
