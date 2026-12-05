# Make a gray-haired copy of a packed avatar: the hair sheet and the hair texels of the head texture
# drawn toward silver.  python3 -I gray-variant.py <packed_dir> <out_dir> <amount 0-1>
import sys, os, json, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out, amount = sys.argv[1], sys.argv[2], float(sys.argv[3])
os.makedirs(out, exist_ok=True)
m = json.load(open(os.path.join(src, "mesh.json")))
raw = open(os.path.join(src, "mesh.bin"), "rb").read()
shutil.copyfile(os.path.join(src, "mesh.bin"), os.path.join(out, "mesh.bin"))
def silver(rgb):
    lum = rgb @ np.array([.3, .59, .11])
    return np.clip(lum * .55 + 125, 0, 225)[..., None] * np.array([1, .985, .96])
def scalp_mask(W, H, g, rgb):
    # Hair texels of the head texture: on the crown, the back or beside the face, and clearly darker
    # than the face's own skin (sampled from the cheeks), so forehead and ears stay skin.
    n = m["vertices"]
    P = np.frombuffer(raw, np.float32, n * 3, m["at"]["position"]).reshape(n, 3)
    UV = np.frombuffer(raw, np.float32, n * 2, m["at"]["uv"]).reshape(n, 2)
    I = np.frombuffer(raw, np.uint16, g["count"], g["start"] * 2).reshape(-1, 3)
    eye = .882 + m["rig"]["neck"][1] + .1735
    near = P[abs(P[:, 1] - eye) < .02]; front = near[:, 2].max() if len(near) else .1
    # Long hair can be painted down the back; the neck itself, a cylinder under the jaw, stays skin.
    neck = (np.hypot(P[:, 0], P[:, 2] - m["rig"]["neck"][2]) < .075) & (P[:, 1] < eye - .06)
    hairy = (P[:, 1] > eye + .02) | (((P[:, 2] < front - .09) | (abs(P[:, 0]) > .065)) & (P[:, 1] > eye - .70) & ~neck)
    cheek = (P[:, 1] < eye - .015) & (P[:, 1] > eye - .06) & (abs(P[:, 0]) > .02) & (abs(P[:, 0]) < .05) & (P[:, 2] > front - .04)
    def raster(sel, any_vertex=False):
        mask = Image.new("L", (W, H), 0); d = ImageDraw.Draw(mask)
        for t in I:
            if (sel[t].any() if any_vertex else sel[t].all()): d.polygon([(UV[k, 0] * W, UV[k, 1] * H) for k in t], fill=255)
        return np.array(mask) > 127
    lum = rgb @ np.array([.3, .59, .11])
    c = raster(cheek); skin = np.median(lum[c]) if c.any() else 150
    dark = np.clip((skin - 18 - lum) / 30, 0, 1)
    # Far from the face (below the ears or well behind them) no skin shows, so light tips go gray too.
    far = hairy & ((P[:, 1] < eye - .12) | (P[:, 2] < front - .15))
    blur = lambda b: np.array(Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
    return np.maximum(blur(raster(hairy)) * dark, blur(raster(far, True)))[..., None]
for g in m["groups"]:
    im = Image.open(os.path.join(src, g["tex"])).convert("RGBA"); a = np.array(im).astype(np.float32)
    if g["role"] == "hair": k = amount
    elif g["role"] == "skin": k = scalp_mask(im.width, im.height, g, a[..., :3]) * amount
    else: k = 0
    a[..., :3] = a[..., :3] * (1 - k) + silver(a[..., :3]) * k
    res = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
    if g["tex"].endswith(".png"): res.save(os.path.join(out, g["tex"]), optimize=True)
    else: res.convert("RGB").save(os.path.join(out, g["tex"]), quality=84, optimize=True)
json.dump(m, open(os.path.join(out, "mesh.json"), "w"), separators=(",", ":"))
print("GRAY", out, sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)))
