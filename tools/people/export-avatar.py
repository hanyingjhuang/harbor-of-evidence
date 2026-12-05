# Fit one Rocketbox person to the game's figure skeleton and write a compact skinned mesh.
#   Blender -b -P export-avatar.py -- <Export/model.fbx> <out_dir> [lid gain, default 1.8]
# The game's skeleton is fixed (hips .862 m, legs .418 + .386, arms .270 + .234, head bone at 1.352 with
# the eye line .1735 above it). The person is posed to the skeleton's rest angles, scaled so the hip joints
# sit at .862 above the soles, and each limb is shifted onto the skeleton's joints. Every vertex keeps its
# three strongest game bones. Output: mesh.bin + mesh.json (game coordinates, y up, facing +z), with each
# material's color texture named for pack-avatar.py. The textures are read from ../Textures beside Export/.
import bpy, sys, os, math, json, struct, re
import mathutils
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
src, OUT = argv[0], argv[1]
LID_GAIN = float(argv[2]) if len(argv) > 2 else 1.8
os.makedirs(OUT, exist_ok=True)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.fbx(filepath=src)
TEX = os.path.join(os.path.dirname(src), "..", "Textures")
have = os.listdir(TEX) if os.path.isdir(TEX) else []
for im in bpy.data.images:
    if im.filepath and not im.has_data:
        name = os.path.basename(im.filepath.replace("\\", "/"))
        # Some exports name a variant (f110_head_color_a.tga) that ships as f110_head_color.tga.
        stem = os.path.splitext(name)[0]
        pick = name if name in have else next((h for h in have if os.path.splitext(h)[0] == stem.rsplit("_", 1)[0]), None)
        if pick:
            im.filepath = os.path.join(TEX, pick); im.reload()
rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
body = next(o for o in bpy.data.objects if o.type == "MESH")
BIP = lambda n: re.sub(r"^Bip\d+ ?", "", n)   # adults are Bip01, children Bip02
PB = {BIP(b.name): b for b in rig.pose.bones}

# ---- The game's rest skeleton, in game coordinates (x left, y up, z forward). ----
def blender(v):  # game -> Blender world (x, -z, y)
    return Vector((v[0], -v[2], v[1]))
def game(v):     # Blender world -> game
    return (v.x, v.z, -v.y)
a = .085; b = -.13
REST = {}
REST["hips"] = (0, .862, 0); REST["head"] = (0, 1.352, 0)
for side, s in (("R", -1), ("L", 1)):
    sh = (s * .186, 1.298, 0)
    el = (sh[0] + .27 * math.sin(s * a), sh[1] - .27 * math.cos(s * a), 0)
    fx, fy, fz = 0, -.234 * math.cos(b), -.234 * math.sin(b)
    wr = (el[0] + fx * math.cos(s * a) - fy * math.sin(s * a), el[1] + fx * math.sin(s * a) + fy * math.cos(s * a), el[2] + fz)
    hip = (s * .084, .862, 0)
    REST[side] = {"UpperArm": sh, "Forearm": el, "Hand": wr, "Thigh": hip, "Calf": (s * .084, .444, 0), "Foot": (s * .084, .058, 0)}
EYE_LINE = 1.352 + .1735

# ---- Pose the person to the rest angles (directions only; lengths are fitted later). ----
def head_w(name):
    return rig.matrix_world @ PB[name].head
def aim(name, child, target_dir):
    pb = PB[name]
    h, c = head_w(name), head_w(child)
    q = (c - h).normalized().rotation_difference(target_dir.normalized())
    axis, ang = q.to_axis_angle()
    ax = (rig.matrix_world.inverted().to_3x3() @ axis).normalized()
    m = pb.matrix.copy(); pivot = m.translation.copy()
    pb.matrix = mathutils.Matrix.Translation(pivot) @ mathutils.Matrix.Rotation(ang, 4, ax) @ mathutils.Matrix.Translation(-pivot) @ m
    bpy.context.view_layer.update()
bpy.context.view_layer.update()
for side in ("L", "R"):
    R = REST[side]
    for bone, child in (("UpperArm", "Forearm"), ("Forearm", "Hand"), ("Thigh", "Calf"), ("Calf", "Foot")):
        d = Vector(R[child]) - Vector(R[bone])
        aim(f"{side} {bone}", f"{side} {child}", blender(d))

# ---- Bake the posed mesh. ----
dg = bpy.context.evaluated_depsgraph_get()
ev = body.evaluated_get(dg)
me = ev.to_mesh()
mw = body.matrix_world
P = [mw @ v.co for v in me.vertices]
N = [(mw.to_3x3() @ v.normal).normalized() for v in me.vertices]
J = {k: head_w(k) for k in PB}

