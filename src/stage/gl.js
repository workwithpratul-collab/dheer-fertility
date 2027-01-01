export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Draws only while the picture is on the screen, and asks for fewer pixels when the phone falls behind.
 * @param {HTMLCanvasElement} canvas @param {(ms:number)=>void} draw @param {(scale:number)=>void} size */
export function loop(canvas, draw, size) {
  let on = false, ready = false, raf = 0, last = 0, slow = 0, scale = 1;
  const frame = (/** @type {number} */ ms) => {
    raf = 0;
    const gap = ms - last;
    last = ms;
    if (gap > 34 && gap < 400) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && scale > 0.5 && !fixed) {
      scale *= 0.8;
      slow = 0;
      size(scale);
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
