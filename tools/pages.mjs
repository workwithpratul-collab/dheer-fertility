// Writes every page twice, in English and in Hindi, from the templates in pages/.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { CHANCE, COSTS, MARKS, PLACES, QS } from "../src/domain/clinic.js";
import { PATHS } from "../src/ui/marks.js";

const read = (/** @type {string} */ p) => readFileSync(p, "utf8");
export const NAMES = readdirSync("pages").filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
const rs = (/** @type {number} */ n) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
/** @param {string} name @param {"en"|"hi"} lang */
function page(name, lang) {
  const W = JSON.parse(read("src/data/words.json"));
  const t = (/** @type {string} */ k, /** @type {Record<string,any>} */ g = {}) => {
    if (!W[k]) throw new Error(`No words for ${k}`);
    return W[k][lang].replace(/\{(\w+)\}/g, (/** @type {string} */ m, /** @type {string} */ q) => g[q] ?? m);
  };
  const home = name === "home", up = (home ? "" : "../") + (lang === "hi" ? "../" : "");
  const here = home ? "./" : "../";
  const other = lang === "en" ? `${home ? "" : "../"}hi/${home ? "" : `${name}/`}` : home ? "../" : `../../${name}/`;
  /** @type {Record<string, () => string>} */
  const lists = {
    strip: () => [...QS, "sheet"].map((q) => `<a href="#${q}" data-q="${q}"><i aria-hidden="true"></i>${t(`b.${q}`)}</a>`).join("\n"),
    tags: () => QS.map((q) => `<button type="button" data-q="${q}" aria-pressed="false">${t(`q.${q}`)}</button>`).join("\n"),
    ages: () => Object.keys(CHANCE).map((k, i) => `<button type="button" data-age="${k}" aria-pressed="${!i}">${t(`c.${k}`)}</button>`).join("\n"),
    always: () => Object.entries(COSTS).filter(([, c]) => !("some" in c)).map(([k, c]) => `<li><span>${t(`i.${k}`)}</span> <b>${t("to", { a: rs(c.from), b: rs(c.to) })}</b></li>`).join("\n"),
    maybe: () => Object.entries(COSTS).filter(([, c]) => "some" in c).map(([k, c]) => `<li><label><input type="checkbox" value="${k}" /><span>${t(`i.${k}`)}</span> <b>${t("to", { a: rs(c.from), b: rs(c.to) })}</b></label></li>`).join("\n"),
    marks: () => MARKS.map((k) => `<button type="button" data-mark="${k}" aria-pressed="${k === "leaf"}" aria-label="${t(`m.${k}`)}" title="${t(`m.${k}`)}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${PATHS[/** @type {keyof typeof PATHS} */ (k)]}"/></svg></button>`).join(""),
    places: () => PLACES.map((k) => `<li><h3>${t(`l.${k}`)}</h3><p>${t(`l.${k}.t`)}</p></li>`).join("\n"),
    prices: () => Object.entries(COSTS).map(([k, c]) => `<li><label><input type="checkbox" value="${k}"${"some" in c ? "" : " checked"} /> <span class="what">${t(`i.${k}`)}${"some" in c ? ` <small>${t("some")}</small>` : ""}</span> <span class="sum">${t("to", { a: rs(c.from), b: rs(c.to) })}</span></label></li>`).join("\n"),
    pricelist: () => `<ul>${Object.entries(COSTS).map(([k, c]) => `<li>${t(`i.${k}`)}: ${t("to", { a: rs(c.from), b: rs(c.to) })}${"some" in c ? ` (${t("some")})` : ""}</li>`).join("")}</ul>`,
    chances: () => `<ul>${Object.entries(CHANCE).map(([k, n]) => `<li>${t("c.age")} ${t(`c.${k}`)}: ${t("c.out", { n })}</li>`).join("")}</ul>`,
    ways: () => [1, 2, 3, 4, 5].map((i) => `<li><h2>${t(`r.${i}`)}</h2><p>${t(`r.${i}.t`)}</p></li>`).join("\n"),
    people: () => [1, 2, 3, 4].map((i) => `<li><div class="blank"><span>${t("e.photo")}</span></div><h2>${t(`e.${i}`)}</h2><p>${t(`e.${i}.t`)}</p>${i < 3 ? `<p class="reg">${t("e.reg")}</p>` : ""}</li>`).join("\n"),
    asks: () => [1, 2, 3].map((i) => `<li>${t(`e.q${i}`)}</li>`).join("\n"),
    visit: () => [1, 2, 3, 4].map((i) => `<li><h2>${t(`v.${i}`)}</h2><p>${t(`v.${i}.t`)}</p></li>`).join("\n"),
    slots: () => ["am", "pm", "eve"].map((k, i) => `<label><input type="radio" name="slot" value="${k}"${i ? "" : " checked"} /><span>${t(`w.${k}`)}</span></label>`).join("\n"),
    safe: () => ["am", "pm", "eve"].map((k, i) => `<label><input type="radio" name="when" value="${k}"${i ? "" : " checked"} /><span>${t(`w.${k}`)}</span></label>`).join("\n"),
  };
  let html = read(`pages/${name}.html`);
  for (let i = 0; i < 2; i++) html = html.replace(/<!-- part (\w+) -->/g, (_, n) => read(`pages/parts/${n}.html`));
  return html
    .replace(/<!-- list (\w+) -->/g, (_, n) => lists[n]())
    .replace(/\{\{([\w.-]+)\}\}/g, (_, k) => t(k))
    .replaceAll("%lang%", lang)
    .replaceAll("%otherlang%", lang === "hi" ? "en" : "hi")
    .replaceAll("%up%", up || "./")
    .replaceAll("%home%", here)
    .replaceAll("%other%", other)
    .replace(new RegExp(` data-me="${name}"`, "g"), ' aria-current="page"')
    .replace(/ data-me="\w+"/g, "");
}
/** @returns {string[]} the files written */
export function makePages() {
  return NAMES.flatMap((name) =>
    /** @type {("en"|"hi")[]} */ (["en", "hi"]).map((lang) => {
      const file = `${lang === "hi" ? "hi/" : ""}${name === "home" ? "" : `${name}/`}index.html`;
      if (file.includes("/")) mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, page(name, lang));
      return file;
    }),
  );
}
if (process.argv[1]?.endsWith("pages.mjs")) console.log(makePages().join("\n"));
