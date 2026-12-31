import { CHANCE, COSTS, MARKS, PLACES, check, lights, plan, total } from "./domain/clinic.js";
import { calm } from "./stage/gl.js";
import { makeLab, makeWall } from "./stage/lab.js";
import { $, $$, el, get, put } from "./ui/dom.js";
import { leave } from "./ui/leave.js";
import { menu } from "./ui/menu.js";
import { lang, num, t } from "./words.js";

menu();
leave();
const up = document.body.dataset.up ?? "./", tall = matchMedia("(max-aspect-ratio: 4/5)"), k = tall.matches ? "p" : "d";
tall.addEventListener("change", () => location.reload());
const press = (/** @type {HTMLElement[]} */ L, /** @type {(b:HTMLElement)=>boolean} */ is) => L.forEach((b) => b.setAttribute("aria-pressed", String(is(b))));
/** Runs once, when the part comes near the screen. @param {string} s @param {()=>void} f @param {string} [m] */
const near = (s, f, m = "60%") => {
  const e = /** @type {HTMLElement} */ ($(s)), o = new IntersectionObserver((x) => x.some((i) => i.isIntersecting) && (o.disconnect(), f()), { rootMargin: m });
  o.observe(e);
};

// The question somebody arrives with is answered first. The rest follow in their usual order.
const box = /** @type {HTMLElement} */ ($("#answers"));
const links = () => $$(".answer").forEach((s, i, L) => {
  const a = /** @type {HTMLAnchorElement} */ ($("[data-next]", s)), n = L[i + 1];
  a.href = n ? `#${n.id}` : "#ask";
  a.textContent = n ? t("next", { q: t(`q.${n.id}`) }) : t("a.h");
});
/** @param {string} id @param {boolean} [jump] */
function first(id, jump = true) {
  const usual = $$("#worries a").map((a) => a.dataset.q ?? "");
  for (const q of [id, ...usual.filter((x) => x !== id)]) box.append(/** @type {HTMLElement} */ ($(`#${q}`)));
  links();
  if (jump) to(id);
}
/** @param {string} id */
function to(id) {
  const s = $(`#${id}`);
  s?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
  $("h2", s ?? document)?.focus({ preventScroll: true });
}
$$("#worries a").forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  first(a.dataset.q ?? "");
}));
box.addEventListener("click", (e) => {
  const a = /** @type {HTMLElement} */ (e.target).closest("[data-next]");
  if (!a) return;
  e.preventDefault();
  to(/** @type {HTMLAnchorElement} */ (a).hash.slice(1));
});
links();
if ($("#worries [data-q='" + location.hash.slice(1).replace(/\W/g, "") + "']")) first(location.hash.slice(1), false);

// 1. A hundred lights
const wall = makeWall(/** @type {HTMLCanvasElement} */ ($("#wall")), `${up}lab/`, k);
if (!wall) document.documentElement.classList.add("flat");
const ages = $$("[data-age]");
/** @param {keyof typeof CHANCE} a */
const age = (a) => {
  press(ages, (b) => b.dataset.age === a);
  /** @type {HTMLElement} */ ($("#out")).textContent = t("c.out", { n: CHANCE[a] });
  wall?.light(lights(CHANCE[a]));
};
ages.forEach((b) => b.addEventListener("click", () => age(/** @type {keyof typeof CHANCE} */ (b.dataset.age))));
/** @type {HTMLElement} */ ($("#out")).textContent = t("c.out", { n: CHANCE.all });
near("#chance", () => void wall?.start().catch(() => document.documentElement.classList.add("flat")));
near("#chance", () => age(/** @type {keyof typeof CHANCE} */ (ages.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.age ?? "all")), "-45% 0px");

