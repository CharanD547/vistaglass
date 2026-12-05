import bpy, json, sys
from bpy.app import version_string, build_hash, build_platform

def norm(value):
    if isinstance(value, bytes):
        return value.decode("utf-8", "replace")
    if isinstance(value, (list, tuple)):
        return [norm(v) for v in value]
    if isinstance(value, dict):
        return {str(k): norm(v) for k, v in value.items()}
    return value

report = {
    "blender": version_string,
    "build_hash": build_hash,
    "platform": build_platform,
    "python": sys.version.split()[0],
}

try:
    import gpu
    report["gpu_backend"] = gpu.platform.backend_type_get()
    report["gpu_vendor"] = gpu.platform.vendor_get()
    report["gpu_renderer"] = gpu.platform.renderer_get()
    report["gpu_version"] = gpu.platform.version_get()
except Exception as exc:
    report["gpu_module_error"] = repr(exc)

try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.refresh_devices()
    report["compute_device_type_initial"] = prefs.compute_device_type
    report["devices"] = [
        {"name": d.name, "type": d.type, "use": d.use}
        for d in prefs.get_devices()[0]
    ]
    supported = []
    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            devs = prefs.get_devices()[0]
            supported.append({
                "backend": backend,
                "devices": [d.name for d in devs],
                "count": len(devs),
            })
        except Exception as exc:
            supported.append({"backend": backend, "error": repr(exc)})
    report["backend_probe"] = supported
except Exception as exc:
    report["cycles_error"] = repr(exc)

print("GPU_REPORT_BEGIN")
print(json.dumps(norm(report), indent=2))
print("GPU_REPORT_END")