# Scale on the hips: hip joints .862 above the soles; center the pelvis.
hipz = (J["L Thigh"].z + J["R Thigh"].z) / 2
sole = min(p.z for p in P)
k = .862 / (hipz - sole)
cx = (J["L Thigh"].x + J["R Thigh"].x) / 2
cy = (J["L Thigh"].y + J["R Thigh"].y) / 2
def fit(v):
    return Vector(((v.x - cx) * k, (v.y - cy) * k, (v.z - sole) * k))
P = [fit(p) for p in P]
J = {n: fit(v) for n, v in J.items()}

# ---- Collapse the 80 bones to the game's 28. ----
GAME = {"Pelvis": 0, "Spine": 1, "Spine1": 1, "Spine2": 1, "L Clavicle": 1, "R Clavicle": 1, "Neck": 2, "Head": 2,
        "MNose": 2, "RCheek": 2, "LCheek": 2, "RMasseter": 2, "LMasseter": 2, "RCaninus": 2, "LCaninus": 2,
        "REye": 21, "LEye": 21, "REyeBlinkTop": 15, "LEyeBlinkTop": 15, "REyeBlinkBottom": 16, "LEyeBlinkBottom": 16,
        "RInnerEyebrow": 17, "ROuterEyebrow": 17, "LInnerEyebrow": 18, "LOuterEyebrow": 18, "MMiddleEyebrow": 2,
        "MJaw": 23, "MTongue": 23, "MBottomLip": 19, "RMouthBottom": 24, "LMouthBottom": 25,
        "MUpperLip": 20, "RUpperlip": 26, "LUpperlip": 27, "RMouthCorner": 26, "LMouthCorner": 27}
for side, base in (("R", 3), ("L", 6)):
    GAME[f"{side} UpperArm"] = base; GAME[f"{side} Forearm"] = base + 1; GAME[f"{side} Hand"] = base + 2
for side, base in (("R", 9), ("L", 12)):
    GAME[f"{side} Thigh"] = base; GAME[f"{side} Calf"] = base + 1; GAME[f"{side} Foot"] = base + 2; GAME[f"{side} Toe0"] = base + 2
def game_bone(name):
    n = BIP(name)
    if n in GAME: return GAME[n]
    if "Finger" in n: return GAME[n[0] + " Hand"]
    if n == "": return 0
    raise KeyError(name)
groups = {g.index: g.name for g in body.vertex_groups}
W = []
over = 0; lost = 0.0
for v in me.vertices:
    acc = {}
    for g in v.groups:
        if g.weight <= 0: continue
        gb = game_bone(groups[g.group]); acc[gb] = acc.get(gb, 0) + g.weight
    tot = sum(acc.values()) or 1
    top = sorted(acc.items(), key=lambda t: -t[1])
    if len(top) > 3 and top[3][1] / tot > .02: over += 1
    lost = max(lost, sum(w for _, w in top[3:]) / tot)
    top = top[:3]; s = sum(w for _, w in top)
    top = [(bb, w / s) for bb, w in top]
    # Rocketbox lids share their weight with the head; the game's blink squashes toward the eye line,
    # so the lid joints take a larger share for the lids to meet.
    lid = sum(w for bb, w in top if bb in (15, 16))
    if 0 < lid < 1:
        k2 = min(1.0, lid * LID_GAIN) / lid; rest = (1 - lid * k2) / (1 - lid)
        top = [(bb, w * (k2 if bb in (15, 16) else rest)) for bb, w in top]
    W.append(top)

# ---- The upper body keeps its own proportions: the game's skeleton takes this person's shoulder
# position, arm lengths and neck height (legs and hips stay the game's, which seats and ladders rely on).
G = lambda n: Vector(game(J[n]))
eyes = (G("LEye") + G("REye")) / 2
SH = [(abs(G("L UpperArm").x) + abs(G("R UpperArm").x)) / 2, (G("L UpperArm").y + G("R UpperArm").y) / 2 - .882,
      (G("L UpperArm").z + G("R UpperArm").z) / 2]
UP = ((G("L Forearm") - G("L UpperArm")).length + (G("R Forearm") - G("R UpperArm")).length) / 2
FO = ((G("L Hand") - G("L Forearm")).length + (G("R Hand") - G("R Forearm")).length) / 2
NECK = [0, eyes.y - .1735 - .882, G("Neck").z]
RIG = {"shoulder": [round(c, 4) for c in SH], "upper": round(UP, 4), "fore": round(FO, 4), "neck": [round(c, 4) for c in NECK]}
for side, s in (("R", -1), ("L", 1)):
    sh = (s * SH[0], .882 + SH[1], SH[2])
    el = (sh[0] + UP * math.sin(s * a), sh[1] - UP * math.cos(s * a), sh[2])
    fx, fy, fz = 0, -FO * math.cos(b), -FO * math.sin(b)
    REST[side].update({"UpperArm": sh, "Forearm": el, "Hand": (el[0] + fx * math.cos(s * a) - fy * math.sin(s * a), el[1] + fx * math.sin(s * a) + fy * math.cos(s * a), el[2] + fz)})