// 2. The quote, and what it leaves out
const quote = /** @type {HTMLElement} */ ($("#quote")), more = /** @type {HTMLElement} */ ($("#left"));
let shown = total(["base"]), tick = 0;
const rs = (/** @type {number} */ n) => `₹${num(Math.round(n / 1000) * 1000)}`;
const sum = (/** @type {{from:number,to:number}} */ s) => (/** @type {HTMLElement} */ ($("#sum")).textContent = t("to", { a: rs(s.from), b: rs(s.to) }));
$$("li", quote).forEach((l, i) => l.style.setProperty("--i", String(i - 1)));
sum(shown);
more.addEventListener("click", () => {
  const short = quote.classList.toggle("short"), goal = total(short ? ["base"] : /** @type {(keyof typeof COSTS)[]} */ (Object.keys(COSTS))), a = shown, s = performance.now(), ms = calm() ? 0 : short ? 300 : 2600, me = ++tick;
  more.textContent = (short ? more.dataset.more : more.dataset.less) ?? "";
  /** @type {HTMLElement} */ ($("#sumname")).textContent = t(short ? "k.sum0" : "k.sum");
  const step = () => {
    if (me !== tick) return;
    const v = ms ? Math.min(1, (performance.now() - s) / ms) : 1;
    shown = { from: a.from + (goal.from - a.from) * v, to: a.to + (goal.to - a.to) * v };
    sum(shown);
    if (v < 1) setTimeout(step, 40);
  };
  step();
});

// 3. One label, five places
const lab = makeLab(/** @type {HTMLCanvasElement} */ ($("#lab")), `${up}lab/`, k), bench = /** @type {HTMLElement} */ ($(".bench"));
if (!lab) document.documentElement.classList.add("flat");
const marks = $$("[data-mark]"), on = /** @type {HTMLElement} */ ($("#on")), bad = /** @type {HTMLElement} */ ($("#wrong"));
let mark = /** @type {any} */ (get("dheer.mark") ?? "leaf"), at = 0, halt = false, timer = 0;
if (!MARKS.includes(mark)) mark = "leaf";
const say = (/** @type {string} */ a, /** @type {string} */ b, /** @type {string} */ c) => [".of", "h3", ".it"].forEach((s, i) => (/** @type {HTMLElement} */ ($(`#say ${s}`)).textContent = [a, b, c][i]));
const stranger = () => /** @type {import("./stage/lab.js").Mark} */ (MARKS[(MARKS.indexOf(mark) + 3) % MARKS.length]);
/** The first signature, then the second. */
const sign = () => {
  clearTimeout(timer);
  bench.classList.remove("signed");
  const go = (/** @type {number} */ n) => {
    lab?.print(PLACES[at], mark, n, stranger());
    if (n === 2) bench.classList.add("signed");
    else timer = window.setTimeout(() => go(n + 1), 1000);
  };
  go(calm() ? 2 : 0);
};
const place = () => {
  const p = PLACES[at];
  halt = false;
  bench.classList.remove("halt");
  void lab?.alarm(false);
  say(t("l.of", { n: at + 1 }), t(`l.${p}`), t(`l.${p}.t`));
  on.textContent = t(at === PLACES.length - 1 ? "l.first" : "l.next");
  on.hidden = false;
  bad.hidden = at !== 0;
  bad.textContent = t("l.wrong");
  sign();
  void lab?.show(p).catch(() => document.documentElement.classList.add("flat"));
};
on.addEventListener("click", () => {
  at = (at + 1) % PLACES.length;
  place();
});
bad.addEventListener("click", () => {
  if (halt) return place();
  halt = true;
  clearTimeout(timer);
  lab?.print("wrong", mark, 0, stranger());
  bench.classList.remove("signed");
  void lab?.show("wrong").then(() => halt && lab.alarm(true));
  bench.classList.add("halt");
  say(t("l.of", { n: 1 }), t("l.stop"), t("l.stop.t"));
  on.hidden = true;
  bad.textContent = t("l.right");
});
marks.forEach((b) => b.addEventListener("click", () => {
  mark = b.dataset.mark;
  put("dheer.mark", mark);
  press(marks, (x) => x === b);
  if (halt) lab?.print("wrong", mark, 0, stranger());
  else sign();
}));
press(marks, (b) => b.dataset.mark === mark);
say(t("l.of", { n: 1 }), t("l.tube"), t("l.tube.t"));
near("#mix", () => {
  void document.fonts.load("600 40px Hind", "DF").finally(place);
  void lab?.warm([...PLACES, "wrong"]);
});

