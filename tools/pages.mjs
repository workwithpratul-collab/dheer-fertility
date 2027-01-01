// Writes every page twice, in English and in Hindi, from the templates in pages/.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { CHANCE, COSTS, PLACES, WORRIES } from "../src/domain/clinic.js";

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
  const art = `${up || "./"}art/`;
  /** @type {Record<string, () => string>} */
  const lists = {
    facts: () => [1, 2, 3, 4].map((i) => `<li class="up"><b>${t(`b.${i}`)}</b><span>${t(`b.${i}.t`)}</span></li>`).join("\n"),
    cards: () => ["first", "pair", "lab", "scope", "him", "cold"].map((p, i) => `<li class="card up"><div class="ph"><img src="${art}c-${p}.webp" alt="" loading="lazy" width="640" height="800" /></div><div class="cap"><h3>${t(`r.${i + 1}`)}</h3><p>${t(`r.${i + 1}.t`)}</p></div></li>`).join("\n"),
    steps: () => [1, 2, 3, 4, 5, 6, 7].map((i) => `<li data-step="${i - 1}"><p class="when">${t(`w.${i}.d`)}</p><h3>${t(`w.${i}`)}</h3><p>${t(`w.${i}.t`)}</p></li>`).join("\n"),
    ages: () => Object.keys(CHANCE).map((k, i) => `<button type="button" data-age="${k}" aria-pressed="${!i}">${t(`c.${k}`)}</button>`).join("\n"),
    always: () => Object.entries(COSTS).filter(([, c]) => !("some" in c)).map(([k, c]) => `<li><span>${t(`i.${k}`)}</span> <b>${t("to", { a: rs(c.from), b: rs(c.to) })}</b></li>`).join("\n"),
    maybe: () => Object.entries(COSTS).filter(([, c]) => "some" in c).map(([k, c]) => `<li><label><input type="checkbox" value="${k}" /><i aria-hidden="true"></i><span>${t(`i.${k}`)}</span> <b>${t("to", { a: rs(c.from), b: rs(c.to) })}</b></label></li>`).join("\n"),
    places: () => PLACES.map((k) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m4 13 4 4L16 7" /><path pathLength="1" d="m10 15 2 2 8-10" /></svg><div><b>${t(`l.${k}`)}</b><span>${t(`l.${k}.t`)}</span></div></li>`).join("\n"),
    faces: () => [["doctor", 1], ["lab", 2]].map(([p, i]) => `<li class="face"><div class="open"><img src="${art}p-${p}.webp" alt="" loading="lazy" width="576" height="720" /></div><div class="who"><p class="tag">${t("e.tag")}</p><h3>${t(`e.${i}`)}</h3><p>${t(`e.${i}.t`)}</p></div></li>`).join("\n") + `<li class="more">${[3, 4].map((i) => `<div class="up"><h3>${t(`e.${i}`)}</h3><p>${t(`e.${i}.t`)}</p></div>`).join("")}</li>`,
    worries: () => WORRIES.map((k) => `<button type="button" data-w="${k}" aria-pressed="false">${t(`y.${k}`)}</button>`).join("\n"),
    asks: () => [1, 2, 3, 4, 5, 6].map((i) => `<details class="up" name="ask"${i === 1 ? " open" : ""}><summary>${t(`q.${i}`)}<i aria-hidden="true"></i></summary><p>${t(`q.${i}.t`)}</p></details>`).join("\n"),
    slots: () => ["am", "pm", "eve"].map((k, i) => `<label><input type="radio" name="slot" value="${k}"${i ? "" : " checked"} /><span>${t(`f.${k}`)}</span></label>`).join("\n"),
  };
  const html = read(`pages/${name}.html`);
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
