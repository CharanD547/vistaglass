import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0,0,1))
bpy.ops.object.light_add(type='AREA', location=(3,-3,5)); bpy.context.object.data.energy=500; bpy.context.object.data.size=4
bpy.ops.object.camera_add(location=(4,-5,3)); cam=bpy.context.object; cam.rotation_euler=(1.1,0,0.65); s.camera=cam
s.render.engine='CYCLES'; s.cycles.samples=8; s.render.resolution_x=128; s.render.resolution_y=72
s.render.filepath=r"C:\Vistaglass\artifacts\blender-recovery\comp-test.png"
try:
    g = bpy.data.node_groups.new("VistaglassComp", "CompositorNodeTree")
    g.interface.new_socket(name="Image", in_out='OUTPUT', socket_type='NodeSocketColor')
    s.compositing_node_group = g
    rl = g.nodes.new("CompositorNodeRLayers")
    glare = g.nodes.new("CompositorNodeGlare")
    glare.glare_type='FOG_GLOW'; glare.quality='HIGH'; glare.threshold=0.8; glare.size=7
    out = g.nodes.new("NodeGroupOutput")
    g.links.new(rl.outputs["Image"], glare.inputs["Image"])
    g.links.new(glare.outputs["Image"], out.inputs[0])
    print("COMP_GROUP_OK", g, len(g.nodes))
except Exception as e:
    print("COMP_GROUP_ERR", repr(e))
bpy.ops.render.render(write_still=True)
print("COMP_RENDER_DONE")
