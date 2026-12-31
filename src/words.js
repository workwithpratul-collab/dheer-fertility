import words from "./data/words.json";
export const lang = document.documentElement.lang === "hi" ? "hi" : "en";
/** @param {string} k @param {Record<string, string|number>} [g] */
export function t(k, g = {}) {
  const w = /** @type {Record<string,{en:string,hi:string}>} */ (words)[k];
  return (w?.[lang] ?? k).replace(/\{(\w+)\}/g, (m, q) => String(g[q] ?? m));
}
const nf = new Intl.NumberFormat("en-IN");
export const num = (/** @type {number} */ n) => nf.format(n);
