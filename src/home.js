import { ALWAYS, CHANCE, MARKS, PLACES, QS, check, days, join, lights, pack, plan, total, unpack } from "./domain/clinic.js";
import { makeGarland } from "./stage/garland.js";
import { calm } from "./stage/gl.js";
import { makeLab } from "./stage/lab.js";
import { $, $$, el, get, put } from "./ui/dom.js";
import { leave } from "./ui/leave.js";
import { menu } from "./ui/menu.js";
import { lang, num, t } from "./words.js";

menu();
leave();
const need = (/** @type {string} */ s) => /** @type {any} */ ($(s)), up = document.body.dataset.up ?? "./";
const press = (/** @type {HTMLElement[]} */ L, /** @type {(b:HTMLElement)=>boolean} */ is) => L.forEach((b) => b.setAttribute("aria-pressed", String(is(b))));
const flat = () => document.documentElement.classList.add("flat");
const loc = lang === "hi" ? "hi-IN-u-nu-latn" : "en-IN";
const rs = (/** @type {number} */ n) => `₹${num(n)}`, range = (/** @type {{from:number,to:number}} */ s) => t("to", { a: rs(s.from), b: rs(s.to) });

// ---------- what each of them picked. Kept only while this tab is open, and in the link they send.
/** @type {{mine:string[], theirs:string[]|null, both:string[], one:string[]}} */
const S = { mine: [], theirs: null, both: [], one: [] };
const keep = () => {
  try {
    sessionStorage.setItem("dheer.picks", JSON.stringify(S));
  } catch {
    // A private window may refuse. The page still works.
  }
};
try {
  Object.assign(S, JSON.parse(sessionStorage.getItem("dheer.picks") ?? "{}"));
} catch {
  // start fresh
}
const VIEWS = $$(".view").map((v) => v.id), ANSWERS = [...QS, "sheet", "book"];
/** Shared worries first, then the single ones, then everything nobody picked. */
const route = () => {
  const first = S.both.length || S.one.length ? [...S.both, ...S.one] : S.mine;
  return [...first, ...QS.filter((q) => !first.includes(q)), "sheet"];
};
const names = (/** @type {string[]} */ L) => new Intl.ListFormat(lang === "hi" ? "hi" : "en-GB", { type: "conjunction" }).format(L.map((q) => t(`y.${q}`)));
const tags = $$("#tags button");
function paint() {
  press(tags, (b) => S.mine.includes(b.dataset.q ?? ""));
  const two = S.theirs ? "two" : "one";
  for (const s of ["#ask-h", "#ask-p", "#see"]) need(s).textContent = need(s).dataset[two];
  need("#share").hidden = !!S.theirs;
  const joined = S.both.length + S.one.length > 0;
  if (joined) {
    need("#h-both").textContent = S.both.length ? t("j.both", { a: names(S.both) }) : t("j.only", { a: names(S.one) });
    need("#both-one").textContent = S.both.length && S.one.length ? t("j.one", { a: names(S.one) }) : "";
  }
  for (const a of $$("#strip a")) {
    const q = a.dataset.q ?? "";
    a.classList.toggle("two", S.both.includes(q));
    a.classList.toggle("one", S.one.includes(q) || (!joined && S.mine.includes(q)));
  }
  const R = route();
  need("#begin").href = `#${R[0]}`;
  R.forEach((q, i) => {
    const a = $(`#${q} .next`), n = R[i + 1];
    if (!(a instanceof HTMLAnchorElement) || !n) return;
    a.href = `#${n}`;
    a.textContent = t("next", { q: n === "sheet" ? t("o.h") : t(`q.${n}`) });
  });
  need("#toask").replaceChildren(...R.slice(0, Math.max(3, S.both.length + S.one.length || S.mine.length)).filter((q) => q !== "sheet").map((q) => el("li", {}, t(`o.q.${q}`))));
}
for (const b of tags)
  b.addEventListener("click", () => {
    const q = b.dataset.q ?? "";
    S.mine = S.mine.includes(q) ? S.mine.filter((x) => x !== q) : [...S.mine, q];
    if (!S.theirs) S.both = S.one = [];
    need("#e-pick").textContent = "";
    keep();
    paint();
  });
const some = () => {
  if (S.mine.length) return true;
  need("#e-pick").textContent = t("g.none");
  return false;
};
need("#see").addEventListener("click", () => {
  if (!some()) return;
  if (S.theirs) Object.assign(S, join(S.mine, S.theirs));
  keep();
  paint();
  location.hash = S.theirs ? "both" : route()[0];
});

