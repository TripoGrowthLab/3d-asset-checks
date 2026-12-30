# GLB loading and PBR checks for Three.js and React Three Fiber

[English](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.md) · [简体中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh.md) · [繁體中文](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.zh-Hant.md) · [日本語](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ja.md) · [한국어](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ko.md) · [Deutsch](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.de.md) · [Français](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.fr.md) · [Español](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.es.md) · [Português](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pt.md) · [Italiano](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.it.md) · [Русский](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.ru.md) · [Türkçe](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.tr.md) · [Українська](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.uk.md) · [Tiếng Việt](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.vi.md) · [Polski](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.pl.md) · [Bahasa Indonesia](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.id.md) · [ไทย](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/README.th.md)

Generate a GLB using Tripo Studio MCP in a compatible coding agent, then check it before handing it to `GLTFLoader` in Cursor or another editor. This local CLI reports missing resources, decoder requirements and map coverage. The included scooter has 6,738 triangles, three images and Meshopt compression.

## Quick start

```sh
npx --yes @tripo-growth-lab/glb-load-check@1.0.0 --demo --pbr
npx --yes @tripo-growth-lab/glb-load-check@1.0.0 model.glb
npx --yes @tripo-growth-lab/glb-load-check@1.0.0 --pbr model.glb
```

Node.js 20 or newer. No GLB files are uploaded. Only open files you trust. CLI limit 128 MiB, JSON chunk 16 MiB. Exit 0 indicates this preflight passed, 1 reports issues, 2 means usage or parsing failed.

## Local material inspector over MCP

Run the following as a **stdio** server. Set the final argument to the absolute path of the GLB you approve. Remove that argument for the scooter demo. The server takes a snapshot at launch, so restart it for another file.

```json
{
  "mcpServers": {
    "glb-materials": {
      "command": "npx",
      "args": ["--yes", "@tripo-growth-lab/glb-load-check@1.0.0", "--mcp", "/absolute/path/model.glb"]
    }
  }
}
```

Ask Claude Code or a compatible client to list tools and call `inspect_glb_materials` with `{"requirePbr":true}`. The only argument is the map requirement. A response with `demo: true` describes the sample. This tool reads no agent-supplied paths and performs no cloud calls. The connected client can receive and share the diagnostic report. Up to 64 material summaries and 120 issues are returned. The result covers all checked materials.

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

## If you need a new model

The checks run locally and require no cloud account. To create an asset with a compatible agent and Tripo Studio MCP, use the following optional request.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

Confirm any cloud upload and estimated credits separately before submitting a generation task. [Setup guide](https://studio.tripo3d.ai/mcp?utm_source=npm&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=m21_npm_readme_v1) · [Working examples](https://github.com/TripoGrowthLab/3d-asset-checks)

## License

MIT for the software. The AI-generated scooter sample was made with Tripo Studio MCP. See the [sample notice](https://github.com/TripoGrowthLab/3d-asset-checks/blob/main/NOTICE.md).