EYE_LINE = .882 + NECK[1] + .1735

# ---- Shift each limb onto the skeleton's joints (left/right averaged, head centered). ----
off = {i: Vector((0, 0, 0)) for i in range(28)}
for i in [2] + list(range(15, 28)):
    off[i] = Vector((-eyes.x, EYE_LINE - eyes.y, 0))
for side, base, lbase in (("R", 3, 9), ("L", 6, 12)):
    R = REST[side]
    for j, bone in enumerate(("UpperArm", "Forearm", "Hand")):
        off[base + j] = Vector(R[bone]) - G(f"{side} {bone}")
    for j, bone in enumerate(("Thigh", "Calf", "Foot")):
        off[lbase + j] = Vector(R[bone]) - G(f"{side} {bone}")
    off[lbase + 2].y = 0   # the soles stay on the ground
report = {"rig": RIG, "scale": k, "over3": over, "verts": len(me.vertices), "max_dropped_weight": round(lost, 3),
          "eye_shift_cm": round((EYE_LINE - eyes.y) * 100, 1),
          "offsets_cm": {i: [round(c * 100, 1) for c in off[i]] for i in (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14)}}
GP = []
for vi, p in enumerate(P):
    q = Vector(game(p))
    for bb, w in W[vi]: q += off[bb] * w
    GP.append(q)

# ---- Split at UV seams and write. ----
uvl = me.uv_layers.active.data
mats = [s.material.name if s.material else "none" for s in body.material_slots]
key2i, verts, faces_by_mat = {}, [], {}
me.calc_loop_triangles()
for tri in me.loop_triangles:
    ids = []
    for li in tri.loops:
        vi = me.loops[li].vertex_index; uv = uvl[li].uv
        key = (vi, tri.material_index, round(uv.x, 5), round(uv.y, 5))
        if key not in key2i:
            key2i[key] = len(verts); verts.append((vi, uv.x, 1 - uv.y))
        ids.append(key2i[key])
    faces_by_mat.setdefault(tri.material_index, []).append(ids)
n = len(verts)
buf = bytearray(); at = {}
at["position"] = len(buf)
for vi, u, v in verts:
    p = GP[vi]; buf += struct.pack("<3f", p.x, p.y, p.z)
at["normal"] = len(buf)
for vi, u, v in verts:
    nn = game(N[vi]); buf += struct.pack("<3b", *[max(-127, min(127, round(c * 127))) for c in nn])
while len(buf) % 4: buf += b"\0"
at["uv"] = len(buf)
for vi, u, v in verts:
    buf += struct.pack("<2f", u, v)
at["skin"] = len(buf)
for vi, u, v in verts:
    # Three game bones per vertex: b0 takes what b1 and b2 leave.
    w = W[vi] + [(W[vi][0][0], 0.0)] * (3 - len(W[vi]))
    w1, w2 = round(w[1][1] * 255), round(w[2][1] * 255)
    buf += struct.pack("<5B", w[0][0], w[1][0], w1, w[2][0], w2)
while len(buf) % 4: buf += b"\0"
groups_out = []
for mi, tris in sorted(faces_by_mat.items()):
    start = len(buf) // 2
    for t in tris: buf += struct.pack("<3H", *t)
    while len(buf) % 4: buf += b"\0"
    img = None
    mat = body.material_slots[mi].material
    for node in (mat.node_tree.nodes if mat and mat.node_tree else []):
        if node.type == "TEX_IMAGE" and node.image and "_color" in node.image.filepath:
            img = node.image
    # The role comes from the material or its texture: glasses and hair cards are "opacity" sheets.
    name = mats[mi] + " " + (os.path.basename(img.filepath) if img else "")
    role = "skin" if "_head" in name else "hair" if "opacity" in name else "cloth"
    groups_out.append({"role": role, "source": bpy.path.abspath(img.filepath) if img else None, "start": start, "count": len(tris) * 3})
open(os.path.join(OUT, "mesh.bin"), "wb").write(bytes(buf))
json.dump({"vertices": n, "rig": RIG, "at": at, "groups": groups_out, "report": report}, open(os.path.join(OUT, "mesh.json"), "w"), indent=1)
print("AVATAR_OK", json.dumps(report))
