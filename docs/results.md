# Results from the included assets

**English** · [简体中文](results.zh.md)

**Which check should I run first?** Start with the job the asset has to do. The same file can pass a shape comparison and still fail the checks that matter to a slicer.

| What went wrong | First check | Useful control |
| --- | --- | --- |
| The model opens but the surface looks flat | Inspect texture bindings with the [GLB checker](../packages/glb-load-check/README.md). | [Color and PBR exports](../examples/copper/README.md) share the same triangle count. |
| A reduced part has the right dimensions but fails in the slicer | Count open and non-manifold edges with the [STL checker](../packages/print-mesh-check/README.md). | Compare the two [flange reports](compare-closed.json). |
| The outline passes only at low resolution | Compare the weakest view at multiple grid sizes. | [256, 512 and 768 pixel runs](silhouette.json) cross the same 99% cutoff. |

31 December 2026 UTC+8 · macOS · Node 24.20 · Python 3.12.14

## Three.js and PBR

| Input | General load | Strict PBR |
| --- | --- | --- |
| [Scooter](../packages/glb-load-check/fixtures/scooter.glb) | 6,738 triangles, 3 images, Meshopt decoder in Three.js | [Pass](glb-scooter.json) |
| Color-only vase | [Loaded in the viewer](one-map.png) | [Missing normal and metallic-roughness](glb-one-map.json) |
| [Synthetic missing resource](../packages/glb-load-check/fixtures/missing.glb) | [Preview stopped](glb-error.png) | Not accepted |
| [Scooter with a broken normal reference](../examples/check-map.mjs) | Memory-only test | [Fails before restoring the reference, passes after](restored-map.json) |

We used Tripo Studio MCP through Codex for the cloud runs. The scooter was generated in HD v3.5 with textures and PBR enabled, then exported at 1K. Three separate attempts to derive PBR maps from reference-textured assets returned a failed task, including a second texture mode for the vase. The failure response did not establish a cause. The map restoration is a local test with an existing normal map. It is not a successful cloud repair.

We checked the viewer at desktop width and 390 CSS pixels. The browser opened the scooter and the color-only vase. Wireframe, the missing-image example and a return to the working sample were exercised. Cursor and Claude Code are suggested hosts, not part of the live editor run.

The [watering can](../examples/copper/README.md) provides a separate successful material test. Tripo Studio MCP added two map bindings to a natively generated model. The two GLBs kept the same triangle count. Run `node examples/copper/check.mjs` from the root.

## Watertight STL and a local slice

| Model | Triangles | Exact boundary edges | Non-manifold edges | Bambu Studio |
| --- | ---: | ---: | ---: | --- |
| [Original flange](../examples/printing/original.stl) | 31,234 | 0 | 0 | Manifold |
| [Reduced flange](../examples/printing/reduced.stl) | 4,590 | 49 | 3 | Non-manifold |

The original came from Tripo Studio MCP HD v3.5. The reduced mesh used a P2 target of 4,000 triangles. Both have visible holes. A designed bore with a wall between its rims is different from a tear in a mesh. Bambu Studio counted 41 open edges on import for the reduced case. Our exact-coordinate test counted 49. The tools agree on the failure, but their edge totals are not interchangeable.

STL is unitless. The source was one unit across. We made a separate [70 mm copy](../examples/printing/flange-70mm.stl) by multiplying the vertices by 70 and translating XY to the plate center. No mesh repair was applied. The `--scale` flag by itself does not write this file.

A first local slice warned about a floating cantilever. The final check used the complete inherited Bambu Lab A1 profiles with a 0.4 mm nozzle, 0.20 mm Standard, Bambu PLA Basic GFA00, Textured PEI Plate and automatic normal supports. Bambu Studio 02.08.02.61 returned success on one plate with an empty warning field. The file was 69.966 × 70 × 19.448 mm. We counted 107 layer markers including support layers, last Z 19.40 mm, estimated 57 min 34 s and 21.34 g. [Verified local slice record](slice-check.json). No physical print was attempted and no machine commands are included.

## Batch comparison

The reduced flange loses 85.30% of its triangles and gains 0.765% surface area. Its maximum dimensional error relative to the original longest dimension is 0.391%. The default geometry thresholds allow it. Adding `--require-closed` rejects it. [Geometry report](compare.json) · [Closed-mesh report](compare-closed.json)

### Does the reduced flange keep its outline?

Run `tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl --min-silhouette-iou .99 --resolution 512`. The 4,590-triangle candidate fails with exit 1. Its weakest view scores 98.18%. On this thin part, the lowest score is 99.18% at 256 pixels and 98.50% at 768 pixels. [All three grids](silhouette.json) use the same files. Check more than one grid before accepting a result close to the cutoff.

## Repeat tests

Run `npm ci` and `npm test` inside each package directory. The GLB suite compares the CLI output with the JavaScript API and checks invalid inputs. For Python, install `./python` into a new environment, then run `python -m unittest discover -s python/tests -v` from the repository root. See the [setup guide](../README.md) for the viewer and the [two GLB exports](../examples/copper/README.md) for a local comparison.
