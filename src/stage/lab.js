import { PATHS } from "../ui/marks.js";
import { calm, loop, open } from "./gl.js";

const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D A, B, C, D; uniform vec4 view; uniform float t;
vec2 at(){ return view.xy + (vec2(v.x, 1. - v.y) - .5) * view.zw; } vec3 lin(vec3 c){ return pow(c, vec3(2.2)); } vec3 fin(vec3 c){ return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
const LAB = `${HEAD} uniform float change, alarm, dy;
void main(){ vec2 p = at(); vec3 c = lin(texture(A, p).rgb); vec3 u = texture(B, p).rgb; if (u.b > .5) { vec4 k = texture(C, vec2(u.r, 1. - u.g)); c = mix(c, c * k.rgb * 1.02, k.a * smoothstep(.55, .98, u.b)); }
  c = mix(lin(texture(D, p + vec2(0., dy)).rgb), c, change); float g = dot(c, vec3(.3, .6, .1)); c = mix(c, vec3(g * 1.25, g * .52, g * .30), alarm * .62); o = vec4(fin(c), 1.); }`;
const WALL = `${HEAD} uniform sampler2D S; uniform vec4 grid; uniform float low;
void main(){ vec2 p = at(); vec2 q = (p - vec2(.5, low)) * vec2(grid.z, grid.w) / .1; vec2 c = q + grid.xy * .5; vec2 i = floor(c); float a = 0., b = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 j = i + vec2(x, y); if (j.x < 0. || j.y < 0. || j.x >= grid.x || j.y >= grid.y) continue; float d = length(c - j - .5), w = exp(-d * d * 7.); a += texelFetch(S, ivec2(j), 0).r * w; b += w; }
  float k = a / max(b, .55); k = clamp(k, 0., 1.); vec3 off = lin(texture(A, p).rgb), on = lin(texture(B, p).rgb); o = vec4(fin(mix(off, on, k * k * (3. - 2. * k))), 1.); }`;
/** @param {HTMLCanvasElement} canvas @param {string} frag @param {number} ratio @param {(g:NonNullable<ReturnType<typeof open>>)=>void} each */
function plate(canvas, frag, ratio, each) {
  const g = open(canvas, frag);
  if (!g) return null;
  const { gl, u } = g;
  ["A", "B", "C", "D", "S"].forEach((n, i) => gl.uniform1i(u(n), i));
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
/** A hundred lights in a wall. @param {HTMLCanvasElement} canvas @param {string} base @param {"d"|"p"} k */
export function makeWall(canvas, base, k) {
  const cols = k === "d" ? 20 : 10, rows = 100 / cols, ratio = k === "d" ? 16 / 9 : 1080 / 2200, wide = k === "d" ? 2.24 : 1.22;
  const now = new Float32Array(100), to = new Float32Array(100), wait = new Float32Array(100), px = new Uint8Array(100);
  let started = 0, dirty = true;
  const p = plate(canvas, WALL, ratio, ({ gl, u }) => {
    if (k === "p" && p) {
      // on a short phone the lights move down until they clear the words above them
      const h = Math.min(1, ratio / (canvas.width / canvas.height));
      p.fit.y = Math.min(0.5, 0.247 + h / 2 - (152 / canvas.clientHeight) * h);
    }
    gl.uniform4f(u("grid"), cols, rows, wide, wide / ratio);
    gl.uniform1f(u("low"), 0.5 - (k === "d" ? 0.03 : 0.13) / (wide / ratio));
    const ms = performance.now() - started;
    let busy = false;
    for (let i = 0; i < 100; i++) {
      if (calm()) now[i] = to[i];
      else if (ms > wait[i] && Math.abs(now[i] - to[i]) > 0.002) now[i] += (to[i] - now[i]) * 0.11;
      if (Math.abs(now[i] - to[i]) > 0.002) busy = true;
      px[i] = Math.round(now[i] * 255);
    }
    if (busy || dirty) {
      dirty = false;
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, state);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    }
  });
  if (!p) return null;
  if (k === "d") p.fit.least = 0.94;
  const { gl, bind, load } = p, state = /** @type {WebGLTexture} */ (gl.createTexture());
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, state);
  for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
  return {
    async start() {
      bind(0, await load(`${base}wall-off-${k}.webp`, true, gl.MIRRORED_REPEAT));
      bind(1, await load(`${base}wall-on-${k}.webp`, true, gl.MIRRORED_REPEAT));
      p.lp.begin();
    },
    /** @param {number[]} which */
    light(which) {
      const on = new Set(which);
      started = performance.now();
      which.forEach((c, i) => (wait[c] = (i / which.length) * 1500));
      for (let i = 0; i < 100; i++) {
        to[i] = on.has(i) ? 1 : 0;
        if (!to[i]) wait[i] = 0;
      }
      dirty = true;
      p.lp.wake();
    },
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
  x.fillStyle = "#12482f";
  x.fill(new Path2D(PATHS[mark]));
  x.restore();
  x.fillStyle = "#10201a";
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
  const high = /** @type {Record<string, number>} */ (k === "d" ? { warm: 0.35, cold: 0.38, tube: 0.52, wrong: 0.52, dish: 0.52, bed: 0.54 } : {});
  const p = plate(canvas, LAB, k === "d" ? 16 / 9 : 1.08, ({ gl, u }) => {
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
