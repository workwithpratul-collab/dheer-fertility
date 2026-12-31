"""Turns the finished renders into the pictures the site uses. python3 tools/art.py <folder of renders>"""
import os, sys
import numpy as np
from PIL import Image
S = sys.argv[1]; os.makedirs("public/art", exist_ok=True); os.makedirs("public/lab", exist_ok=True)
def save(im, to, q=82, w=None):
    if w and im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"public/{to}.webp", quality=q, method=6); print(to, im.size, os.path.getsize(f"public/{to}.webp") // 1024, "KB")
pic = lambda n: Image.open(f"{S}/b-{n}.webp").convert("RGB")
for k in "dp":
    save(pic(f"swing-{k}"), f"art/swing-{k}", 80, 2400 if k == "d" else 1000)
    for on in (0, 1): save(pic(f"flowers-{on}-{k}"), f"art/flowers-{on}-{k}", 82, 1920 if k == "d" else 1080)
    for n in ("tube", "wrong", "dish", "warm", "cold", "bed"):
        save(pic(f"{n}-{k}"), f"lab/{n}-{k}", 80, 1920 if k == "d" else 1080)
        c = np.load(f"{S}/b-{n}-{k}-uv.npz")["c"].astype(np.float32); a = np.clip(c[..., 2:3], 0, 1); uv = c[..., :2] / np.maximum(a, 1e-3); uv[..., 0] /= 2   # two labels lie side by side on one sheet: theirs, then a stranger's
        m = a[..., 0]; ok = m > .9; full = uv * ok[..., None]
        for _ in range(6):   # carry the address a little past the edge, so the rim stays clean
            w = ok.astype(np.float32); s = np.zeros_like(full); t = np.zeros_like(w)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): s += np.roll(full * w[..., None], (dy, dx), (0, 1)); t += np.roll(w, (dy, dx), (0, 1))
            new = ~ok & (t > 0); full[new] = s[new] / t[new][:, None]; ok |= new
        q = np.clip(full * 65535 + .5, 0, 65535).astype(np.uint16); L = np.zeros((*m.shape, 3), np.uint8); H = L.copy(); L[..., 0], L[..., 1], L[..., 2] = q[..., 0] >> 8, q[..., 0] & 255, m * 255; H[..., 0], H[..., 1] = q[..., 1] >> 8, q[..., 1] & 255
        im = Image.fromarray(np.concatenate([L, H], 1)); im.save(f"public/lab/label-{n}-{k}.webp", lossless=True, method=6)
# the plain wall behind every answer: the empty top of the flower picture, laid beside its own mirror image
p = pic("flowers-0-p"); w = p.crop((0, 0, p.width, round(p.height * .235))); W = Image.new("RGB", (w.width * 2, w.height)); W.paste(w, (0, 0)); W.paste(w.transpose(Image.FLIP_LEFT_RIGHT), (w.width, 0)); save(W, "art/wall", 78, 1800)
