import bpy
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.refresh_devices()
print("DEVICES_BEGIN")
print("compute_device_type", prefs.compute_device_type)
for name in ("get_device_types", "get_device_list", "get_num_gpu_devices", "has_active_device"):
    try:
        print(name, getattr(prefs, name)())
    except Exception as exc:
        print(name, "ERROR", repr(exc))
try:
    print("devices_collection_len", len(prefs.devices))
    for d in prefs.devices:
        print("DEVICE", d.name, d.type, d.use, getattr(d, "id", None))
except Exception as exc:
    print("devices collection error", repr(exc))
print("SYSTEM_PREFS_BEGIN")
sysp = bpy.context.preferences.system
print([a for a in dir(sysp) if 'gpu' in a.lower() or 'backend' in a.lower() or 'device' in a.lower()])
for attr in ("gpu_backend", "gpu_device_type", "gpu_shader_platform", "gpu_subdivision"):
    try:
        print(attr, getattr(sysp, attr))
    except Exception as exc:
        print(attr, "ERROR", repr(exc))
print("DEVICES_END")
