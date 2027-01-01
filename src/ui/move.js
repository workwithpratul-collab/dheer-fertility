// Everything that moves because you scrolled, pointed or pressed. With reduced motion nothing here runs and the page is simply there.
import Lenis from "lenis";
import { calm } from "../stage/gl.js";
import { $, $$, el } from "./dom.js";
/** Runs once, when the element comes into the window. @param {Element} e @param {() => void} f @param {string} [margin] */
export const seen = (e, f, margin = "0px 0px -12% 0px") => {
  const o = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return;
    o.disconnect();
    f();
  }, { rootMargin: margin });
  o.observe(e);
};
/** Each word gets a little window to rise through. */
function words(/** @type {HTMLElement} */ h) {
  const L = (h.textContent ?? "").trim().split(/\s+/);
  h.replaceChildren(...L.flatMap((w, i) => [el("span", { class: "w" }, el("span", { style: `--i:${i}` }, w)), ...(i < L.length - 1 ? [" "] : [])]));
}
/** The two circles meet and open into the first picture. @returns {Promise<void>} */
export function meet() {
  const v = $("#veil"), root = document.documentElement;
  if (!v || !root.classList.contains("meet")) return Promise.resolve();
  const im = /** @type {HTMLImageElement|null} */ ($("#hero img")), wait = (/** @type {number} */ n) => new Promise((r) => setTimeout(r, n));
  return Promise.all([wait(1050), Promise.race([im?.decode().catch(() => {}), wait(2600)])]).then(async () => {
    v.classList.add("open");
    setTimeout(() => {
      root.classList.remove("meet");
      v.remove();
    }, 1150);
    await wait(260);
  });
}
export function move() {
  const top = /** @type {HTMLElement} */ ($("#top"));
  // the header steps aside on the way down and returns on the way up
  let y0 = scrollY;
  const head = () => {
    const y = scrollY;
    top.classList.toggle("solid", y > innerHeight * 0.7);
    if (Math.abs(y - y0) > 6) {
      top.classList.toggle("away", y > y0 && y > 300 && !document.body.classList.contains("menu") && !top.contains(document.activeElement));
      y0 = y;
    }
  };
  addEventListener("scroll", head, { passive: true });
  head();
  const show = (/** @type {Element} */ e) => e.classList.add("in");
  if (calm()) {
    $$(".rise, .up, .open, .mix ol li, .face").forEach(show);
    return null;
  }
  $$(".rise").forEach(words);
  const first = $("#hero");
  $$(".rise, .up, .open, .mix ol li").filter((e) => !first?.contains(e)).forEach((e) => seen(e, () => show(e)));
  // brothers and sisters follow one another
  for (const g of $$(".cards, .facts ul, .list, .mix ol, .more")) [...g.children].forEach((c, i) => /** @type {HTMLElement} */ (c).style.setProperty("--n", String(i % 3)));
  void meet().then(() => first && [...first.querySelectorAll(".rise, .up")].forEach(show));
  // photographs drift a little slower than the page
  const slow = $$(".hero .shot img, .mix .bg img, .book .shot img, .clinic .open img");
  let raf = 0;
  const drift = () => {
    raf = 0;
    for (const i of slow) {
      const r = /** @type {HTMLElement} */ (i.closest(".shot, .bg, .open")).getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      i.style.setProperty("--y", `${(((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -5).toFixed(2)}%`);
    }
  };
  addEventListener("scroll", () => (raf ||= requestAnimationFrame(drift)), { passive: true });
  drift();
  // colour and picture open from the point where the hand arrives
  const from = (/** @type {PointerEvent} */ e) => {
    const c = /** @type {HTMLElement} */ (e.currentTarget), r = c.getBoundingClientRect();
    c.style.setProperty("--x", `${e.clientX - r.left}px`);
    c.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  for (const c of $$(".card, .btn")) ["pointerenter", "pointerleave"].forEach((k) => c.addEventListener(k, /** @type {any} */ (from)));
  if (matchMedia("(hover: none)").matches) {
    // on a phone the card in the middle of the screen opens by itself
    const o = new IntersectionObserver((L) => L.forEach((x) => x.target.classList.toggle("on", x.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" });
    $$(".cards .card").forEach((c) => o.observe(c));
    return null;
  }
  // round things lean towards the hand
  for (const b of $$(".round, .btn.gold")) {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 12}px ${((e.clientY - r.top) / r.height - 0.5) * 10}px`;
    });
    b.addEventListener("pointerleave", () => (b.style.translate = ""));
  }
  return new Lenis({ autoRaf: true, lerp: 0.12, anchors: false });
}
/** A number that runs to its new value. @param {(n:number)=>void} write */
export function runner(write) {
  let at = 0, raf = 0;
  return (/** @type {number} */ to) => {
    cancelAnimationFrame(raf);
    if (calm()) return write((at = to));
    const a = at, t0 = performance.now();
    const f = (/** @type {number} */ ms) => {
      const k = Math.min(1, Math.max(0, (ms - t0) / 900)), e = 1 - (1 - k) ** 4;
      write(Math.round((at = a + (to - a) * e)));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  };
}
