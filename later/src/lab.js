import { PATHS } from "../ui/marks.js";
import { calm, loop, open } from "./gl.js";

const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D A, B, C, D; uniform vec4 view; uniform float t;
vec2 at(){ return view.xy + (vec2(v.x, 1. - v.y) - .5) * view.zw; } vec3 lin(vec3 c){ return pow(c, vec3(2.2)); } vec3 fin(vec3 c){ return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
const LAB = `${HEAD} uniform float change, alarm, dy;
void main(){ vec2 p = at(); vec3 c = lin(texture(A, p).rgb); vec3 u = texture(B, p).rgb; if (u.b > .5) { vec4 k = texture(C, vec2(u.r, 1. - u.g)); c = mix(c, c * k.rgb * 1.02, k.a * smoothstep(.55, .98, u.b)); }
  c = mix(lin(texture(D, p + vec2(0., dy)).rgb), c, change); float g = dot(c, vec3(.3, .6, .1)); c = mix(c, vec3(g * 1.30, g * .56, g * .36), alarm * .55); o = vec4(fin(c), 1.); }`;
/** @param {HTMLCanvasElement} canvas @param {string} frag @param {number} ratio @param {(g:NonNullable<ReturnType<typeof open>>)=>void} each */
function plate(canvas, frag, ratio, each) {
  const g = open(canvas, frag);
  if (!g) return null;
  const { gl, u } = g;
  ["A", "B", "C", "D"].forEach((n, i) => gl.uniform1i(u(n), i));
  const fit = { y: 0.5, least: 0 }; // least: the share of the width that must stay in sight
  const lp = loop(
    canvas,
    (ms) => {
      const a = canvas.width / canvas.height, h = Math.max(a > ratio ? ratio / a : 1, (fit.least * ratio) / a), w = (h * a) / ratio;
      gl.uniform4f(u("view"), 0.5, h > 1 ? 0.5 : Math.max(h / 2, Math.min(1 - h / 2, fit.y)), w, h);
      gl.uniform1f(u("t"), (ms / 1000) % 900);
      each(g);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    (scale) => {
      const d = Math.min(devicePixelRatio || 1, 1.75) * scale;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * d));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * d));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
  );
  new IntersectionObserver((e) => lp.show(e[e.length - 1].isIntersecting)).observe(canvas);
  return { ...g, fit, lp };
}
/** @param {(v:number)=>void} set */
function mover(set, from = 0) {
  let v = from, id = 0;
  return (/** @type {number} */ to, ms = 700) => {
    const a = v, s = performance.now(), me = ++id;
    return new Promise((ok) => {
      const step = () => {
        if (me !== id) return ok(false);
        const k = calm() || ms <= 0 ? 1 : Math.min(1, (performance.now() - s) / ms);
        v = a + (to - a) * k * k * (3 - 2 * k);
        set(v);
        if (k < 1) setTimeout(step, 16);
        else ok(true);
      };
      step();
    });
  };
}
/** @typedef {keyof typeof PATHS} Mark */
const SIGN = ["M6 60C60 0 70 40 40 125 90 60 100 90 92 115 120 70 140 80 165 100", "M8 120C30 0 62 20 48 120 80 40 110 40 96 115L165 75"];
/** One label. On a tube everything stands in the middle, because the edges go round the back.
 * @param {CanvasRenderingContext2D} x @param {number} left @param {boolean} round @param {Mark} mark @param {string} no @param {number} signed */
