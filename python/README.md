# Compare mesh reductions from Python

[English](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.md) · [简体中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh.md) · [繁體中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh-Hant.md) · [日本語](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ja.md) · [한국어](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ko.md) · [Deutsch](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.de.md) · [Français](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.fr.md) · [Español](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.es.md) · [Português](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pt.md) · [Italiano](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.it.md) · [Русский](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ru.md) · [Türkçe](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.tr.md) · [Українська](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.uk.md) · [Tiếng Việt](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.vi.md) · [Polski](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pl.md) · [Bahasa Indonesia](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.id.md) · [ไทย](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.th.md)

A smaller file can lose its shape. The flange in this example went from 31,234 to 4,590 triangles after reduction through Tripo Studio MCP. Its surface area changed by just 0.765%, yet the worst silhouette overlapped by only 98.18% at 512 pixels.

Use `tripo-mesh-compare` to shortlist static GLBs or STLs after reduction. The Python tool runs locally. It never calls a generation service or uploads your files.

## Run from source

Use Python 3.10 or newer. From the [repository root](https://github.com/TripoGrowthLab/3d-asset-checks), in a virtual environment, run

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl --require-closed
```

Without the closed-mesh requirement the supplied 4,590-triangle candidate passes the area and size limits. With `--require-closed` the command returns 1 and `choice` is null. Exit 0 selects a lighter candidate. Exit 2 indicates invalid input or usage.

## Does the outline survive?

Use the same local coordinates, units and pose for the original and all candidates. For this check, require 99% overlap on **each** of three orthographic views.

```sh
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl --min-silhouette-iou .99 --resolution 512
```

Expect exit 1 with `"silhouette"` in `issues`. The thinner side view is sensitive to sampling. Here are the lowest intersections over union (IoU) across all three views of this one part.

| Pixels per side | Minimum IoU | 99% shape test |
| ---: | ---: | --- |
| 256 | 99.18% | Pass |
| 512 | 98.18% | Fail |
| 768 | 98.50% | Fail |

Use the default 512 grid and check again at 768 or 1024 near the limit. Keep the original when the result changes. An overlap check can miss a filled screw hole or a hidden cavity. Check critical features separately. Use `--require-closed` when holes in the mesh would block the next step. A closed mesh still needs a slicer check before printing.

[Measured example](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/silhouette.json) · [Original and reduced STL](https://github.com/TripoGrowthLab/3d-asset-checks/tree/main/examples/printing)

## Compare a batch

```sh
tripo-mesh-compare source.glb candidates/*.glb --triangle-limit 12000 --max-area-pct 3 --max-extent-pct 1.5 --csv > comparison.csv
```

Area change is relative to the source. The largest absolute dimension change is divided by the longest source dimension, keeping thin axes and flat shapes well defined. Defaults are 3% and 1.5%. The CSV contains one row per candidate, sorted by triangle count. The default JSON also includes the source and the chosen file.

```python
from tripo_mesh_compare import compare

result = compare("source.stl", ["near.stl", "far.stl"], require_closed=True)
print(result["choice"])
```

Use trusted local static meshes with consistent units and axes. GLB input should use embedded buffer views without Draco or Meshopt. Mesh transforms are applied. Vertices at exactly equal positions are merged for connectivity. This does not compare texture appearance, deformation, shell intersections, mechanical tolerances or printing safety. Inspect each candidate before export.

## What the silhouette test measures

Each occupied pixel tags a ray that would hit a projected triangle. The tool compares the two masks along XY, XZ and YZ in the source axes. It divides their intersection by their union separately on each view. The square frame is centred on the source and measures 116% of its longest side. A candidate outside the frame fails with `outside_reference_frame`. If the source has an empty projection, try finer sampling or inspect the source before comparing.

With `--min-silhouette-iou`, JSON adds a `silhouette_iou` object per result. CSV adds `iou_xy`, `iou_xz` and `iou_yz`. An out-of-frame result has no score. The overlap check is optional. Existing commands keep their original columns.

## Start from an agent

If a user wants Claude Code or Codex to prepare new candidates, ask it to use the original file for each reduction. Keep every exported file separate. Request a plain, uncompressed mesh in a common pose. For example, try this after agreeing on a cloud budget.

> Use Tripo Studio MCP to make two reduced copies of my original model. Keep the original unchanged. Export both to the same coordinate system. Use the local Python checker with a 99% minimum silhouette overlap and repeat at 768 pixels. For a mechanical part, inspect each bore separately. Report the measured triangles and the reasons for every rejection. If nothing passes, keep the source.

For an optional first connection in a compatible agent, use this setup request.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```


See the [official setup instructions](https://github.com/Tripo-Developer/Tripo-Studio-MCP). Use browser OAuth. Confirm upload permission and the credit estimate before each cloud task. Local comparison works without an account.

[Source and test data](https://github.com/TripoGrowthLab/3d-asset-checks) · [Usage in the project](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/results.md)
