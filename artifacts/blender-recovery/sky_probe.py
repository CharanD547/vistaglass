import bpy
w = bpy.data.worlds.new("W"); w.use_nodes=True
n = w.node_tree.nodes.new("ShaderNodeTexSky")
print("SKY_PROPS_BEGIN")
print([p.identifier for p in n.bl_rna.properties if not p.is_readonly])
print("sky_type", n.sky_type)
print("types", [i.identifier for i in n.bl_rna.properties["sky_type"].enum_items])
for p in ("sun_elevation","sun_rotation","sun_size","sun_disc","altitude","air_density","dust_density","ozone_density","sun_intensity"):
    try: print(p, getattr(n,p))
    except Exception as e: print(p,"ERR",repr(e))
print("SKY_PROPS_END")
