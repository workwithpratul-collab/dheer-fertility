// The living thing in the middle of the journey: two rounds, then eggs, then one cell that divides.
import { calm, loop } from "./gl.js";
const N = 12;
const VERT = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 R; uniform float T, Z, ZA, K, GL; uniform int C; uniform vec2 M; uniform vec4 S[${N}]; uniform float H[${N}];
mat3 rot; 
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h*h*h*k/6.; }
float h31(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float map(vec3 p){ float d = 9.; for(int i=0;i<C;i++){ d = smin(d, length(p-S[i].xyz)-S[i].w, K); } return d; }
float tint(vec3 p){ float s = 0., w = 0.; for(int i=0;i<C;i++){ float q = exp(-7.*(length(p-S[i].xyz)-S[i].w)); s += q*H[i]; w += q; } return s/max(w,1e-4); }
vec3 nor(vec3 p){ vec2 e = vec2(.004,-.004); return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx)); }
void main(){
  vec2 uv = v * R / min(R.x, R.y);
  vec3 deep = vec3(.0824,.2235,.1882), back = mix(deep, vec3(.115,.31,.262), exp(-1.5*dot(uv,uv)));
  vec3 ro = vec3(0,0,4.6), rd = normalize(vec3(uv*.345, -1.)), col = back;
  float cy = cos(M.x), sy = sin(M.x), cx = cos(M.y), sx = sin(M.y);
  rot = mat3(cy,0,-sy, 0,1,0, sy,0,cy) * mat3(1,0,0, 0,cx,sx, 0,-sx,cx);
  ro = rot*ro; rd = rot*rd;
  vec3 L = rot*normalize(vec3(-.55,.75,.6)), B = rot*normalize(vec3(.7,-.15,-.75));
  float bb = dot(ro,rd), near = length(ro+rd*-bb), halo = 0., t = max(0.,-bb-1.4), d = 1.; bool hit = false;
  if(near < 1.42) for(int i=0;i<40;i++){ vec3 p = ro+rd*t; d = map(p); halo += .012/(.03+max(d,0.)*max(d,0.)*9.); if(d<.0025){ hit = true; break; } t += d*.9; if(t>-bb+1.4) break; }
  halo *= smoothstep(1.42,1.1,near);
  col += vec3(.95,.58,.16)*max(halo-.16,0.)*.06*GL;
  if(hit){
    vec3 p = ro+rd*t, n = nor(p); float g = noise(p*26.)*.6+noise(p*58.)*.4, wide = noise(p*5.+3.);
    n = normalize(n + (vec3(noise(p*30.),noise(p*30.+9.),noise(p*30.+19.))-.5)*.16);
    float warm = tint(p), f = pow(1.-max(dot(n,-rd),0.),2.4), dif = max(dot(n,L)*.6+.4,0.);
    float thin = clamp(map(p+rd*.34)*-2.6,0.,1.), sss = pow(clamp(dot(rd,-B)*.5+.5,0.,1.),2.)*(1.-thin);
    vec3 A = mix(vec3(.93,.88,.78), vec3(.96,.60,.15), warm), C = mix(vec3(.72,.55,.42), vec3(.70,.24,.04), warm);
    vec3 c = mix(C*.5, A, dif)*(.84+.24*g)*(.9+.2*wide);
    c += A*max(dot(n,B)*.7+.3,0.)*.38 + mix(vec3(1.,.95,.86),vec3(1.,.74,.32),warm)*(f*.62+sss*.16);
    c += pow(max(dot(reflect(rd,n),L),0.),38.)*.42;
    float crease = clamp(map(p+n*.12)/.12,0.,1.); c *= mix(.5,1.,crease);
    c = mix(c, back, smoothstep(4.6,6.4,t)*.4); col = mix(col, c, smoothstep(.0,.2,dot(nor(p),-rd)));
  }
  if(ZA > .01){ // the clear shell around the egg
    float b = dot(ro,rd), q = b*b-(dot(ro,ro)-Z*Z), edge = sqrt(max(dot(ro,ro)-b*b,0.))/Z;
    float ring = smoothstep(.80,.97,edge)*(1.-smoothstep(.985,1.0,edge)), inner = smoothstep(.70,.86,edge)*(1.-smoothstep(.86,.92,edge));
    if(q > 0.){ vec3 p = ro+rd*(-b-sqrt(q)), n = p/Z; float s = pow(max(dot(reflect(rd,n),L),0.),60.);
      col += ZA*(vec3(.80,.93,.86)*(ring*.44+inner*.10+.025)+s*.5+vec3(1.,.75,.4)*ring*max(dot(n,B),0.)*.6); }
  }
  for(int i=0;i<14;i++){ float k = float(i); vec2 c = vec2(sin(k*12.9+T*.05*(1.+fract(k*.37))),cos(k*7.7+T*.04*(1.+fract(k*.61))))*vec2(1.5,1.1)*(.55+.45*fract(k*.713)); c *= R/min(R.x,R.y)*.8; float r = .006+.016*fract(k*.27); col += vec3(.9,.8,.55)*smoothstep(r,0.,length(uv-c))*.16; }
  col += (h31(vec3(gl_FragCoord.xy,T))-.5)*.012;
  col = mix(deep, col, smoothstep(1.,.45,abs(v.x))*smoothstep(1.,.6,abs(v.y)));
  o = vec4(col,1.);
}`;
/** @typedef {{s:number[][], z:number, za:number, k:number, g:number}} Look */
const ball = (/** @type {number} */ n, /** @type {number} */ r, /** @type {number} */ R, warm = 1) => Array.from({ length: n }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * q * R, y * R, Math.sin(a) * q * R, r, warm];
});
const cube = (/** @type {number} */ n, /** @type {number} */ d, /** @type {number} */ r) => [[-1, -1, 1], [1, 1, 1], [1, -1, -1], [-1, 1, -1], [1, -1, 1], [-1, 1, 1], [-1, -1, -1], [1, 1, -1]].slice(0, n).map(([x, y, z]) => [x * d, y * d, z * d, r, 1]);
/** @type {Look[]} */
const LOOKS = [
  { s: [[-0.56, 0.06, 0, 0.5, 0], [0.56, -0.06, 0, 0.5, 1]], z: 1, za: 0, k: 0.12, g: 0.7 },
  { s: [[-0.36, 0.05, 0.12, 0.47, 0], [0.36, -0.05, -0.12, 0.47, 1]], z: 1.06, za: 0.55, k: 0.1, g: 0.8 },
  { s: [[0, 0, 0.3, 0.42, 1], [-0.68, 0.3, 0, 0.34, 1], [0.66, 0.36, -0.1, 0.36, 1], [-0.5, -0.5, 0.1, 0.32, 1], [0.5, -0.5, 0.15, 0.37, 1], [0.05, 0.74, -0.1, 0.29, 1], [0, -0.86, -0.1, 0.22, 1], [-1.0, -0.2, -0.3, 0.2, 1], [1.04, -0.14, -0.3, 0.22, 1]], z: 1.1, za: 0, k: 0.07, g: 0.9 },
  { s: [[0, 0, 0, 0.68, 1]], z: 0.98, za: 1, k: 0.1, g: 1 },
  { s: cube(8, 0.3, 0.335), z: 0.99, za: 1, k: 0.06, g: 1 },
  { s: [...ball(11, 0.25, 0.64), [0.28, 0.2, 0.42, 0.3, 0]], z: 1.02, za: 0.8, k: 0.16, g: 1.25 },
  { s: [[-0.4, 0, 0, 0.5, 0], [0.4, 0, 0, 0.5, 1]], z: 1, za: 0, k: 0.34, g: 1.7 },
];
/** One, two, four, eight: shown one after another when the lab is on. @type {Look[]} */
const SPLIT = [LOOKS[3], { ...LOOKS[4], s: [[-0.33, 0, 0, 0.47, 1], [0.33, 0, 0, 0.47, 1]] }, { ...LOOKS[4], s: cube(4, 0.3, 0.4) }, LOOKS[4]];
/** @param {HTMLCanvasElement} canvas */
export function makeCell(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [type, src] of /** @type {[number, string][]} */ ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]])) {
    const s = /** @type {WebGLShader} */ (gl.createShader(type));
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["R", "T", "Z", "ZA", "K", "GL", "M", "S", "H", "C"].map((n) => [n, gl.getUniformLocation(pr, n)]));
  // x y z r warm, where it is and how fast it moves: soft springs, so a cell wobbles when it divides
  const now = new Float32Array(N * 5), go = new Float32Array(N * 5), all = [1, 0, 0.1, 0.7], S = new Float32Array(N * 4), H = new Float32Array(N);
  let step = 0, since = 0, last = 0, mx = 0, my = 0, rx = 0, ry = 0, first = true;
  const look = (/** @type {number} */ ms) => (step === 4 && !calm() ? SPLIT[Math.min(3, Math.floor((ms - since) / 950))] : LOOKS[step]);
  const draw = (/** @type {number} */ ms) => {
    const dt = Math.min(0.033, Math.max(0.001, (ms - last) / 1000)), t = calm() ? 2 : ms / 1000, w = look(ms), jump = first || calm() || location.search.includes("probe");
    let used = 1;
    last = ms;
    first = false;
    for (let i = 0; i < N; i++) {
      // a new cell starts inside the one it came from
      const to = w.s[i] ?? [...(w.s[i % w.s.length] ?? [0, 0, 0]).slice(0, 3), 0, w.s[i % w.s.length]?.[4] ?? 1];
      for (let j = 0; j < 5; j++) {
        const k = i * 5 + j;
        if (jump) now[k] = to[j];
        else {
          go[k] += ((to[j] - now[k]) * 42 - go[k] * 8.5) * dt;
          now[k] += go[k] * dt;
        }
      }
      const b = now[i * 5 + 3], sway = calm() ? 0 : 0.022;
      S.set([now[i * 5] + Math.sin(t * 0.9 + i * 1.7) * sway, now[i * 5 + 1] + Math.cos(t * 0.8 + i * 2.3) * sway, now[i * 5 + 2], Math.max(0, b * (1 + Math.sin(t * 1.3 + i) * 0.012))], i * 4);
      H[i] = now[i * 5 + 4];
      if (S[i * 4 + 3] > 0.01) used = i + 1;
    }
    gl.uniform1i(U.C, used);
    [w.z, w.za, w.k, w.g].forEach((x, i) => (all[i] += (x - all[i]) * (jump ? 1 : 1 - Math.exp(-dt * 4))));
    rx += (mx - rx) * 0.05;
    ry += (my - ry) * 0.05;
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.Z, all[0]);
    gl.uniform1f(U.ZA, all[1]);
    gl.uniform1f(U.K, all[2]);
    gl.uniform1f(U.GL, all[3]);
    gl.uniform2f(U.M, rx * 0.6 + (calm() ? 0.2 : Math.sin(t * 0.22) * 0.5), ry * 0.4 + 0.12);
    gl.uniform4fv(U.S, S);
    gl.uniform1fv(U.H, H);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const L = loop(canvas, draw, (scale) => {
    const W = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio, 1.5, Math.sqrt(1.1e6 / Math.max(1, W * h))) * scale;
    canvas.width = Math.max(2, Math.round(W * d));
    canvas.height = Math.max(2, Math.round(h * d));
  });
  canvas.addEventListener("webglcontextlost", () => canvas.classList.add("gone"));
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  new IntersectionObserver(([e]) => L.show(e.isIntersecting)).observe(canvas);
  L.begin();
  return {
    /** @param {number} n */
    to(n) {
      if (n === step) return;
      step = n;
      since = performance.now();
      L.wake();
    },
  };
}
