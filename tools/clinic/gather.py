"""Turns finished renders into the pictures the site uses. python3 tools/clinic/gather.py <render folder> [prefix]"""
import sys, os
import numpy as np
from PIL import Image
S, P = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "c"
pic = lambda n: Image.open(f"{S}/{P}-{n}.webp").convert("RGB")
def save(im, to, q): im.save(f"public/{to}.webp", quality=q, method=6); print(to, im.size, os.path.getsize(f"public/{to}.webp") // 1024, "KB")
for k in "dp":
    for l, g in (("dawn", 1.), ("morning", .80)): save(pic(f"room-{l}-{k}").point([round(255 * (i / 255) ** g) for i in range(256)] * 3), f"room/{l}-{k}", 84)   # the morning is lifted a little, so dark letters read well on it
    for i, l in ((0, "off"), (1, "on")): save(pic(f"wall-{l}-{k}"), f"lab/wall-{l}-{k}", 80)
    for n in ("tube", "wrong", "dish", "warm", "cold", "bed"):
        save(pic(f"{n}-{k}"), f"lab/{n}-{k}", 80)
        c = np.load(f"{S}/{P}-{n}-{k}-uv.npz")["c"].astype(np.float32); a = np.clip(c[..., 2:3], 0, 1); uv = c[..., :2] / np.maximum(a, 1e-3); uv[..., 0] /= 2   # two labels lie side by side on one sheet: theirs, then a stranger's
        m = a[..., 0]; ok = m > .9; full = uv * ok[..., None]
        for _ in range(6):   # carry the address a little past the edge, so the rim stays clean
            w = ok.astype(np.float32); s = np.zeros_like(full); t = np.zeros_like(w)
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): s += np.roll(full * w[..., None], (dy, dx), (0, 1)); t += np.roll(w, (dy, dx), (0, 1))
            new = ~ok & (t > 0); full[new] = s[new] / t[new][:, None]; ok |= new
        q = np.clip(full * 65535 + .5, 0, 65535).astype(np.uint16); L = np.zeros((*m.shape, 3), np.uint8); H = L.copy(); L[..., 0], L[..., 1], L[..., 2] = q[..., 0] >> 8, q[..., 0] & 255, m * 255; H[..., 0], H[..., 1] = q[..., 1] >> 8, q[..., 1] & 255
        im = Image.fromarray(np.concatenate([L, H], 1)); im.save(f"public/lab/label-{n}-{k}.webp", lossless=True, method=6); print("label", n, k, im.size, os.path.getsize(f"public/lab/label-{n}-{k}.webp") // 1024, "KB")