// ---------- sending
const dlg = /** @type {HTMLDialogElement} */ (need("#send"));
const home = `${location.origin}${location.pathname}`;
const wa = (/** @type {string} */ s) => `https://wa.me/?text=${encodeURIComponent(s)}`;
function send(/** @type {boolean} */ back) {
  const url = back ? `${home}#j=${pack(S.both)}.${pack(S.one)}` : `${home}#p=${pack(S.mine)}`;
  need("#send-wa").href = wa(t(back ? "s.back" : "s.msg", { u: url }));
  need("#send-copy").dataset.url = url;
  need("#h-send").textContent = t(back ? "j.send" : "s.h");
  dlg.querySelectorAll("p:not(.acts)").forEach((p) => p.toggleAttribute("hidden", back));
  dlg.showModal();
}
need("#share").addEventListener("click", () => some() && send(false));
need("#back").addEventListener("click", () => send(true));
need("#send-copy").addEventListener("click", async (/** @type {Event} */ e) => {
  const b = /** @type {HTMLElement} */ (e.currentTarget), w = t("s.copy");
  await navigator.clipboard.writeText(b.dataset.url ?? "").then(() => (b.textContent = b.dataset.done ?? ""), () => prompt(w, b.dataset.url));
  setTimeout(() => (b.textContent = w), 2500);
});
need("#send-alone").addEventListener("click", () => {
  dlg.close();
  location.hash = route()[0];
});
$(".x", dlg)?.addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());

// ---------- one answer at a time
/** @type {Record<string, () => void>} */
const wake = {};
const seen = new Set();
function go(focus = true) {
  let id = location.hash.slice(1);
  if (/^p=[1-6]+$/.test(id)) {
    Object.assign(S, { mine: [], theirs: unpack(id.slice(2)), both: [], one: [] });
    history.replaceState(null, "", "#pick");
    id = "pick";
  } else if (/^j=[1-6]*\.[1-6]*$/.test(id)) {
    const [a, b] = id.slice(2).split(".");
    Object.assign(S, { mine: [], theirs: null, both: unpack(a), one: unpack(b) });
    history.replaceState(null, "", "#both");
    id = S.both.length + S.one.length ? "both" : "pick";
  } else if (id === "main") return;
  if (id === "both" && !(S.both.length + S.one.length)) id = "pick";
  if (!VIEWS.includes(id)) id = "pick";
  keep();
  paint();
  for (const v of $$(".view")) v.hidden = v.id !== id;
  document.body.dataset.view = ANSWERS.includes(id) ? "answer" : "swing";
  for (const a of $$("#strip a")) a.dataset.q === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  if (!seen.has(id)) {
    seen.add(id);
    wake[id]?.();
  }
  scrollTo(0, 0);
  if (focus) $(`#${id} h2`)?.focus({ preventScroll: true });
}
addEventListener("hashchange", () => go());

// ---------- 1. A hundred flowers
const garland = makeGarland(need("#flowers"), `${up}art/`), ages = $$("[data-age]");
let age = /** @type {keyof typeof CHANCE} */ ("a34");
const bloom = () => {
  press(ages, (b) => b.dataset.age === age);
  need("#out").textContent = t("c.out", { n: CHANCE[age] });
  garland.show(lights(CHANCE[age]));
};
ages.forEach((b) => b.addEventListener("click", () => {
  age = /** @type {keyof typeof CHANCE} */ (b.dataset.age);
  bloom();
}));
wake.chance = bloom;

// ---------- 2. One bill, one total
const bill = need("#bill"), sum = () => {
  const s = range(total([...ALWAYS, ...$$("input:checked", bill).map((i) => /** @type {keyof typeof import("./domain/clinic.js").COSTS} */ (/** @type {HTMLInputElement} */ (i).value))]));
  need("#sum").textContent = need("#papersum").textContent = s;
};
bill.addEventListener("change", sum);
sum();

