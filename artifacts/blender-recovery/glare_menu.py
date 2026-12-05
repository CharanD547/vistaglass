import bpy
g = bpy.data.node_groups.new("C", "CompositorNodeTree")
n = g.nodes.new("CompositorNodeGlare")
for name in ("Type","Quality"):
    s = n.inputs[name]
    print(name, "value", s.default_value)
    try:
        print(name, "enum", [i.identifier for i in s.bl_rna.properties['default_value'].enum_items])
    except Exception as e:
        print(name, "enum_err", repr(e))
for name in ("Threshold","Size","Strength","Smoothness"):
    print(name, n.inputs[name].default_value)
