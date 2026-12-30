# Compare mesh reductions from Python

[English](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.md) · [简体中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh.md) · [繁體中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh-Hant.md) · [日本語](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ja.md) · [한국어](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ko.md) · [Deutsch](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.de.md) · [Français](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.fr.md) · [Español](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.es.md) · [Português](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pt.md) · [Italiano](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.it.md) · [Русский](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ru.md) · [Türkçe](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.tr.md) · [Українська](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.uk.md) · [Tiếng Việt](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.vi.md) · [Polski](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pl.md) · [Bahasa Indonesia](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.id.md) · [ไทย](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.th.md)

Use `tripo-mesh-compare` to choose the lightest acceptable static mesh. Compare a Tripo Studio MCP export and one or more reduced GLBs or STLs by measured triangle count, surface area and bounding-box drift. The optional closed-mesh requirement can reject an otherwise attractive reduction. The command has no cloud dependency.

## Run from source

Use Python 3.10 or newer. From the [repository root](https://github.com/TripoGrowthLab/3d-asset-checks), in a virtual environment, run

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl --require-closed
```

Without the closed-mesh requirement the supplied 4,590-triangle candidate passes the area and size limits. With `--require-closed` the command returns 1 and `choice` is null. Exit 0 selects a lighter candidate. Exit 2 indicates invalid input or usage.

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

## From a new model

A compatible agent can use [Tripo Studio MCP](https://studio.tripo3d.ai/mcp) to generate the original and create multiple smart low-poly candidates from it. Check the credit estimate before each cloud task. Preserve the source when no candidate passes.

[Source and test data](https://github.com/TripoGrowthLab/3d-asset-checks) · [Usage in the project](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/results.md)
