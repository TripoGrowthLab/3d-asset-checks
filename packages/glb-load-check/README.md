# GLB loading and PBR checks for Three.js and React Three Fiber

[English](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.md) · [简体中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh.md) · [繁體中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh-Hant.md) · [日本語](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ja.md) · [한국어](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ko.md) · [Deutsch](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.de.md) · [Français](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.fr.md) · [Español](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.es.md) · [Português](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pt.md) · [Italiano](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.it.md) · [Русский](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ru.md) · [Türkçe](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.tr.md) · [Українська](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.uk.md) · [Tiếng Việt](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.vi.md) · [Polski](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pl.md) · [Bahasa Indonesia](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.id.md) · [ไทย](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.th.md)

Inspect a GLB before handing it to `GLTFLoader` in Cursor or another editor. This local CLI reports missing resources, decoder requirements and map coverage. The included scooter has 6,738 triangles, three images and Meshopt compression.

## Quick start

Install the tested archive in an empty project with Node.js 20 or newer. Run the demo before checking your own file.

```sh
npm install --ignore-scripts https://github.com/TripoGrowthLab/3d-asset-checks/releases/download/v2.0.0/tripo-growth-lab-glb-load-check-2.0.0.tgz
npx --no-install glb-load-check --demo --pbr
npx --no-install glb-load-check model.glb
npx --no-install glb-load-check --pbr model.glb
```

Node.js 20 or newer. No GLB files are uploaded. Only open files you trust. CLI limit 128 MiB, JSON chunk 16 MiB. Exit 0 indicates this preflight passed, 1 reports issues, 2 means usage or parsing failed.

## A model loads but the surface looks flat

Run `npx --no-install glb-load-check --pbr model.glb`. Check `materials[].missing` for each material and the `decoders` list for your viewer. The [watering can](https://github.com/TripoGrowthLab/3d-asset-checks/tree/main/examples/copper) loads in both versions. Only the second file has all three maps. Both contain 8,572 triangles.

The optional PBR gate requires referenced base color, normal and metallic-roughness maps on each used material. Factors-only materials can be valid glTF and still fail this project requirement. Map presence cannot establish artistic quality. In a separate test, a color-only asset loaded in Three.js but failed this check.

## Load a passing GLB

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { inspectGlb } from '@tripo-growth-lab/glb-load-check'

const bytes = await (await fetch('/models/prop.glb')).arrayBuffer()
const report = inspectGlb(bytes, { requirePbr: true })
if (!report.ok) throw new Error(JSON.stringify(report.problems))
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const { scene } = await loader.parseAsync(bytes, '')
```

[React Three Fiber viewer](https://github.com/TripoGrowthLab/3d-asset-checks/tree/main/examples/viewer) · [Three.js loader docs](https://threejs.org/docs/pages/GLTFLoader.html)

- `external-image` or `external-buffer` → re-export with resources embedded. External file references are deliberately rejected even if the files exist next to the model.
- `missing-uv` → supply the UV set used by the material.
- `map-required` → inspect the indicated map and export the intended texture set.
- `MeshoptDecoder`, `DRACOLoader` or `KTX2Loader` → include the matching decoder for the extensions in your export. The example configures only Meshopt.
- This is a preflight. It does not decode image pixels, validate every glTF rule, evaluate scene-level visibility or compute GPU memory. Triangle counts describe mesh primitives before instancing. A valid header alone does not guarantee a successful render.

[Working examples and failure cases](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/docs/results.md)

## License

MIT for the software. The AI-generated scooter sample was made with Tripo Studio. See the [sample notice](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/NOTICE.md).
