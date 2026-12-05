# Blender Rendering Acceptance Receipt

Date: 2026-12-04
Machine: `STLD-468483` (Alienware 16 Area-51 AA16250, 64 GB RAM)
Scope: prove a working Blender rendering capability for Vistaglass. No Vistaglass
frontend/backend code, Verdict assets, or Blender MCP bridge were touched.

## 1. Executable and provenance

| Item | Value |
| --- | --- |
| Executable | `C:\Users\tld\DevOS\environment\DevOS-Next\tools\portable\blender\blender.exe` |
| Size | 113,095,640 bytes |
| SHA-256 | `F926B97F1431B9AFC4BEF46505E21368A3AFA5947200E3C7A7C096F877B0E59E` |
| Version | 5.2.5 LTS |
| Build hash | `5f2fd03c4701` |
| Build date | 2026-11-24 |
| Platform | Windows Release |

The binary hash matches `dependency-manifest.json` in
`C:\Users\tld\DevOS\environment\DevOS-Next` exactly, so this is the official
Blender 5.2.5 Windows x64 build recorded by DevOS:

- Source: `https://download.blender.org/release/Blender5.2/blender-5.2.5-windows-x64.zip`
- Archive SHA-256: `1fad54a676c3bb08fdcb5a2ae1eaaf02f8c492af02bd5ca292bcdbb28b6bb29a`

The manifest recorded the install under user `Aarav`
(`C:\Users\Aarav\DevOS-Next\tools\portable\blender\blender.exe`). `C:\Users\Aarav`
does not exist on this machine, no other `blender.exe` exists under
`C:\Users\tld\DevOS` or on `D:`, and the identical binary is present under
`C:\Users\tld`. The prior installation was carried over, not re-downloaded.

## 2. GPU

`nvidia-smi`: `NVIDIA GeForce RTX 5090 Laptop GPU`, driver `592.02`,
24,463 MiB, compute capability `12.0`.

Cycles device enumeration (`cycles_devices.log`) reports:

- `NVIDIA GeForce RTX 5090 Laptop GPU` (CUDA and OPTIX)
- `Intel Core Ultra 9 275HX` (CPU)
- `Intel(R) Graphics` (ONEAPI)

OptiX was forced with `compute_device_type = "OPTIX"` and only `OPTIX` devices
enabled. `--debug-cycles` in the final run logged `Using fast to trace OptiX BVH`
and the render line `RENDER_ENGINE CYCLES DEVICE GPU COMPUTE OPTIX`.

## 3. Command

```
& 'C:\Users\tld\DevOS\environment\DevOS-Next\tools\portable\blender\blender.exe' `
  --background --factory-startup --offline-mode --debug-cycles `
  --python 'C:\Vistaglass\artifacts\blender-recovery\build_scene.py'
```

Portable isolation: `$env:APPDATA` was pointed at a scratch directory during
execution and removed afterwards. Blender ran with `--offline-mode`.

## 4. Scene

`build_scene.py` builds a procedural Vistaglass scene from
`read_factory_settings(use_empty=True)`: a glass pavilion with bronze mullions,
gabled glass roof, lit interior bar and dining table, chandelier, lakeside
walkway with bollards, fire bowl, fir trees, distant ridges, dusk gradient world,
lake water, mist volume and a compositor fog-glow bloom.

- 470 objects, 20 materials
- Camera: `(1.7, -18.5, 2.30)` aimed at `(-0.35, 0, 2.25)`, 34 mm, f/4.2
- Cycles, GPU/OptiX, 128 samples, adaptive sampling, OpenImageDenoise
- 1600x900, AgX Medium High Contrast
- Saved as `vistaglass-pavilion.blend`

## 5. Render result

| Item | Value |
| --- | --- |
| Output | `artifacts\blender-recovery\vistaglass-pavilion.png` |
| Dimensions | 1600 x 900 |
| Size | 1,437,465 bytes |
| SHA-256 | `665028AE86F63E5AFC609C1E06D083D2EECFC06399F21F7C0DCDEAAF60995341` |
| Render time | 8.32 s (wall clock, `RENDER_SECONDS`) |
| Samples | 128 |
| Engine | CYCLES, GPU, OPTIX |

Verification:

- `System.Drawing`: decodes as 1600x900, `Format24bppRgb`, valid non-uniform pixels.
- `ffprobe`: `codec_name=png`, `width=1600`, `height=900`, `pix_fmt=rgb24`.
- Reopened the saved `.blend` in a fresh Blender session: engine `CYCLES`,
  device `GPU`, 128 samples, 1600x900, camera `Camera`, 470 objects, 20 materials,
  world `DuskWorld`; the PNG loads in Blender at 1600x900 with 4 channels, sRGB.
- Preview render at 640x360 / 48 samples completed in 1.26 s; OptiX smoke render
  at 480x270 / 16 samples completed in 0.739 s (`gpu-smoke.png`, verified via
  `System.Drawing`).

## 6. File hashes

| File | Bytes | SHA-256 |
| --- | --- | --- |
| `vistaglass-pavilion.png` | 1,437,465 | `665028AE86F63E5AFC609C1E06D083D2EECFC06399F21F7C0DCDEAAF60995341` |
| `vistaglass-pavilion.blend` | 507,053 | `5DAA3D030CAFAEF7FFA231512543ED9CE577C48412A0B620986FEF8DBDFCC770` |
| `build_scene.py` | 24,321 | `84FB039178B02A373E8943BC87C4C45D76372A78D5CEE748FC11B43DA674B056` |
| `vistaglass-pavilion-preview.png` | 339,891 | `A0BD52BBAF0FF0E3FC2B36C875C5C044120C14E33485BF3DBB8BEA3B4C880BF1` |
| `gpu-smoke.png` | 138,846 | `5DA3E6C7D6941B20BDB3C1DEE1235D3D5301DAD7B911C8CC1C2ED4F9F33BFE89` |
| `blender.exe` | 113,095,640 | `F926B97F1431B9AFC4BEF46505E21368A3AFA5947200E3C7A7C096F877B0E59E` |

## 7. Blender 5.2 API notes

- Sky Texture no longer accepts `NISHITA`; valid modes are
  `SINGLE_SCATTERING`, `MULTIPLE_SCATTERING`, `PREETHAM`, `HOSEK_WILKIE`.
- Sky Texture uses `aerosol_density`, not `dust_density`.
- `Scene.node_tree` is gone. The compositor is a node group assigned to
  `scene.compositing_node_group` with a `NodeGroupOutput` interface socket.
- `CompositorNodeGlare` no longer exposes `glare_type`/`quality` properties; its
  inputs are menu sockets named `Type` and `Quality`.
- `CyclesPreferences.get_devices()` returns `None`; enumerate `prefs.devices`.

## 8. Reproduce

```
$env:APPDATA='C:\Vistaglass\artifacts\blender-recovery\appdata'
& 'C:\Users\tld\DevOS\environment\DevOS-Next\tools\portable\blender\blender.exe' `
  --background --factory-startup --offline-mode `
  --python 'C:\Vistaglass\artifacts\blender-recovery\build_scene.py'
```

Add `-- --preview` for the 640x360 / 48-sample preview. Expected runtime on this
machine: ~8-9 s for the final frame, ~1.3 s for the preview.
