# Build one CC0 MakeHuman villager in Blender with MPFB, pose the arms down, bake the pose and
# export a static glTF with one diffuse texture per material. Run headless:
#   blender -b -P tools/build-villager.py -- <out_dir> "$(cat tools/fisherman.json)"
import bpy, os, sys, json, math

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, SPEC = argv[0], json.loads(argv[1])
os.makedirs(OUT, exist_ok=True)

from bl_ext.blender_org.mpfb.services.humanservice import HumanService
from bl_ext.blender_org.mpfb.services.locationservice import LocationService

DATA = LocationService.get_user_data()
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

macro = {"gender": SPEC["gender"], "age": SPEC["age"], "muscle": SPEC.get("muscle", .5), "weight": SPEC.get("weight", .5),
         "proportions": .5, "height": SPEC.get("height", .5), "cupsize": .5, "firmness": .5,
         "race": {"asian": 1.0, "caucasian": 0.0, "african": 0.0}}
body = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True,
                                 feet_on_ground=True, scale=0.1, macro_detail_dict=macro)
body.name = "body"
# A gentle resting expression from the bundled expression units, loaded before the parts are fitted.
from bl_ext.blender_org.mpfb.services.targetservice import TargetService
UNITS = os.path.join(LocationService.get_mpfb_data("targets"), "expression", "units", "asian")
for unit, weight in SPEC.get("expr", {}).items():
    path = os.path.join(UNITS, unit + ".target.gz")
    assert os.path.exists(path), path
    TargetService.load_target(body, path, weight=weight, name="ex-" + unit)
HumanService.add_builtin_rig(body, "game_engine", import_weights=True)

def part(kind, rel):
    path = os.path.join(DATA, rel)
    assert os.path.exists(path), path
    return HumanService.add_mhclo_asset(path, body, asset_type=kind, subdiv_levels=1, material_type="MAKESKIN")

for kind, rel in SPEC["parts"]:
    part(kind, rel)
HumanService.set_character_skin(os.path.join(DATA, SPEC["skin"]), body, skin_type="GAMEENGINE", material_instances=False)

# Arms hang at the sides: the base mesh stands in an A pose.
rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
for side, sign in (("l", 1), ("r", -1)):
    for bone, angle in ((f"upperarm_{side}", SPEC.get("arm", 52)), (f"lowerarm_{side}", 8)):
        pb = rig.pose.bones[bone]
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0, 0, 0)
    # Rotate the upper arm about the body's front-back axis, in armature space.
    pb = rig.pose.bones[f"upperarm_{side}"]
    import mathutils
    m = pb.matrix.copy()
    pivot = m.translation.copy()
    rot = mathutils.Matrix.Rotation(math.radians(SPEC.get("arm", 52)) * sign, 4, "Y")
    pb.matrix = mathutils.Matrix.Translation(pivot) @ rot @ mathutils.Matrix.Translation(-pivot) @ m
    bpy.context.view_layer.update()
    lb = rig.pose.bones[f"lowerarm_{side}"]
    m = lb.matrix.copy(); pivot = m.translation.copy()
    rot = mathutils.Matrix.Rotation(math.radians(10), 4, "X")
    lb.matrix = mathutils.Matrix.Translation(pivot) @ rot @ mathutils.Matrix.Translation(-pivot) @ m
    bpy.context.view_layer.update()
    # Bring the feet a little closer together than the A pose.
    tb = rig.pose.bones[f"thigh_{side}"]
    m = tb.matrix.copy(); pivot = m.translation.copy()
    rot = mathutils.Matrix.Rotation(math.radians(SPEC.get("legs", 4)) * sign, 4, "Y")
    tb.matrix = mathutils.Matrix.Translation(pivot) @ rot @ mathutils.Matrix.Translation(-pivot) @ m
    bpy.context.view_layer.update()

# The body itself gets one level of smoothing, like the clothes.
if not any(mod.type == "SUBSURF" for mod in body.modifiers):
    body.modifiers.new("Subdivision", "SUBSURF")
for o in bpy.data.objects:
    for mod in o.modifiers:
        if mod.type == "SUBSURF":
            mod.levels = 1

# Bake everything (shape keys, pose, masks, subdivision) into plain meshes.
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
meshes = [o for o in bpy.data.objects if o.type == "MESH" and not o.hide_get() and not o.hide_render]
baked = []
for o in meshes:
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=False, depsgraph=dg)
    me.transform(o.matrix_world)
    n = bpy.data.objects.new(o.name + "_baked", me)
    bpy.context.scene.collection.objects.link(n)
    baked.append((o.name, n))
for o in list(bpy.data.objects):
    if not o.name.endswith("_baked"):
        bpy.data.objects.remove(o, do_unlink=True)

# One plain material per slot: the diffuse image into base color, its alpha into alpha.
SKIP = ("normal", "_ao", "bump", "spec", "sss", "litsphere", "mpfb_", "roughness", "displace")
def diffuse_of(mat):
    found = []
    def walk(tree):
        for node in tree.nodes:
            if node.type == "TEX_IMAGE" and node.image:
                found.append(bpy.path.abspath(node.image.filepath))
            if node.type == "GROUP" and node.node_tree:
                walk(node.node_tree)
    if mat and mat.node_tree:
        walk(mat.node_tree)
    good = [f for f in found if not any(s in os.path.basename(f).lower() for s in SKIP)]
    return good[0] if good else None

report = {}
for src, o in baked:
    for slot in o.material_slots:
        mat = slot.material
        if mat is None or mat.name.startswith("plain_"):
            continue
        img = diffuse_of(mat)
        key = "plain_" + mat.name
        if key in bpy.data.materials:
            slot.material = bpy.data.materials[key]; continue
        new = bpy.data.materials.new(key)
        new.use_nodes = True
        nt = new.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        if img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = bpy.data.images.load(img, check_existing=True)
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
            if tex.image.channels == 4 and not src.startswith("body"):
                nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        report[key] = {"object": src, "image": img and os.path.relpath(img, DATA), "faces": len(o.data.polygons)}
        slot.material = new

bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "model.gltf"), export_format="GLTF_SEPARATE",
                          export_texture_dir="tex", export_yup=True, export_apply=True, export_normals=True,
                          export_texcoords=True, export_materials="EXPORT", export_image_format="AUTO",
                          export_animations=False, export_skins=False, export_morph=False, export_extras=False)
zs = [v.co.z for _, o in baked for v in o.data.vertices]
report["_height_m"] = max(zs) - min(zs)
report["_verts"] = sum(len(o.data.vertices) for _, o in baked)
report["_tris"] = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for _, o in baked)
json.dump(report, open(os.path.join(OUT, "build_report.json"), "w"), indent=1)
print("BUILD_OK", json.dumps({k: report[k] for k in ("_height_m", "_verts", "_tris")}))
