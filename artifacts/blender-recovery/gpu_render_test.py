import bpy, time, os

out = r"C:\Vistaglass\artifacts\blender-recovery\gpu-smoke.png"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "OPTIX"
prefs.refresh_devices()
for d in prefs.devices:
    d.use = (d.type == "OPTIX")
print("OPTIX_DEVICES", [d.name for d in prefs.devices if d.use])

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "GPU"
scene.cycles.samples = 16
scene.cycles.use_denoising = True
scene.render.resolution_x = 480
scene.render.resolution_y = 270
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = out

# simple lit sphere
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0, 1))
sphere = bpy.context.object
mat = bpy.data.materials.new("ChampagneMetal")
mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.78, 0.54, 0.29, 1)
bsdf.inputs["Metallic"].default_value = 1.0
bsdf.inputs["Roughness"].default_value = 0.18
sphere.data.materials.append(mat)

bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
plane = bpy.context.object
pmat = bpy.data.materials.new("SlateFloor")
pmat.use_nodes = True
pb = pmat.node_tree.nodes["Principled BSDF"]
pb.inputs["Base Color"].default_value = (0.03, 0.05, 0.04, 1)
pb.inputs["Roughness"].default_value = 0.35
plane.data.materials.append(pmat)

bpy.ops.object.light_add(type="AREA", location=(4, -4, 6))
light = bpy.context.object
light.data.energy = 900
light.data.size = 5

bpy.ops.object.camera_add(location=(5.5, -6.5, 3.2))
cam = bpy.context.object
cam.rotation_euler = (1.18, 0, 0.70)
scene.camera = cam

world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.03, 0.04, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.4

start = time.perf_counter()
bpy.ops.render.render(write_still=True)
elapsed = time.perf_counter() - start
print("GPU_RENDER_OK")
print("RENDER_ENGINE", scene.render.engine)
print("RENDER_DEVICE", scene.cycles.device)
print("COMPUTE_TYPE", prefs.compute_device_type)
print("SAMPLES", scene.cycles.samples)
print("RESOLUTION", scene.render.resolution_x, scene.render.resolution_y)
print("ELAPSED_SECONDS", round(elapsed, 3))
print("OUTPUT", out)
print("EXISTS", os.path.exists(out), "BYTES", os.path.getsize(out) if os.path.exists(out) else 0)
