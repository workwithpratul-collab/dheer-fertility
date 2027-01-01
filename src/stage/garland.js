// A hundred flowers on strings: marigold where there was a birth, jasmine where there was not.
// Two pictures of the same strings, and each flower is cut from one or the other.
import { calm } from "./gl.js";
const LOOK = {
  // cols, rows, distance between flowers and picture width in metres, height of the camera. The same numbers as tools/clinic/blue.py
  d: { w: 1920, h: 1080, cols: 20, rows: 5, gx: 0.096, gz: 0.08, wide: 20 * 0.096 + 0.42, dz: -0.02, top: 0.225, end: 0.8 },
  p: { w: 1080, h: 2333, cols: 10, rows: 10, gx: 0.094, gz: 0.08, wide: 10 * 0.094 + 0.16, dz: -0.05, top: 0.245, end: 0.725 },
};
/** @param {HTMLCanvasElement} canvas @param {string} base */
export function makeGarland(canvas, base) {
  const holder = /** @type {HTMLElement} */ (canvas.parentElement);
  /** @type {Record<string, Promise<HTMLImageElement[]>>} */
  const got = {};
  const load = (/** @type {string} */ k) => (got[k] ??= Promise.all([0, 1].map(async (on) => {
    const im = new Image();
    im.src = `${base}wall-${on}-${k}.webp`;
    await im.decode();
    return im;
  })));
  const now = new Float32Array(100), to = new Float32Array(100), wait = new Float32Array(100);
  let k = /** @type {"d"|"p"} */ ("d"), pics = /** @type {HTMLImageElement[]|null} */ (null), t0 = 0, raf = 0;
  const kind = () => (holder.clientWidth / Math.max(1, holder.clientHeight) < 1.7 ? "p" : "d");
  function draw() {
    raf = 0;
    if (!pics) return;
    const L = LOOK[k], x = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d")), y0 = L.top * L.h, H = (L.end - L.top) * L.h, px = L.w / L.wide, ms = performance.now() - t0;
    if (canvas.width !== L.w || canvas.height !== Math.round(H)) [canvas.width, canvas.height] = [L.w, Math.round(H)];
    x.globalAlpha = 1;
    x.drawImage(pics[0], 0, y0, L.w, H, 0, 0, L.w, H);
    let busy = false;
    for (let i = 0; i < 100; i++) {
      if (calm()) now[i] = to[i];
      else if (Math.abs(to[i] - now[i]) > 0.004) {
        busy = true;
        if (ms > wait[i]) now[i] += (to[i] - now[i]) * 0.16;
      } else now[i] = to[i];
      if (now[i] < 0.004) continue;
      const c = i % L.cols, r = Math.floor(i / L.cols), cx = L.w / 2 + (c - (L.cols - 1) / 2) * L.gx * px, cy = L.h / 2 - ((L.rows - 1) / 2 - r) * L.gz * px + L.dz * px, q = 0.0445 * px;
      x.globalAlpha = now[i];
      x.save();
      x.beginPath();
      x.arc(cx, cy - y0, q, 0, 7);
      x.clip();
      x.drawImage(pics[1], cx - q, cy - q, q * 2, q * 2, cx - q, cy - q - y0, q * 2, q * 2);
      x.restore();
    }
    if (busy) raf = requestAnimationFrame(draw);
  }
  /** The strings hang as large as the room allows. */
  function size() {
    const W = holder.clientWidth, H = holder.clientHeight;
    if (!W || !H) return;
    const n = kind();
    if (n !== k || !pics) {
      k = n;
      load(n).then((p) => {
        if (n !== k) return;
        pics = p;
        draw();
        canvas.classList.add("on");
      }, () => {});
    }
    const L = LOOK[k], a = L.w / ((L.end - L.top) * L.h), w = Math.min(W, H * a);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${w / a}px`;
  }
  new ResizeObserver(() => requestAnimationFrame(size)).observe(holder);
  return {
    /** @param {number[]} which */
    show(which) {
      const on = new Set(which);
      t0 = performance.now();
      which.forEach((c, i) => (wait[c] = (i / which.length) * 1400));
      for (let i = 0; i < 100; i++) {
        to[i] = on.has(i) ? 1 : 0;
        if (!to[i]) wait[i] = 0;
      }
      if (!raf) raf = requestAnimationFrame(draw);
    },
  };
}
