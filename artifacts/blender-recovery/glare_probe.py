import bpy
g = bpy.data.node_groups.new("C", "CompositorNodeTree")
n = g.nodes.new("CompositorNodeGlare")
print("GLARE_PROPS", [p.identifier for p in n.bl_rna.properties if not p.is_readonly])
print("GLARE_INPUTS", [(i.name, i.type, getattr(i,'default_value',None)) for i in n.inputs])
for a in ("glare_type","quality","threshold","size","mix","iterations","color_modulation","streaks"):
    try: print(a, getattr(n,a))
    except Exception as e: print(a,"ERR",repr(e))
