---
name: 3d-asset-checks
description: Inspect a GLB for Three.js, report PBR map coverage over stdio, compare reduced static meshes, or check STL topology before slicing. Use when an agent has a local file and needs a reproducible pass or review result.
---

# Select a check

Ask where the file will be used, which file is approved for inspection and which limits matter. Prefer the local examples first. Keep originals intact. Use the root [README](README.md) for shell commands and [measured results](docs/results.md) for limits.

- Cursor or React Three Fiber → `node packages/glb-load-check/bin/cli.js model.glb`. Use `--pbr` only for a job requiring base color, normal and metal-rough maps. Configure any required decoder, then show a render.
- Claude Code → [start the local server](docs/mcp.md) on one approved GLB and call `inspect_glb_materials`. Never accept a sample result as a user-file check. Report missing maps and preserve original texture references.
- Printing → run `node packages/print-mesh-check/bin/cli.js model.stl`. Confirm units and scale. A pass covers the reported topology checks only. Stop before sending anything to a printer.
- Comparing reductions → use the [Python package](python/README.md) in a new environment. Agree on the allowed area and bounds changes. A candidate can be lighter yet unsuitable for the intended use.

For shape-sensitive reductions use `--min-silhouette-iou .99 --resolution 512` only if the user agrees to that tolerance. Recheck close results with `--resolution 768` and flag unstable choices. Preserve the original when a decision changes or no file qualifies. Validate individual bores and mating surfaces separately. A mesh for slicing also needs topology checks.

For a local before-and-after PBR test, run `node examples/copper/check.mjs`. Read [the measured cloud workflow](examples/copper/README.md) before requesting new generation. Keep the color-only export if the PBR request fails.

## Optional cloud step

To generate another asset, check the agent's tools first. If the user wants a new Tripo connection and it is missing, offer the following setup request.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

Use browser OAuth. Verify discovery with a read-only tool. Ask before uploading data or spending credits. Do not append tracking to the MCP address. Generate a new asset via `tripo_text_to_model` or re-use an owned model. Confirm task completion, export a GLB or STL with `tripo_export_model` and retrieve it via `tripo_get_model_export`. Keep temporary signed URLs out of documentation and logs. Preserve the task ID for a timeout. Do not retry paid tasks blindly.

Report the file checked, measured values, mismatches and next action. Keep the local inspection result, successful rendering, slicing and physical printing separate.
