import bpy
print("ADDONS_BEGIN")
print([k for k in bpy.context.preferences.addons.keys() if 'cycl' in k.lower() or 'gpu' in k.lower()])
try:
    bpy.ops.preferences.addon_enable(module="cycles")
    print("cycles enabled")
except Exception as exc:
    print("enable error", repr(exc))
addon = bpy.context.preferences.addons.get("cycles")
print("addon", addon)
prefs = addon.preferences if addon else None
print("prefs", prefs)
if prefs:
    print("dir", [a for a in dir(prefs) if 'dev' in a.lower() or 'type' in a.lower() or 'backend' in a.lower()])
    print("compute_device_type", prefs.compute_device_type)
    try:
        result = prefs.get_devices()
        print("get_devices type", type(result), "repr", repr(result)[:2000])
    except Exception as exc:
        print("get_devices error", repr(exc))
    try:
        prefs.refresh_devices()
        print("refreshed")
    except Exception as exc:
        print("refresh error", repr(exc))
    try:
        result = prefs.get_devices()
        print("after refresh type", type(result), "repr", repr(result)[:2000])
    except Exception as exc:
        print("after refresh error", repr(exc))
print("ADDONS_END")