function draw(x, left, round, mark, no, signed) {
  // on a tube the paper is taller than wide, so it is drawn on 640 by 800 and squeezed to fit its half of the sheet
  if (round) x.setTransform(1024 / 640, 0, 0, 640 / 800, left, 0);
  else x.setTransform(1, 0, 0, 1, left, 0);
  const P = round ? { m: [212, 60, 4.5], n: [320, 372, 62], b: [208, 402, 10.2, 60], s: [[205, 500], [325, 500]], w: 110 } : { m: [70, 95, 8.4], n: [752, 200, 124], b: [540, 240, 19.4, 90], s: [[540, 380], [762, 380]], w: 200 };
  x.save();
  x.translate(P.m[0], P.m[1]);
  x.scale(P.m[2], P.m[2]);
  x.fillStyle = "#26407a";
  x.fill(new Path2D(PATHS[mark]));
  x.restore();
  x.fillStyle = "#0e2438";
  x.textAlign = "center";
  x.font = `600 ${P.n[2]}px Hind, sans-serif`;
  x.fillText(no, P.n[0], P.n[1], round ? 230 : 440);
  for (let i = 0; i < 22; i++) x.fillRect(P.b[0] + i * P.b[2], P.b[1], P.b[2] * ((i * 7) % 3 === 0 ? 0.56 : (i * 5) % 4 === 0 ? 0.2 : 0.36), P.b[3]);
  P.s.forEach(([a, b], i) => {
    x.save();
    x.translate(a, b);
    x.scale(P.w / 200, P.w / 200);
    x.lineWidth = 5;
    x.strokeStyle = "#7d8f86";
    x.strokeRect(0, 0, 198, 150);
    if (signed > i) {
      x.strokeStyle = "#1b3f9c";
      x.lineWidth = 12;
      x.lineCap = x.lineJoin = "round";
      x.translate(14, 8);
      x.stroke(new Path2D(SIGN[i]));
    }
    x.restore();
  });
}
/** The couple's label on its way through the lab. @param {HTMLCanvasElement} canvas @param {string} base @param {"d"|"p"} k */
export function makeLab(canvas, base, k) {
  const S = { change: 1, alarm: 0, was: 0.5 };
  // where the label stands in the wide pictures: a wide screen shows a band around it
  const high = /** @type {Record<string, number>} */ (k === "d" ? { warm: 0.4, cold: 0.38, tube: 0.52, wrong: 0.52, dish: 0.5, bed: 0.54 } : { warm: 0.42, cold: 0.5, tube: 0.52, wrong: 0.52, dish: 0.5, bed: 0.51 });
  const p = plate(canvas, LAB, k === "d" ? 16 / 9 : 1080 / 2200, ({ gl, u }) => {
    gl.uniform1f(u("change"), S.change);
    gl.uniform1f(u("alarm"), S.alarm);
    gl.uniform1f(u("dy"), S.was - p2.fit.y);
  });
  if (!p) return null;
  const p2 = p, { gl, bind, load, put } = p;
  /** Where each point of the label lies on flat paper, sixteen bits each way. @param {string} n */
  async function paper(n) {
    const im = new Image();
    im.src = `${base}label-${n}-${k}.webp`;
    await im.decode();
    const c = document.createElement("canvas"), w = im.width / 2, h = im.height;
    c.width = im.width;
    c.height = h;
    const x = /** @type {CanvasRenderingContext2D} */ (c.getContext("2d", { willReadFrequently: true }));
    x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, w, h).data, b = x.getImageData(w, 0, w, h).data, f = new Float32Array(w * h * 4);
    for (let i = 0; i < w * h; i++) f.set([(a[i * 4] * 256 + a[i * 4 + 1]) / 65535, (b[i * 4] * 256 + b[i * 4 + 1]) / 65535, a[i * 4 + 2] / 255, 1], i * 4);
    const t = /** @type {WebGLTexture} */ (gl.createTexture());
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, f);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
    return t;
  }
  /** @type {Map<string, Promise<[WebGLTexture, WebGLTexture]>>} */
  const got = new Map();
  const need = (/** @type {string} */ n) => {
    let q = got.get(n);
    if (!q) got.set(n, (q = Promise.all([load(`${base}${n}-${k}.webp`, true), paper(n)])));
    return q;
  };
  const cut = mover((v) => { S.change = v; p.lp.wake(); }, 1), ring = mover((v) => { S.alarm = v; p.lp.wake(); });
  let old = /** @type {WebGLTexture|null} */ (null), turn = 0;
  const ink = document.createElement("canvas");
  return {
    /** @param {string} n */
    async show(n) {
      const me = ++turn, [pic, map] = await need(n);
      if (me !== turn) return;
      bind(3, old ?? pic);
      bind(0, pic);
      bind(1, map);
      old = pic;
      S.was = p.fit.y;
      p.fit.y = high[n] ?? 0.5;
      p.lp.begin();
      cut(0, 0);
      await cut(1, 800);
    },
    warm: (/** @type {string[]} */ L) => Promise.allSettled(L.map(need)),
    alarm: (/** @type {boolean} */ on) => ring(on ? 1 : 0, 260),
    /** Prints the paper for a place: their label with as many signatures as have been given. The sheet has a second half,
     * used for a stranger's tube, and for their own tube beside the wristband.
     * @param {string} where @param {Mark} mark @param {number} signed @param {Mark} other */
    print(where, mark, signed, other) {
      ink.width = 2048;
      ink.height = 640;
      const x = /** @type {CanvasRenderingContext2D} */ (ink.getContext("2d")), round = where === "tube" || where === "wrong";
      x.clearRect(0, 0, 2048, 640);
      draw(x, 0, round, mark, "DF 0417", signed);
      if (where === "wrong") draw(x, 1024, true, other, "DF 0926", 2);
      if (where === "bed") draw(x, 1024, true, mark, "DF 0417", signed);
      bind(2, put(ink, true));
      p.lp.wake();
    },
  };
}
