import bpy, math, random, os, sys, time

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
PREVIEW = "--preview" in ARGS
OUT_DIR = r"C:\Vistaglass\artifacts\blender-recovery"
BLEND = os.path.join(OUT_DIR, "vistaglass-pavilion.blend")
PNG = os.path.join(OUT_DIR, "vistaglass-pavilion-preview.png" if PREVIEW else "vistaglass-pavilion.png")
RES = (720, 405) if PREVIEW else (1600, 900)
SAMPLES = 64 if PREVIEW else 128

random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
coll = scene.collection

def apply_scale(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.select_set(False)

def bevel(obj, width=0.015, segments=2):
    mod = obj.modifiers.new("EdgeSoftening", "BEVEL")
    mod.width = width
    mod.segments = segments

def box(name, size, loc, mat, rot=(0, 0, 0), bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.scale = size
    apply_scale(obj)
    obj.data.materials.append(mat)
    if bev:
        bevel(obj, bev)
    return obj

def cylinder(name, radius, depth, loc, mat, vertices=32, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    return obj

def cone(name, radius1, radius2, depth, loc, mat, vertices=10):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius1, radius2=radius2, depth=depth, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    return obj

def sphere(name, radius, loc, mat, segments=24, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj

def principled(name, base, metallic=0.0, roughness=0.5, transmission=0.0, ior=1.45,
               emission=None, emission_strength=0.0, coat=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["IOR"].default_value = ior
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = 0.04
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat

def emissive(name, color, strength):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat

# ---------- materials ----------
glass = principled("Glass", (0.78, 0.88, 0.85), roughness=0.02, transmission=1.0, ior=1.45)
glass_clear = principled("GlassClear", (0.90, 0.96, 0.94), roughness=0.01, transmission=1.0, ior=1.45)
bronze = principled("DarkBronze", (0.065, 0.045, 0.028), metallic=1.0, roughness=0.30)
brass = principled("Brass", (0.60, 0.38, 0.15), metallic=1.0, roughness=0.20)
stone = principled("Travertine", (0.34, 0.30, 0.24), roughness=0.66)
wood = principled("Walnut", (0.11, 0.060, 0.030), roughness=0.34)
dark_metal = principled("FireSteel", (0.030, 0.030, 0.028), metallic=1.0, roughness=0.42)
tree_green = principled("Fir", (0.016, 0.028, 0.020), roughness=0.94)
tree_green2 = principled("FirBlue", (0.020, 0.035, 0.032), roughness=0.94)
trunk = principled("Bark", (0.040, 0.028, 0.020), roughness=0.95)
hill_mat = principled("DistantRidge", (0.038, 0.058, 0.070), roughness=1.0)
hill_mat2 = principled("DistantRidgeNear", (0.022, 0.040, 0.048), roughness=1.0)
warm = emissive("WarmGlow", (1.0, 0.40, 0.10), 2.8)
candle = emissive("Candle", (1.0, 0.32, 0.05), 2.0)
coals = emissive("Coals", (1.0, 0.14, 0.015), 1.5)
strip = emissive("EaveStrip", (1.0, 0.42, 0.10), 1.2)
rug_mat = principled("Rug", (0.15, 0.050, 0.040), roughness=0.92)
ceramic = principled("Ceramic", (0.72, 0.66, 0.55), roughness=0.32)

# stone variation
stone.use_nodes = True
snt = stone.node_tree
sbsdf = snt.nodes.get("Principled BSDF")
noise = snt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 9.0
noise.inputs["Detail"].default_value = 7.0
ramp = snt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.16, 0.14, 0.115, 1)
ramp.color_ramp.elements[1].color = (0.40, 0.36, 0.29, 1)
bump = snt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.18
bump.inputs["Distance"].default_value = 0.05
snt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
snt.links.new(ramp.outputs["Color"], sbsdf.inputs["Base Color"])
snt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
snt.links.new(bump.outputs["Normal"], sbsdf.inputs["Normal"])

# water
water = principled("LakeWater", (0.006, 0.018, 0.022), roughness=0.045, ior=1.33, coat=0.45)
water.use_nodes = True
wnt = water.node_tree
wbsdf = wnt.nodes.get("Principled BSDF")
wtex = wnt.nodes.new("ShaderNodeTexNoise")
wtex.inputs["Scale"].default_value = 110.0
wtex.inputs["Detail"].default_value = 8.0
wtex.inputs["Roughness"].default_value = 0.62
wbump = wnt.nodes.new("ShaderNodeBump")
wbump.inputs["Strength"].default_value = 0.075
wbump.inputs["Distance"].default_value = 0.025
wnt.links.new(wtex.outputs["Fac"], wbump.inputs["Height"])
wnt.links.new(wbump.outputs["Normal"], wbsdf.inputs["Normal"])

# ---------- lake, walkway, plinth ----------
bpy.ops.mesh.primitive_plane_add(size=2000, location=(0, 100, -0.28))
lake = bpy.context.object
lake.name = "Lake"
lake.data.materials.append(water)

box("EntryWalk", (3.4, 10.0, 0.16), (0, -8.4, 0.10), stone, bev=0.02)
box("Forecourt", (8.0, 3.0, 0.16), (0, -13.2, 0.10), stone, bev=0.02)
box("Plinth", (12.0, 8.0, 0.58), (0, 0, 0.02), stone, bev=0.03)
box("PavilionFloor", (10.7, 6.7, 0.14), (0, 0, 0.37), stone, bev=0.015)
box("Step", (4.4, 0.7, 0.22), (0, -3.55, 0.19), stone, bev=0.02)
box("Rug", (4.8, 2.3, 0.02), (0, 0.45, 0.45), rug_mat)

# ---------- pavilion frame ----------
eave_z = 3.50
ridge_z = 4.62
half_w = 5.7
slope = math.atan2(ridge_z - eave_z, half_w)
roof_len = math.hypot(half_w, ridge_z - eave_z)
for side in (-1, 1):
    box(f"RoofGlass{side}", (roof_len, 6.9, 0.06),
        (side * half_w / 2, 0, (eave_z + ridge_z) / 2),
        glass, rot=(0, -side * slope, 0))
    for y in (-3.35, 3.35):
        box(f"RoofBeam{side}{y}", (roof_len, 0.10, 0.14),
            (side * half_w / 2, y, (eave_z + ridge_z) / 2),
            bronze, rot=(0, -side * slope, 0), bev=0.01)
    for y in (-2.0, 0.0, 2.0):
        box(f"RoofRib{side}{y}", (roof_len, 0.055, 0.06),
            (side * half_w / 2, y, (eave_z + ridge_z) / 2 + 0.04),
            bronze, rot=(0, -side * slope, 0), bev=0.005)
box("RidgeBeam", (0.14, 6.9, 0.14), (0, 0, ridge_z), bronze, bev=0.01)

# eaves, base rails, glowing eave line
for y in (-3.28, 3.28):
    box(f"EaveFrontBack{y}", (10.9, 0.10, 0.16), (0, y, eave_z), bronze, bev=0.01)
    box(f"BaseFrontBack{y}", (10.9, 0.10, 0.12), (0, y, 0.47), bronze, bev=0.01)
    box(f"StripFrontBack{y}", (10.2, 0.035, 0.035), (0, y - 0.055 * (1 if y > 0 else -1), 3.43), strip)
for x in (-5.28, 5.28):
    box(f"EaveSide{x}", (0.10, 6.7, 0.16), (x, 0, eave_z), bronze, bev=0.01)
    box(f"BaseSide{x}", (0.10, 6.7, 0.12), (x, 0, 0.47), bronze, bev=0.01)
    box(f"StripSide{x}", (0.035, 6.2, 0.035), (x + 0.055 * (1 if x > 0 else -1), 0, 3.43), strip)

# mullions and transoms
for x in (-5.28, -2.64, 0, 2.64, 5.28):
    for y in (-3.28, 3.28):
        box(f"Mullion{x}{y}", (0.085, 0.085, 3.08), (x, y, 1.96), bronze, bev=0.008)
for y in (-3.28, -1.64, 0, 1.64, 3.28):
    for x in (-5.28, 5.28):
        box(f"SideMullion{x}{y}", (0.085, 0.085, 3.08), (x, y, 1.96), bronze, bev=0.008)
for y in (-3.28, 3.28):
    box(f"Transom{y}", (10.5, 0.055, 0.055), (0, y, 2.55), bronze, bev=0.005)
for x in (-5.28, 5.28):
    box(f"SideTransom{x}", (0.055, 6.5, 0.055), (x, 0, 2.55), bronze, bev=0.005)

# glass walls
for y in (-3.24, 3.24):
    box(f"FrontGlass{y}", (10.5, 0.035, 3.02), (0, y, 1.96), glass_clear)
for x in (-5.24, 5.24):
    box(f"SideGlass{x}", (0.035, 6.55, 3.02), (x, 0, 1.96), glass_clear)

# gable glass + frame
for y in (-3.30, 3.30):
    mesh = bpy.data.meshes.new(f"Gable{y}")
    mesh.from_pydata([(-5.7, y, eave_z), (5.7, y, eave_z), (0, y, ridge_z)], [], [(0, 1, 2)])
    mesh.update()
    obj = bpy.data.objects.new(f"GableGlass{y}", mesh)
    coll.objects.link(obj)
    obj.data.materials.append(glass_clear)
    sol = obj.modifiers.new("Thickness", "SOLIDIFY")
    sol.thickness = 0.03
    for side in (-1, 1):
        box(f"GableBeam{side}{y}", (roof_len, 0.075, 0.10),
            (side * half_w / 2, y - 0.03 * (1 if y < 0 else -1), (eave_z + ridge_z) / 2),
            bronze, rot=(0, -side * slope, 0), bev=0.006)
    box(f"GableCenter{y}", (0.07, 0.07, ridge_z - eave_z),
        (0, y - 0.03 * (1 if y < 0 else -1), (eave_z + ridge_z) / 2), bronze, bev=0.005)

# doors
for x in (-0.92, 0.92):
    box(f"DoorPost{x}", (0.07, 0.07, 2.35), (x, -3.31, 1.60), brass, bev=0.006)
box("DoorHead", (1.9, 0.07, 0.07), (0, -3.31, 2.76), brass, bev=0.006)
for x in (-0.18, 0.18):
    cylinder(f"Handle{x}", 0.025, 0.55, (x, -3.36, 1.55), brass, vertices=16)

# ---------- interior ----------
box("Bar", (6.2, 0.72, 1.12), (0, 2.55, 0.98), wood, bev=0.02)
box("BarTop", (6.5, 0.90, 0.08), (0, 2.55, 1.58), stone, bev=0.01)
box("Shelf", (5.4, 0.32, 0.06), (0, 3.05, 2.35), wood, bev=0.005)
for i in range(9):
    x = -2.4 + i * 0.6
    cylinder(f"Bottle{i}", 0.055, 0.30 + (i % 3) * 0.08, (x, 3.05, 2.56), glass_clear, vertices=12)

box("DiningTop", (5.4, 1.15, 0.09), (0, 0.45, 1.17), wood, bev=0.012)
for x in (-2.35, 2.35):
    for y in (-0.05, 0.95):
        box(f"TableLeg{x}{y}", (0.09, 0.09, 0.72), (x, y, 0.80), bronze)
for i in range(7):
    x = -2.1 + i * 0.7
    cylinder(f"TableCandle{i}", 0.032, 0.22, (x, 0.45, 1.32), candle, vertices=12)
    sphere(f"Flame{i}", 0.042, (x, 0.45, 1.47), candle, segments=12, rings=8)
for i in range(8):
    x = -2.0 + i * 0.57
    for side in (-1, 1):
        y = 0.45 + side * 0.26
        cylinder(f"Plate{i}{side}", 0.15, 0.018, (x, y, 1.23), ceramic, vertices=24)
        cylinder(f"Glass{i}{side}", 0.036, 0.16, (x + 0.10, y + 0.02, 1.30), glass_clear, vertices=12)

for side in (-1, 1):
    for i in range(4):
        x = -1.8 + i * 1.2
        y = 0.45 + side * 0.92
        box(f"ChairSeat{side}{i}", (0.52, 0.50, 0.09), (x, y, 0.88), wood, bev=0.01)
        box(f"ChairBack{side}{i}", (0.52, 0.08, 0.52), (x, y + side * 0.21, 1.16), wood, bev=0.01)
        for lx in (-0.20, 0.20):
            for ly in (-0.18, 0.18):
                box(f"ChairLeg{side}{i}{lx}{ly}", (0.045, 0.045, 0.44), (x + lx, y + ly, 0.64), bronze)

ring_z = 3.10
for i in range(18):
    a = (i / 18) * math.tau
    x = math.cos(a) * 1.35
    y = math.sin(a) * 0.95
    sphere(f"Chandelier{i}", 0.075, (x, y, ring_z), warm, segments=12, rings=8)
    cylinder(f"ChandelierRod{i}", 0.006, 0.42, (x * 0.75, y * 0.75, ring_z + 0.21), brass, vertices=6)
sphere("ChandelierCore", 0.18, (0, 0, ring_z + 0.08), warm, segments=20, rings=12)
cylinder("ChandelierStem", 0.018, 1.25, (0, 0, ring_z + 0.62), brass, vertices=10)

for x in (-3.0, 0.0, 3.0):
    cylinder(f"PendantCord{x}", 0.008, 0.70, (x, -1.0, 3.15), bronze, vertices=8)
    sphere(f"Pendant{x}", 0.17, (x, -1.0, 2.78), warm, segments=20, rings=12)

# ---------- exterior light and fire ----------
for x in (-1.85, 1.85):
    for y in (-5.0, -7.6, -10.2, -12.6):
        cylinder(f"Bollard{x}{y}", 0.055, 0.82, (x, y, 0.51), bronze, vertices=12)
        sphere(f"BollardGlow{x}{y}", 0.095, (x, y, 0.95), warm, segments=12, rings=8)

for x in (-1.72, 1.72):
    box(f"WalkStrip{x}", (0.045, 9.6, 0.035), (x, -8.4, 0.19), strip)

box("FireDeck", (3.4, 3.4, 0.18), (-3.4, -7.2, 0.05), stone, bev=0.02)
cylinder("FireBowl", 0.72, 0.34, (-5.4, -7.2, 0.35), dark_metal, vertices=32)
cylinder("FireCoals", 0.48, 0.08, (-5.4, -7.2, 0.53), coals, vertices=32)
sphere("FireGlow", 0.12, (-5.4, -7.2, 0.70), coals, segments=16, rings=10)
for i, (dx, ang) in enumerate(((-0.22, 0.4), (0.05, 1.9), (0.24, 3.1))):
    cylinder(f"FireLog{i}", 0.075, 0.72, (-5.4 + dx, -7.2, 0.62), trunk,
             vertices=8, rot=(math.radians(78), 0, ang))

# ---------- trees ----------
def tree(x, y, h, mat):
    cylinder("Trunk", 0.10 + h * 0.006, h * 0.34, (x, y, h * 0.17), trunk, vertices=8)
    layers = (
        (0.28, 0.18, 0.46, 0.30, 0.00),
        (0.23, 0.14, 0.44, 0.50, 0.10),
        (0.18, 0.09, 0.40, 0.68, -0.08),
        (0.12, 0.01, 0.34, 0.84, 0.05),
    )
    for idx, (r1, r2, depth, zpos, offset) in enumerate(layers):
        obj = cone(f"FirLayer{idx}", h * r1, h * r2, h * depth,
                   (x + offset, y - offset * 0.7, h * zpos), mat, vertices=10)
        obj.rotation_euler = (random.uniform(-0.035, 0.035), random.uniform(-0.035, 0.035), 0)

for i in range(16):
    side = -1 if i % 2 == 0 else 1
    x = side * random.uniform(11.5, 31.0)
    y = random.uniform(-3.0, 20.0)
    tree(x, y, random.uniform(4.5, 9.5), tree_green if i % 3 else tree_green2)
for i in range(18):
    x = random.uniform(-36, 36)
    if abs(x) < 9.0:
        x += 11.0 * (1 if x >= 0 else -1)
    tree(x, random.uniform(14.0, 40.0), random.uniform(5.0, 11.5), tree_green2 if i % 2 else tree_green)
tree(-16.5, -4.0, 7.2, tree_green)
tree(17.5, 1.0, 8.0, tree_green2)

# ---------- distant ridges ----------
for i in range(8):
    x = -140 + i * 40 + random.uniform(-10, 10)
    y = 235 + random.uniform(-25, 30)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=(x, y, -8))
    obj = bpy.context.object
    obj.name = f"RidgeFar{i}"
    obj.scale = (random.uniform(55, 80), random.uniform(28, 40), random.uniform(14, 22))
    apply_scale(obj)
    obj.data.materials.append(hill_mat)
for i in range(6):
    x = -110 + i * 44 + random.uniform(-8, 8)
    y = 165 + random.uniform(-15, 15)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=(x, y, -6))
    obj = bpy.context.object
    obj.name = f"RidgeNear{i}"
    obj.scale = (random.uniform(40, 58), random.uniform(20, 30), random.uniform(9, 15))
    apply_scale(obj)
    obj.data.materials.append(hill_mat2)
for i in range(5):
    x = -96 + i * 48 + random.uniform(-6, 6)
    y = 118 + random.uniform(-8, 8)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1, location=(x, y, -2.5))
    obj = bpy.context.object
    obj.name = f"ShoreRidge{i}"
    obj.scale = (random.uniform(32, 44), random.uniform(14, 20), random.uniform(5, 8))
    apply_scale(obj)
    obj.data.materials.append(hill_mat2)

# ---------- sign ----------
box("SignPanel", (4.4, 0.06, 0.52), (0, -3.39, 3.62), bronze, bev=0.01)
curve = bpy.data.curves.new("SignType", type="FONT")
curve.body = "VISTAGLASS"
curve.size = 0.30
curve.align_x = "CENTER"
curve.align_y = "CENTER"
curve.extrude = 0.012
sign = bpy.data.objects.new("Sign", curve)
coll.objects.link(sign)
sign.location = (0, -3.43, 3.65)
sign.rotation_euler = (math.radians(90), 0, 0)
sign.data.materials.append(brass)
curve2 = bpy.data.curves.new("SignSub", type="FONT")
curve2.body = "L A K E S I D E   E S T A T E S"
curve2.size = 0.082
curve2.align_x = "CENTER"
curve2.align_y = "CENTER"
curve2.extrude = 0.008
sub = bpy.data.objects.new("SignSub", curve2)
coll.objects.link(sub)
sub.location = (0, -3.43, 3.47)
sub.rotation_euler = (math.radians(90), 0, 0)
sub.data.materials.append(brass)

# ---------- world: dusk gradient ----------
world = bpy.data.worlds.new("DuskWorld")
scene.world = world
world.use_nodes = True
wnt = world.node_tree
wnt.nodes.clear()
out = wnt.nodes.new("ShaderNodeOutputWorld")
bg = wnt.nodes.new("ShaderNodeBackground")
tc = wnt.nodes.new("ShaderNodeTexCoord")
sep = wnt.nodes.new("ShaderNodeSeparateXYZ")
mr = wnt.nodes.new("ShaderNodeMapRange")
mr.inputs["From Min"].default_value = -1.0
mr.inputs["From Max"].default_value = 1.0
mr.inputs["To Min"].default_value = 0.0
mr.inputs["To Max"].default_value = 1.0
ramp = wnt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.interpolation = "EASE"
stops = [
    (0.00, (0.004, 0.006, 0.010, 1)),
    (0.40, (0.010, 0.016, 0.026, 1)),
    (0.47, (0.22, 0.13, 0.090, 1)),
    (0.500, (0.72, 0.34, 0.13, 1)),
    (0.535, (0.52, 0.27, 0.16, 1)),
    (0.580, (0.30, 0.20, 0.20, 1)),
    (0.640, (0.13, 0.16, 0.23, 1)),
    (0.720, (0.045, 0.090, 0.155, 1)),
    (0.860, (0.010, 0.030, 0.065, 1)),
    (1.000, (0.004, 0.012, 0.032, 1)),
]
e0 = ramp.color_ramp.elements[0]
e0.position = stops[0][0]; e0.color = stops[0][1]
e1 = ramp.color_ramp.elements[1]
e1.position = stops[-1][0]; e1.color = stops[-1][1]
for pos, col in stops[1:-1]:
    el = ramp.color_ramp.elements.new(pos)
    el.color = col
wnt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
wnt.links.new(sep.outputs["Z"], mr.inputs["Value"])
wnt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
wnt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.9
wnt.links.new(bg.outputs["Background"], out.inputs["Surface"])

# ---------- lights ----------
def aim(obj, target_loc):
    empty = bpy.data.objects.new("Aim", None)
    coll.objects.link(empty)
    empty.location = target_loc
    c = obj.constraints.new("TRACK_TO")
    c.target = empty
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"

sun_data = bpy.data.lights.new("Sun", "SUN")
sun_data.energy = 4.8
sun_data.color = (1.0, 0.45, 0.18)
sun_data.angle = math.radians(1.8)
sun = bpy.data.objects.new("Sun", sun_data)
coll.objects.link(sun)
sun.location = (-38, 30, 10)
aim(sun, (0, 0, 1.8))

# warm rim from behind the pavilion
rim_data = bpy.data.lights.new("DuskRim", "AREA")
rim_data.shape = "DISK"
rim_data.size = 16
rim_data.energy = 320
rim_data.color = (1.0, 0.34, 0.12)
rim = bpy.data.objects.new("DuskRim", rim_data)
coll.objects.link(rim)
rim.location = (0, 22, 7)
aim(rim, (0, 0, 2.4))

for name, loc, size, energy, color in (
    ("InteriorKey", (0, 0.2, 3.30), 5.2, 220, (1.0, 0.70, 0.42)),
    ("InteriorSideL", (-3.4, 0.2, 2.9), 2.4, 90, (1.0, 0.64, 0.34)),
    ("InteriorSideR", (3.4, 0.2, 2.9), 2.4, 90, (1.0, 0.64, 0.34)),
    ("BarGlow", (0, 2.7, 2.4), 3.0, 50, (1.0, 0.48, 0.20)),
):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "DISK"
    data.size = size
    data.energy = energy
    data.color = color
    obj = bpy.data.objects.new(name, data)
    coll.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (0, 0, 0)

sign_light_data = bpy.data.lights.new("SignWash", "POINT")
sign_light_data.energy = 20
sign_light_data.color = (1.0, 0.62, 0.32)
sign_light_data.shadow_soft_size = 0.5
sign_light = bpy.data.objects.new("SignWash", sign_light_data)
coll.objects.link(sign_light)
sign_light.location = (0, -4.6, 3.9)

fire_data = bpy.data.lights.new("FireLight", "POINT")
fire_data.energy = 60
fire_data.color = (1.0, 0.28, 0.06)
fire_data.shadow_soft_size = 0.8
fire = bpy.data.objects.new("FireLight", fire_data)
coll.objects.link(fire)
fire.location = (-5.4, -7.2, 1.0)

fill_data = bpy.data.lights.new("DuskFill", "AREA")
fill_data.shape = "DISK"
fill_data.size = 12
fill_data.energy = 45
fill_data.color = (0.36, 0.52, 0.80)
fill = bpy.data.objects.new("DuskFill", fill_data)
coll.objects.link(fill)
fill.location = (2, -16, 7)
aim(fill, (0, 0, 2))

# ---------- mist over the lake ----------
mist_mat = bpy.data.materials.new("LakeMist")
mist_mat.use_nodes = True
mnt = mist_mat.node_tree
mnt.nodes.clear()
mout = mnt.nodes.new("ShaderNodeOutputMaterial")
mvol = mnt.nodes.new("ShaderNodeVolumePrincipled")
mvol.inputs["Color"].default_value = (0.40, 0.50, 0.55, 1)
mvol.inputs["Density"].default_value = 0.0015
mvol.inputs["Anisotropy"].default_value = 0.35
mnt.links.new(mvol.outputs["Volume"], mout.inputs["Volume"])
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 65, 3.5))
mist = bpy.context.object
mist.name = "MistVolume"
mist.scale = (220, 110, 9)
apply_scale(mist)
mist.data.materials.append(mist_mat)

