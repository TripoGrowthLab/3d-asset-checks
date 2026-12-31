# Check STL topology before slicing

[English](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.md) · [简体中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh.md) · [繁體中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh-Hant.md) · [日本語](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ja.md) · [한국어](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ko.md) · [Deutsch](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.de.md) · [Français](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.fr.md) · [Español](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.es.md) · [Português](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pt.md) · [Italiano](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.it.md) · [Русский](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ru.md) · [Türkçe](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.tr.md) · [Українська](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.uk.md) · [Tiếng Việt](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.vi.md) · [Polski](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pl.md) · [Bahasa Indonesia](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.id.md) · [ไทย](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.th.md)

Does an exported model need repair? Check the actual STL from Tripo Studio or any other generator. The tool checks boundary edges, non-manifold edges, point contacts, duplicate faces and inconsistent winding without editing the file. It never contacts a printer.

## Quick start

Install the tested archive in an empty project with Node.js 20 or newer. Run the demo before checking your own file.

```sh
npm install --ignore-scripts https://github.com/TripoGrowthLab/3d-asset-checks/releases/download/v2.0.0/tripo-growth-lab-print-mesh-check-1.0.1.tgz
npx --no-install print-mesh-check --demo
npx --no-install print-mesh-check model.stl --units mm
npx --no-install print-mesh-check normalized.stl --units mm --scale 70
```

Node.js 20 or newer, no runtime dependencies. The CLI accepts binary and conventional line-based ASCII STL. Limits are 64 MiB and 400,000 triangles. `--units` accepts `mm`, `cm`, `m` and `in`. Without a unit the millimetre fields are null. Choose units based on the source, since STL does not encode them. `--scale` changes the report only.

## Read the result

- Exit 0 means the checks passed. A mesh may still self-intersect, have thin walls, need supports or contain disconnected shells. Inspect warnings even when it passes.
- Exit 1 means the mesh needs review. Correct the source or choose a different export, then check it again.
- Exit 2 means invalid usage or unreadable input. For 3MF export the relevant part as STL, preserving scale. Recheck plate transforms and settings separately.

Exact coordinate equality identifies shared vertices. Duplicate and zero-area faces are counted and excluded from edge incidence. A boundary has one incident face. More than two is non-manifold. Two faces with the same direction on a shared edge conflict. Disconnected fans at a shared point are counted separately. Negative or zero signed volume fails the check on an otherwise closed oriented model. Mixed shell orientation, internal interfaces and geometric intersections need dedicated tools.

## A measured example

We exported a 31,234-triangle flange and a lighter 4,590-triangle variant. The original passed and the reduced mesh had open edges. Both retained the five visible openings. Bambu Studio also reported the reduced file as non-manifold. Edge totals differ between importers, so compare reports from the same method.

[Files and local slicing record](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/results.md) · [CLI source](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/packages/print-mesh-check/src/index.js)

```js
import { readFileSync } from 'node:fs'
import { checkStl } from '@tripo-growth-lab/print-mesh-check'
const report = checkStl(readFileSync('model.stl'), { units: 'mm' })
console.log(report.dimensionsMM, report.boundaryEdges, report.ok)
```

[Working examples and failure cases](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/results.md)

## License

MIT for the software. The bundled tetrahedron fixtures are synthetic test shapes.