// ---------- 3. The label, place by place
wake.mix = () => {
  const lab = makeLab(need("#lab"), `${up}lab/`, matchMedia("(max-aspect-ratio: 4/5)").matches ? "p" : "d"), bench = need("#mix");
  if (!lab) flat();
  const marks = $$("[data-mark]"), on = need("#on"), bad = need("#wrong");
  let mark = /** @type {any} */ (get("dheer.mark") ?? "leaf"), at = 0, halt = false, timer = 0;
  if (!MARKS.includes(mark)) mark = "leaf";
  const say = (/** @type {string[]} */ ...L) => [".of", "h3", ".it"].forEach((s, i) => (need(`#say ${s}`).textContent = L[i]));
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
    void lab?.show(p).catch(flat);
  };
  /** On a phone the picture must be in sight when it changes. */
  const look = () => $(".scene", bench)?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  on.addEventListener("click", () => {
    at = (at + 1) % PLACES.length;
    place();
    look();
  });
  bad.addEventListener("click", () => {
    look();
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
  void document.fonts.load("600 40px Hind", "DF").finally(place);
  void lab?.warm([...PLACES, "wrong"]);
};

// ---------- 5. The days it takes
const from = /** @type {HTMLInputElement} */ (need("#from")), cal = need("#cal"), told = need("#told");
const iso = (/** @type {Date} */ d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const wd = new Intl.DateTimeFormat(loc, { weekday: "short" }), mo = new Intl.DateTimeFormat(loc, { month: "short" }), whole = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" });
function diary() {
  const [y, m, d] = from.value.split("-").map(Number);
  if (!y || y < 2000 || y > 2200) return;
  const P = plan(new Date(y, m - 1, d)), pad = (P[0].date.getDay() + 6) % 7;
  while (!P[P.length - 1].k) P.pop();
  cal.replaceChildren(
    ...Array.from({ length: 7 }, (_, i) => el("span", { class: "wd" }, wd.format(new Date(2024, 0, 1 + i)))),
    ...Array.from({ length: pad }, () => el("span", {})),
    ...P.map((x, i) => {
      const n = x.date.getDate(), no = el("b", {}, i === 0 || n === 1 ? `${n} ${mo.format(x.date)}` : String(n));
      if (!x.k) return el("span", { class: "day" }, no);
      const b = el("button", { type: "button", class: `day ${x.k}`, "aria-pressed": "false" }, no, el("small", {}, t(`d.s.${x.k}`)));
      b.addEventListener("click", () => {
        press($$("button", cal), (o) => o === b);
        told.textContent = `${whole.format(x.date)}. ${t(`d.${x.k}`)}`;
      });
      return b;
    }),
  );
  told.textContent = t("d.tap");
}
from.value = iso(days(new Date(), 1)[0]);
from.addEventListener("change", diary);
diary();

// ---------- 6. What a message says
const shy = $$("[data-shy]");
shy.forEach((b) => b.addEventListener("click", () => {
  press(shy, (x) => x === b);
  need("#phone .open").hidden = b.dataset.shy === "1";
  need("#phone .shut").hidden = b.dataset.shy === "0";
}));

// ---------- the sheet for the first visit
need("#sheet-print").addEventListener("click", () => print());
need("#sheet-wa").addEventListener("click", () => {
  const L = $$("#paper > div").flatMap((d) => [...d.children].flatMap((c) => (c.tagName === "H3" ? ["", `*${c.textContent}*`] : c.tagName === "UL" ? [...c.children].map((l) => `- ${l.textContent}`) : [c.textContent ?? ""])));
  open(wa([t("o.h"), ...L].join("\n")), "_blank", "noopener");
});

// ---------- asking for a visit
const form = /** @type {HTMLFormElement} */ (need("#form")), short = new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short" });
need("#dayrow").append(...days(new Date()).map((d, i) => el("label", {}, el("input", { type: "radio", name: "day", value: iso(d), checked: !i }), el("span", {}, short.format(d)))));
const val = (/** @type {string} */ k) => String(new FormData(form).get(k) ?? "");
form.addEventListener("change", () => (need("#when").hidden = val("how") !== "call"));
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const n = need("#num"), bad = check({ num: n.value });
  n.setAttribute("aria-invalid", String(!!bad.num));
  need("#e-num").textContent = bad.num ? t("a.e.num") : "";
  if (bad.num) return n.focus();
  // a real clinic sends the request from here, see docs/HANDOVER.md
  const a = { id: `m${Date.now()}`, q: need("#q").value.trim(), how: val("how"), when: val("when"), day: val("day"), slot: val("slot"), num: n.value.trim(), at: Date.now(), state: "new" };
  put("dheer.asks", JSON.stringify([a, ...JSON.parse(get("dheer.asks") ?? "[]")].slice(0, 20)));
  const [y, m, d] = a.day.split("-").map(Number), s = need("#sent");
  s.querySelector("p").textContent = t("a.ok.t", { d: whole.format(new Date(y, m - 1, d)), w: t(`w.${a.slot}`) });
  form.hidden = true;
  s.hidden = false;
  s.querySelector("h3").focus();
});
document.documentElement.classList.add("js");
history.scrollRestoration = "manual";
addEventListener("load", () => requestAnimationFrame(() => scrollTo(0, 0))); // the browser would jump to the part named in the address
go(false);