// 5. The days it takes
const FILL = /** @type {Record<string, number>} */ ({ start: 14, scan: 8, egg: 100, move: 50, test: 6 }), from = /** @type {HTMLInputElement} */ ($("#from")), cal = /** @type {HTMLElement} */ ($("#cal"));
const iso = (/** @type {Date} */ d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const loc = lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN", wd = new Intl.DateTimeFormat(loc, { weekday: "short" }), dm = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short" }), whole = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" });
const list = el("ul", { class: "list" });
cal.after(list);
cal.setAttribute("aria-hidden", "true");
const days = () => {
  const [y, m, d] = from.value.split("-").map(Number);
  if (!y) return;
  const P = plan(new Date(y, m - 1, d)), pad = (P[0].date.getDay() + 6) % 7, visits = P.filter((x) => x.k);
  cal.replaceChildren(
    ...Array.from({ length: 7 }, (_, i) => el("div", { class: "wd" }, wd.format(new Date(2024, 0, 1 + i)))),
    ...Array.from({ length: pad }, () => el("div")),
    ...P.map((x, i) => {
      const c = el("div", { class: `d${x.k ? " visit" : ""}${x.k === "egg" ? " full" : ""}` }, el("i"), el("span", {}, i === 0 || x.date.getDate() === 1 ? dm.format(x.date) : String(x.date.getDate())), ...(x.k ? [el("em", {}, t(`d.${x.k}`))] : []));
      c.style.setProperty("--h", `${x.k ? FILL[x.k] : 0}%`);
      return c;
    }),
  );
  list.replaceChildren(...visits.map((x) => el("li", {}, el("b", {}, whole.format(x.date)), ` ${t(`d.${x.k}`)}`)));
  /** @type {HTMLElement} */ ($("#told")).textContent = t("d.sum", { n: visits.length, w: Math.ceil(P.length / 7) });
};
const soon = new Date();
soon.setDate(soon.getDate() + ((8 - soon.getDay()) % 7 || 7));
from.value = iso(soon);
from.min = iso(new Date());
from.addEventListener("change", days);
days();

// 6. What a message says on the screen of a phone
const shy = $$("[data-shy]"), phone = /** @type {HTMLElement} */ ($("#phone"));
let quiet = true;
shy.forEach((b) => b.addEventListener("click", () => {
  quiet = b.dataset.shy === "1";
  press(shy, (x) => x === b);
  phone.classList.toggle("told-all", !quiet);
  /** @type {HTMLElement} */ ($("#priv")).hidden = !quiet;
}));

// One question
const form = /** @type {HTMLFormElement} */ ($("#form")), q = /** @type {HTMLTextAreaElement} */ ($("#q")), no = /** @type {HTMLInputElement} */ ($("#num"));
form.addEventListener("change", () => (/** @type {HTMLElement} */ ($(".when")).hidden = new FormData(form).get("how") !== "call"));
const show = () => {
  const e = check({ q: q.value, num: no.value });
  for (const [f, i] of /** @type {[HTMLElement, string][]} */ ([[q, "q"], [no, "num"]])) {
    f.setAttribute("aria-invalid", String(!!e[i]));
    /** @type {HTMLElement} */ ($(`#e-${i}`)).textContent = e[i] ? t(`a.e.${i}`) : "";
  }
  return e;
};
form.addEventListener("input", () => form.dataset.tried && show());
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  form.dataset.tried = "1";
  const e = show();
  if (e.q || e.num) return (e.q ? q : no).focus();
  const f = new FormData(form), ask = { id: `a${Date.now().toString(36)}`, q: q.value.trim(), how: f.get("how"), when: f.get("when") ?? "am", num: no.value.trim(), at: Date.now(), state: "new", quiet };
  put("dheer.asks", JSON.stringify([ask, ...JSON.parse(get("dheer.asks") ?? "[]")]));
  form.hidden = true;
  const s = /** @type {HTMLElement} */ ($("#sent"));
  s.hidden = false;
  $("h3", s)?.focus();
});
