# Shrink an exported glTF for the browser: keep only base-color textures, resize them to a power of two,
# save opaque ones as JPEG and cut-out ones as PNG, tag each material with a role, and copy the buffers.
# python3 tools/pack-model.py <src.gltf> <out_dir> <options: a JSON string, or a spec file with a "pack" entry>
import sys, os, json, shutil, urllib.parse
from PIL import Image
import numpy as np

src, out, arg = sys.argv[1], sys.argv[2], sys.argv[3]
opt = json.loads(arg) if arg.lstrip().startswith("{") else json.load(open(arg))["pack"]
base = os.path.dirname(src)
g = json.load(open(src))
os.makedirs(os.path.join(out, "tex"), exist_ok=True)

used, new_images, new_textures = {}, [], []
for m in g.get("materials", []):
    for k in ("normalTexture", "occlusionTexture", "emissiveTexture"):
        m.pop(k, None)
    pbr = m.setdefault("pbrMetallicRoughness", {})
    pbr.pop("metallicRoughnessTexture", None)
    role = next((r for key, r in opt.get("roles", {}).items() if key in m["name"]), opt.get("role", "cloth"))
    m["extras"] = {"role": role}
    t = pbr.get("baseColorTexture")
    if t is None:
        continue
    old = g["textures"][t["index"]]["source"]
    if old not in used:
        img = g["images"][old]
        path = os.path.join(base, urllib.parse.unquote(img["uri"]))
        im = Image.open(path)
        im.load()
        size = opt.get("sizes", {}).get(role, opt.get("size", 1024))
        side = min(size, 1 << (max(im.size) - 1).bit_length())
        rgba = np.array(im.convert("RGBA")).astype(np.float32)
        cut = im.mode in ("RGBA", "LA") and (rgba[..., 3] < 128).mean() > .001
        tint = opt.get("tints", {}).get(role)
        if role == "eye" and opt.get("calm_eyes"):
            # Darker, less red irises and whites without the pink veins.
            c = rgba[..., :3]; mx, mn = c.max(-1), c.min(-1); sat = (mx - mn) / np.maximum(mx, 1); lum = c @ np.array([.3, .59, .11])
            iris = (sat > .3)[..., None]; white = ((sat <= .3) & (lum > 110))[..., None]
            brown = lum[..., None] * 1.75 * np.array([1.16, .86, .66])
            calm = lum[..., None] + (c - lum[..., None]) * .3
            rgba[..., :3] = np.where(iris, brown, np.where(white, calm * 1.04, c))
            # A small catchlight up and to one side of each pupil, as a wet cornea shows.
            H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
            pupil = (lum < 40) & (rgba[..., 3] > 128)
            for half in (xx > yy, xx <= yy):
                sel = pupil & half
                if sel.sum() < 20: continue
                cy, cx = yy[sel].mean(), xx[sel].mean(); r = (sel.sum() / np.pi) ** .5
                d = np.hypot(xx - (cx - .9 * r), yy - (cy - .9 * r)); k = np.clip(1 - (d - .32 * r) / (.18 * r), 0, 1)[..., None]
                rgba[..., :3] = rgba[..., :3] * (1 - .9 * k) + np.array([246, 245, 240]) * .9 * k
        flat = opt.get("colors", {}).get(role)
        if flat:
            # Brows and lashes: one natural color, shaded a little by the original, shape kept in alpha.
            lum = rgba[..., :3] @ np.array([.3, .59, .11]) / 255
            rgba[..., :3] = np.array(flat, np.float32) * (.85 + .3 * lum)[..., None]
        for x0, y0, x1, y1 in opt.get("hide", {}).get(role, []):
            # Regions only the clothes ever cover: flat atlas background, so the file shows no body.
            H, W = rgba.shape[:2]
            rgba[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W), :3] = rgba[2, 2, :3]
        if tint:
            rgba[..., :3] *= np.array(tint, np.float32)
        im = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").resize((side, side), Image.LANCZOS)
        stem = "".join(ch if ch.isalnum() or ch in "-_" else "_" for ch in os.path.splitext(os.path.basename(img["uri"]))[0])
        name = stem + (".png" if cut else ".jpg")
        if cut:
            im.save(os.path.join(out, "tex", name), optimize=True)
        else:
            im.convert("RGB").save(os.path.join(out, "tex", name), quality=opt.get("quality", 84), optimize=True)
        used[old] = len(new_images)
        new_images.append({"uri": "tex/" + name, "mimeType": "image/png" if cut else "image/jpeg"})
        new_textures.append({"source": used[old]})
    t["index"] = used[old]
    if g["images"] and new_images[used[old]]["mimeType"] == "image/png":
        m["alphaMode"] = "MASK"

g["images"], g["textures"] = new_images, new_textures
g.pop("samplers", None)
for b in g["buffers"]:
    name = os.path.basename(b["uri"])
    shutil.copyfile(os.path.join(base, b["uri"]), os.path.join(out, name))
    b["uri"] = name
for n in g.get("nodes", []):
    n.pop("name", None)
g["asset"] = {"version": "2.0", "generator": g["asset"].get("generator", "")}
json.dump(g, open(os.path.join(out, opt.get("name", "model.gltf")), "w"), separators=(",", ":"))
total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(out) for f in fs)
print("PACKED", out, "bytes", total, [(i["uri"], os.path.getsize(os.path.join(out, i["uri"]))) for i in new_images])
