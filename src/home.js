import { ALWAYS, CHANCE, WORRIES, check, days, lights, total } from "./domain/clinic.js";
import { makeCell } from "./stage/cell.js";
import { makeGarland } from "./stage/garland.js";
import { calm } from "./stage/gl.js";
import { $, $$, el } from "./ui/dom.js";
import { move, runner, seen } from "./ui/move.js";
import { lang, num, t } from "./words.js";

const need = (/** @type {string} */ s) => /** @type {any} */ ($(s)), up = document.body.dataset.up ?? "./";
const press = (/** @type {HTMLElement[]} */ L, /** @type {(b:HTMLElement)=>boolean} */ is) => L.forEach((b) => b.setAttribute("aria-pressed", String(is(b))));
const loc = lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN";
const glide = move();

// ---------- menu and links inside the page
const burger = need("#burger");
const menu = (/** @type {boolean} */ on) => {
  burger.setAttribute("aria-expanded", String(on));
  need("#burger .hide").textContent = on ? burger.dataset.close : burger.dataset.open;
  document.body.classList.toggle("menu", on);
  if (on) glide?.stop();
  else glide?.start();
};
burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !document.body.classList.contains("menu")) return;
  menu(false);
  burger.focus();
});
document.addEventListener("click", (e) => {
  const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
  if (!(a instanceof HTMLAnchorElement) || a.classList.contains("skip")) return;
  const to = $(a.hash);
  if (!to) return;
  e.preventDefault();
  menu(false);
  if (a.dataset.how) need(`[name="how"][value="${a.dataset.how}"]`).checked = true;
  history.pushState(null, "", a.hash);
  if (glide) glide.scrollTo(to, { duration: 1.3 });
  else to.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
  const h = to.querySelector("h2");
  h?.setAttribute("tabindex", "-1");
  h?.focus({ preventScroll: true });
});

// ---------- the journey: whichever step is in the middle of the window leads
const way = need("#journey"), steps = $$("[data-step]");
let cell = /** @type {ReturnType<typeof makeCell>} */ (null);
seen(way, () => {
  cell = makeCell(need("#cell"));
  if (!cell) return void way.classList.add("flat");
  cell.to(steps.findIndex((s) => s.classList.contains("now")));
}, "60% 0px 60% 0px");
const middle = new IntersectionObserver((L) => L.forEach((x) => {
  if (!x.isIntersecting) return;
  steps.forEach((s) => s.classList.toggle("now", s === x.target));
  cell?.to(Number(/** @type {HTMLElement} */ (x.target).dataset.step));
}), { rootMargin: matchMedia("(max-width: 52rem)").matches ? "-66% 0px -33% 0px" : "-50% 0px -49% 0px" });
steps.forEach((s) => middle.observe(s));
steps[0].classList.add("now");

// ---------- a hundred flowers
const ages = $$("[data-age]"), count = runner((n) => (need("#out").textContent = String(n)));
let chosen = false, garland = /** @type {ReturnType<typeof makeGarland>|null} */ (null);
const bloom = (/** @type {keyof typeof CHANCE} */ k) => {
  press(ages, (b) => b.dataset.age === k);
  count(CHANCE[k]);
  garland?.show(lights(CHANCE[k]));
};
ages.forEach((b) => b.addEventListener("click", () => {
  chosen = true;
  bloom(/** @type {any} */ (b.dataset.age));
}));
seen(need(".garland"), () => (garland = makeGarland(need("#flowers"), `${up}art/`)), "50% 0px 50% 0px");
seen(need(".garland"), () => chosen || bloom("a34"), "0px 0px -30% 0px");

// ---------- one bill, one total
const bill = need("#bill"), S = { a: 0, b: 0 }, put = () => (need("#sum").textContent = t("to", { a: `₹${num(S.a)}`, b: `₹${num(S.b)}` }));
const lo = runner((n) => ((S.a = n), put())), hi = runner((n) => ((S.b = n), put()));
const sum = () => {
  const s = total(/** @type {any} */ ([...ALWAYS, ...$$("input:checked", bill).map((i) => /** @type {HTMLInputElement} */ (i).value)]));
  lo(s.from);
  hi(s.to);
};
bill.addEventListener("change", sum);
seen(bill, sum);

// ---------- two people, one page
const sides = $$(".side"), joined = need("#joined");
const mine = (/** @type {HTMLElement} */ s) => $$('[aria-pressed="true"]', s).map((b) => b.dataset.w ?? "");
const join = () => {
  const [a, b] = sides.map(mine), L = WORRIES.filter((w) => a.includes(w) || b.includes(w)).toSorted((x, y) => +(a.includes(y) && b.includes(y)) - +(a.includes(x) && b.includes(x)));
  need(".sheet .none").hidden = L.length > 0;
  joined.replaceChildren(...L.map((w) => {
    const both = a.includes(w) && b.includes(w);
    return el("li", { class: both ? "both" : "" }, el("small", {}, t(both ? "g.both" : "g.one")), el("b", {}, t(`y.${w}`)), el("span", {}, t(`y.${w}.t`)));
  }));
};
sides.forEach((s) => s.addEventListener("click", (e) => {
  const b = e.target instanceof Element ? e.target.closest("button") : null;
  if (!b) return;
  b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  join();
}));
// it opens already filled in, so the idea can be seen without touching anything
[["chance", "us"], ["chance", "cost"]].forEach((L, i) => press($$("button", sides[i]), (b) => L.includes(b.dataset.w ?? "")));
join();

// ---------- asking for a visit
const form = /** @type {HTMLFormElement} */ (need("#form")), sent = need("#sent"), short = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short" }), whole = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }), D = days(new Date());
need("#days").append(...D.map((d, i) => el("label", {}, el("input", { type: "radio", name: "day", value: String(i), checked: !i }), el("span", {}, short.format(d)))));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const n = need("#num"), bad = check({ num: n.value }), f = new FormData(form);
  n.setAttribute("aria-invalid", String(!!bad.num));
  need("#e-num").textContent = bad.num ? t("f.e") : "";
  if (bad.num) return n.focus();
  // a real clinic sends the request from here, see docs/HANDOVER.md
  sent.querySelector("p").textContent = t("f.ok.t", { d: whole.format(D[Number(f.get("day"))]), w: t(`f.${f.get("slot")}`) });
  form.hidden = true;
  sent.hidden = false;
  sent.querySelector("h3").focus();
});
need("#again").addEventListener("click", () => {
  sent.hidden = true;
  form.hidden = false;
});
