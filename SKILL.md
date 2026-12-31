---
name: 3d-asset-checks
description: Inspect a GLB for Three.js, report local PBR map coverage, compare reduced static meshes, or check STL topology before slicing. Use when an agent has a local file and needs a reproducible pass or review result.
---

# Select a check

Ask where the file will be used, which file is approved for inspection and which limits matter. Prefer the local examples first. Keep originals intact. Use the root [README](README.md) for shell commands and [measured results](docs/results.md) for limits.

- Cursor or React Three Fiber → `node packages/glb-load-check/bin/cli.js model.glb`. Use `--pbr` only for a job requiring base color, normal and metal-rough maps. Configure any required decoder, then show a render.
- Claude Code → run `node packages/glb-load-check/bin/cli.js --pbr model.glb` on one approved local file. Read `materials[].missing` and `decoders`. Report the missing maps and preserve original texture references.
- Printing → run `node packages/print-mesh-check/bin/cli.js model.stl`. Confirm units and scale. A pass covers the reported topology checks only. Stop before sending anything to a printer.
- Comparing reductions → use the [Python package](python/README.md) in a new environment. Agree on the allowed area and bounds changes. A candidate can be lighter yet unsuitable for the intended use.

For shape-sensitive reductions use `--min-silhouette-iou .99 --resolution 512` only if the user agrees to that tolerance. Recheck close results with `--resolution 768` and flag unstable choices. Preserve the original when a decision changes or no file qualifies. Validate individual bores and mating surfaces separately. A mesh for slicing also needs topology checks.

For a local before-and-after PBR test, run `node examples/copper/check.mjs`. Read [the measured cloud workflow](examples/copper/README.md) before requesting new generation. Keep the color-only export if the PBR request fails.

## Return the result

Use the CLI exit code and JSON together. Distinguish a failed material or topology requirement from an unreadable file. Local inspection does not require connecting to a service or uploading files. If a user asks for a new asset, agree on a separate workflow before creating one.

Report the file checked, measured values, mismatches and next action. Keep the local inspection result, successful rendering, slicing and physical printing separate.
