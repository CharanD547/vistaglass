import bpy
s = bpy.context.scene
print("SCENE_COMP_PROPS", [a for a in dir(s) if 'composit' in a.lower() or a in ('node_tree','use_nodes')])
for a in ("compositing_node_group","node_tree","use_nodes"):
    try: print(a, getattr(s,a))
    except Exception as e: print(a,"ERR",repr(e))
print("NODEGROUP_TYPES", [i.identifier for i in bpy.types.NodeTree.bl_rna.properties['bl_idname'].enum_items] if hasattr(bpy.types.NodeTree.bl_rna.properties['bl_idname'],'enum_items') else 'n/a')
try:
    g = bpy.data.node_groups.new("CompTest", "CompositorNodeTree")
    print("GROUP_OK", g, g.bl_idname)
    print("GROUP_NODES", [n.bl_idname for n in g.nodes])
except Exception as e:
    print("GROUP_ERR", repr(e))
print("SCENE_END")
