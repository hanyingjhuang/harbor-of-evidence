# Pack one exported avatar for the browser: copy mesh.bin, shrink its color textures (skin and clothing
# as JPEG, hair, lash and glasses sheets as PNG with alpha), and write the manifest. Each texture gets its
# own file, named for its role (cloth.jpg, cloth2.jpg for a helmet or a tool, and so on).
#   python3 -I pack-avatar.py <export_dir> <out_dir> [json options: {"size":512}]
import sys, os, json, shutil
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
opt = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
size = opt.get("size", 512)
os.makedirs(out, exist_ok=True)
m = json.load(open(os.path.join(src, "mesh.json")))
shutil.copyfile(os.path.join(src, "mesh.bin"), os.path.join(out, "mesh.bin"))
files, count = {}, {}
for g in m["groups"]:
    source = g.pop("source"); cut = g["role"] == "hair"
    if source in files:
        g["tex"], g["cut"] = files[source]; continue
    count[g["role"]] = count.get(g["role"], 0) + 1
    im = Image.open(source); im.load()
    w, h = im.size
    k = size / max(w, h)
    im = im.convert("RGBA").resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    name = g["role"] + (str(count[g["role"]]) if count[g["role"]] > 1 else "") + (".png" if cut else ".jpg")
    if cut:
        im.save(os.path.join(out, name), optimize=True)
    else:
        im.convert("RGB").save(os.path.join(out, name), quality=84, optimize=True)
    g["tex"] = name; g["cut"] = cut; files[source] = (name, cut)
m.pop("report", None)
json.dump(m, open(os.path.join(out, "mesh.json"), "w"), separators=(",", ":"))
total = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
print("PACKED", out, total, sorted(os.listdir(out)))
