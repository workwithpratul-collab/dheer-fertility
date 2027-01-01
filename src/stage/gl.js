export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Draws only while the picture is on the screen, and asks for fewer pixels when the phone falls behind.
 * @param {HTMLCanvasElement} canvas @param {(ms:number)=>void} draw @param {(scale:number)=>void} size */
export function loop(canvas, draw, size) {
  let on = false, ready = false, raf = 0, last = 0, scale = 1, n = 0, sum = 0, before = 0, done = false;
  /** Fewer pixels, but only where that really makes it faster. Some browsers hold every 3D picture at 30 a second, and then a blurred one is no gain. @param {number} avg */
  const judge = (avg) => {
    n = sum = 0;
    if (before && avg > before * 0.85) {
      scale = Math.min(1, scale / 0.75);
      done = true;
    } else if (avg > 26 && scale > 0.5) {
      before = avg;
      scale *= 0.75;
    } else {
      done = true;
      return;
    }
    size(scale);
  };
  const frame = (/** @type {number} */ ms) => {
    raf = 0;
    const gap = ms - last;
    last = ms;
    if (gap < 400 && !done && !fixed) {
      sum += gap;
      if (++n === 40) judge(sum / n);
    }
    draw(ms);
    if (!on || still) return;
    // the browser tests run on machines without a graphics chip: a few pictures a second are enough there
    if (fixed) raf = window.setTimeout(() => requestAnimationFrame(frame), 250);
    else raf = requestAnimationFrame(frame);
  };
  const still = calm(), fixed = location.search.includes("probe");
  const wake = () => {
    if (on && ready && !raf) raf = requestAnimationFrame(frame);
  };
  // one frame later, so the browser never has to measure twice
  new ResizeObserver(() => requestAnimationFrame(() => {
    size(scale);
    if (ready && !raf) draw(performance.now());
    wake();
  })).observe(canvas);
  return {
    wake,
    /** The stage says when this picture can be seen. @param {boolean} is */
    show(is) {
      on = is;
      wake();
    },
    begin() {
      ready = true;
      size(scale);
      wake();
    },
  };
}
