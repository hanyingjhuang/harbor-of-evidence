# Bake Microsoft Rocketbox motion clips onto the game's 15-bone figure skeleton.
#   Blender -b -P bake-clips.py -- <reference avatar .fbx> <out.json> <name>=<clip .fbx> ...
# Every frame stores, for each body bone, the rotation that takes the reference avatar's fitted rest pose
# (limbs aimed as export-avatar.py aims them before baking a mesh) to the clip's pose, in game coordinates
# (x left, y up, z forward), and the hip joints' offset from a straight-legged stance, scaled to the game's
# legs (.418 + .386 m). A clip that travels is made to loop in place: its steady drift is removed, its cycle
# starts at the left heel strike, and the distance one cycle covers is kept as "cycle" (game meters).
import bpy, sys, re, math, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
REF, OUT, CLIPS = argv[0], argv[1], [a.split("=", 1) for a in argv[2:]]
BONES = ["Pelvis", "Spine2", "Head", "R UpperArm", "R Forearm", "R Hand", "L UpperArm", "L Forearm", "L Hand",
         "R Thigh", "R Calf", "R Foot", "L Thigh", "L Calf", "L Foot"]
C = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))  # Blender world -> game
LEG = .418 + .386

# The game's rest limb directions, as in export-avatar.py.
a, b = .085, -.13
REST = {}
for side, s in (("R", -1), ("L", 1)):
    sh = (s * .186, 1.298, 0)
    el = (sh[0] + .27 * math.sin(s * a), sh[1] - .27 * math.cos(s * a), 0)
    fx, fy, fz = 0, -.234 * math.cos(b), -.234 * math.sin(b)
    wr = (el[0] + fx * math.cos(s * a) - fy * math.sin(s * a), el[1] + fx * math.sin(s * a) + fy * math.cos(s * a), el[2] + fz)
    REST[side] = {"UpperArm": sh, "Forearm": el, "Hand": wr, "Thigh": (s * .084, .862, 0), "Calf": (s * .084, .444, 0), "Foot": (s * .084, .058, 0)}
blender = lambda v: Vector((v[0], -v[2], v[1]))


def load(path):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for x in list(bpy.data.actions):
        bpy.data.actions.remove(x)
    bpy.ops.import_scene.fbx(filepath=path)
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    return rig, {re.sub(r"^Bip\d+ ?", "", x.name): x for x in rig.pose.bones}


# ---- Reference: the avatar in the pose its mesh was baked in. ----
rig, PB = load(REF)
head_w = lambda n: rig.matrix_world @ PB[n].head
def aim(name, child, d):
    pb = PB[name]
    q = (head_w(child) - head_w(name)).normalized().rotation_difference(d.normalized())
    axis, ang = q.to_axis_angle()
    ax = (rig.matrix_world.inverted().to_3x3() @ axis).normalized()
    m = pb.matrix.copy(); piv = m.translation.copy()
    pb.matrix = Matrix.Translation(piv) @ Matrix.Rotation(ang, 4, ax) @ Matrix.Translation(-piv) @ m
    bpy.context.view_layer.update()
bpy.context.view_layer.update()
for side in ("L", "R"):
    R = REST[side]
    for bone, child in (("UpperArm", "Forearm"), ("Forearm", "Hand"), ("Thigh", "Calf"), ("Calf", "Foot")):
        aim(f"{side} {bone}", f"{side} {child}", blender(Vector(R[child]) - Vector(R[bone])))
REFQ = {n: (rig.matrix_world @ PB[n].matrix).to_quaternion() for n in BONES}

out = {"bones": BONES, "clips": {}}
for name, path in CLIPS:
    rig, PB = load(path)
    act, sc, mw = rig.animation_data.action, bpy.context.scene, rig.matrix_world
    f0, f1 = int(round(act.frame_range[0])), int(round(act.frame_range[1]))
    frames = []
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        w = {n: mw @ PB[n].matrix for n in BONES}
        hip = (w["L Thigh"].translation + w["R Thigh"].translation) / 2
        frames.append({"q": [w[n].to_quaternion() for n in BONES], "hip": hip,
                       "lf": w["L Foot"].translation, "rf": w["R Foot"].translation})
    sc.frame_set(f0)
    leg = ((mw @ PB["L Calf"].head) - (mw @ PB["L Thigh"].head)).length + ((mw @ PB["L Foot"].head) - (mw @ PB["L Calf"].head)).length
    k = LEG / leg
    ankle = min(min(fr["lf"].z, fr["rf"].z) for fr in frames)
    N = len(frames) - 1
    travel = frames[-1]["hip"] - frames[0]["hip"]; travel.z = 0
    moving = travel.length > .3
    # The last frame repeats the first, so a loop uses frames 0 .. N-1.
    body = frames[:N] if N > 0 else frames
    step = 3 if len(body) > 300 else 2 if len(body) > 120 else 1
    drift = [travel * (i / N) if moving else Vector((0, 0, 0)) for i in range(len(body))]
    mean = sum(((fr["hip"] - d) for fr, d in zip(body, drift)), Vector((0, 0, 0))) / len(body)
    start = 0
    if moving:
        fwd = travel.normalized()
        start = max(range(len(body)), key=lambda i: (body[i]["lf"] - body[i]["hip"]).dot(fwd))
    order = [(start + i) % len(body) for i in range(0, len(body), step)]
    Q, H, prev = [], [], [None] * len(BONES)
    for i in order:
        fr = body[i]
        for j, n in enumerate(BONES):
            d = fr["q"][j] @ REFQ[n].inverted()
            g = (C @ d.to_matrix() @ C.transposed()).to_quaternion()
            if prev[j] is not None and g.dot(prev[j]) < 0:
                g = -g
            prev[j] = g
            Q += [round(g.x, 3), round(g.y, 3), round(g.z, 3), round(g.w, 3)]
        off = fr["hip"] - drift[i]
        dx, dy, dz = (off.x - mean.x) * k, (fr["hip"].z - (leg + ankle)) * k, (off.y - mean.y) * k
        H += [round(dx, 3), round(dy, 3), round(-dz, 3)]
    dur = N / sc.render.fps
    out["clips"][name] = {"fps": sc.render.fps / step, "n": len(order), "cycle": round(travel.length * k, 4) if moving else 0,
                          "speed": round(travel.length * k / dur, 4) if moving else 0, "q": Q, "hip": H}
    print("CLIP", name, "frames", len(order), "cycle", out["clips"][name]["cycle"], "speed", out["clips"][name]["speed"], "start", start,
          "hip drop", round(sum(H[1::3]) / len(order), 3), "ankle", round(ankle * k, 3))
json.dump(out, open(OUT, "w"), separators=(",", ":"))
print("BAKED", OUT)