# ---------- camera ----------
cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = 34
cam_data.sensor_width = 36
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 4.2
cam = bpy.data.objects.new("Camera", cam_data)
coll.objects.link(cam)
cam.location = (1.7, -18.5, 2.30)
target = bpy.data.objects.new("CameraTarget", None)
coll.objects.link(target)
target.location = (-0.35, 0, 2.25)
c = cam.constraints.new("TRACK_TO")
c.target = target
c.track_axis = "TRACK_NEGATIVE_Z"
c.up_axis = "UP_Y"
cam_data.dof.focus_object = target
scene.camera = cam

# ---------- render ----------
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.refresh_devices()
for d in prefs.devices:
    d.use = (d.type == "OPTIX")

scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.012
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.max_bounces = 12
scene.cycles.diffuse_bounces = 4
scene.cycles.glossy_bounces = 8
scene.cycles.transmission_bounces = 12
scene.cycles.transparent_max_bounces = 16
scene.cycles.volume_bounces = 2
scene.render.resolution_x = RES[0]
scene.render.resolution_y = RES[1]
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "8"
scene.render.filepath = PNG
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
scene.view_settings.exposure = 0.0
scene.render.use_compositing = True

# compositor bloom (Blender 5.2 node-group API)
try:
    group = bpy.data.node_groups.new("VistaglassCompositor", "CompositorNodeTree")
    group.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    scene.compositing_node_group = group
    rl = group.nodes.new("CompositorNodeRLayers")
    glare = group.nodes.new("CompositorNodeGlare")
    try:
        glare.inputs["Type"].default_value = "Fog Glow"
    except Exception:
        pass
    try:
        glare.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    glare.inputs["Threshold"].default_value = 1.1
    glare.inputs["Size"].default_value = 0.55
    glare.inputs["Strength"].default_value = 0.65
    gout = group.nodes.new("NodeGroupOutput")
    group.links.new(rl.outputs["Image"], glare.inputs["Image"])
    group.links.new(glare.outputs["Image"], gout.inputs[0])
    print("COMPOSITOR_OK")
except Exception as exc:
    print("COMPOSITOR_SKIPPED", repr(exc))

bpy.ops.wm.save_as_mainfile(filepath=BLEND)
print("SCENE_SAVED", BLEND)
print("SCENE_STATS", len(bpy.data.objects), "objects", len(bpy.data.materials), "materials")
print("RENDER_BEGIN", "preview" if PREVIEW else "final", RES, SAMPLES)

start = time.perf_counter()
bpy.ops.render.render(write_still=True)
elapsed = time.perf_counter() - start
print("RENDER_OK")
print("RENDER_SECONDS", round(elapsed, 2))
print("RENDER_ENGINE", scene.render.engine, "DEVICE", scene.cycles.device, "COMPUTE", prefs.compute_device_type)
print("RENDER_SAMPLES", scene.cycles.samples, "RESOLUTION", RES)
print("RENDER_OUTPUT", PNG)
print("RENDER_BYTES", os.path.getsize(PNG) if os.path.exists(PNG) else 0)
