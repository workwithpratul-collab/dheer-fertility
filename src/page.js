import { order, safe, samples, total } from "./domain/clinic.js";
import { $, $$, el, get, put } from "./ui/dom.js";
import { leave } from "./ui/leave.js";
import { menu } from "./ui/menu.js";
import { lang, num, t } from "./words.js";

menu();
leave();
const costs = $("#costs");
if (costs) {
  const sum = () => {
    const s = total(/** @type {any} */ ($$("input:checked", costs).map((i) => /** @type {HTMLInputElement} */ (i).value)));
    /** @type {HTMLElement} */ ($("#sum")).textContent = t("to", { a: `₹${num(s.from)}`, b: `₹${num(s.to)}` });
  };
  costs.addEventListener("change", sum);
  sum();
}
const when = (/** @type {string} */ s) => { const [y, m, d] = s.split("-").map(Number); return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(y, m - 1, d)); };
const board = $("#leads");
if (board) {
  const open = new Set();
  const marks = () => JSON.parse(get("dheer.marks") ?? "{}");
  const draw = () => {
    const now = new Date(), m = marks(), L = order([...JSON.parse(get("dheer.asks") ?? "[]"), ...samples(+now)].map((a) => ({ ...a, state: m[a.id] ?? a.state })), now);
    board.replaceChildren(...L.map((a, i) => {
      const ok = safe(a, now), h = Math.floor((+now - a.at) / 3600e3), name = t("z.id", { n: i + 1 });
      const pick = el("select", { "aria-label": `${t("z.state")}: ${name}` }, ...["new", "done", "visit"].map((s) => el("option", { value: s, selected: s === a.state }, t(`z.${s}`))));
      pick.addEventListener("change", () => {
        put("dheer.marks", JSON.stringify({ ...marks(), [a.id]: pick.value }));
        draw();
        /** @type {HTMLElement|null} */ (board.querySelector(`[data-id="${a.id}"] select`))?.focus();
      });
      const b = el("button", { type: "button", class: "linky", "aria-expanded": String(open.has(a.id)) }, t(open.has(a.id) ? "z.shut" : "z.open"));
      b.addEventListener("click", () => {
        if (!open.delete(a.id)) open.add(a.id);
        draw();
        /** @type {HTMLElement|null} */ (board.querySelector(`[data-id="${a.id}"] .linky`))?.focus();
      });
      return el("li", { class: `ticket${ok ? "" : " stop"}`, "data-id": a.id },
        el("div", {}, el("p", { class: "may" }, a.how === "wa" ? t("z.any") : ok ? t("z.now") : t("z.later", { w: t(`w.${a.when}`) })), ...(/** @type {any} */ (a).quiet === false ? [] : [el("p", {}, t("z.priv"))])),
        el("div", {}, el("h2", {}, name), el("p", {}, h ? t("z.ago", { n: h }) : t("z.just")), ...(a.day ? [el("p", { class: "come" }, t("z.at", { d: when(a.day), w: t(`w.${a.slot}`) }))] : []), ...(open.has(a.id) ? [el("p", { class: "read" }, a.key ? t(a.key) : a.q || t("z.noq")), el("p", {}, a.num)] : []), b),
        pick);
    }));
  };
  draw();
  setInterval(() => !board.contains(document.activeElement) && draw(), 60000);
  $("#clear")?.addEventListener("click", () => {
    put("dheer.asks", "[]");
    put("dheer.marks", "{}");
    draw();
  });
}
