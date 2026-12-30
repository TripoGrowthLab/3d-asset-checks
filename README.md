# Check 3D assets before loading, slicing or simplifying

**English** · [简体中文](README.zh.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

One GLB, two separate questions. Does it load in Three.js, and does every material have all required maps? Three.js loaded the color-only vase. The strict PBR check correctly reported two missing maps.

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## Run the sample locally

Install Node.js 20+ or Python 3.10+ for the tools you need. Run the commands from the repository root.

### [GLB · Three.js / React Three Fiber](packages/glb-load-check/README.md)

Check the GLB with the CLI, then open the example in Three.js. The scooter uses Meshopt and has all three requested maps. A missing image stops the preview.

```sh
node packages/glb-load-check/bin/cli.js --demo --pbr
cd examples/viewer
npm ci
npm run dev
```

Creating a model for a web scene? Use Tripo Studio MCP for generation and export. The included local MCP inspector only reads the GLB. It cannot create a model, send a file or execute arbitrary paths.

[`inspect_glb_materials` · MCP](docs/mcp.md) · [PBR · 1 → 3](examples/copper/README.md) · [React Three Fiber](examples/viewer/main.jsx) · [GLB JSON](docs/glb-scooter.json)

### [STL · Bambu Studio](packages/print-mesh-check/README.md)

Read the boundary and non-manifold edge counts. Confirm size before slicing. The original flange is closed, but its reduced copy has open edges.

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```

The second STL intentionally fails. Both models retain the same five openings. Return to the repository root after closing the preview. Use a Python virtual environment.

[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

Compare reductions by triangle count, surface area and dimensions. Use the closed-mesh option to reject the lighter, open model.

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

Check all three silhouettes. At 512 and 768 pixels the lighter mesh falls below 99% overlap.

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## Make a new asset

The example is ready to run offline after setup. To create your own version, use Tripo Studio MCP in a compatible agent. Paste the setup request below only if the service is missing.

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

Sign in through the browser and verify the tools first. Confirm inputs and the credit estimate before a cloud task. Never put credentials in chat.

[Tripo Studio MCP · Setup guide](https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=asset_checks_readme_v1) · [Agent instructions](SKILL.md) · [Measured results](docs/results.md) · [AI-generated sample](NOTICE.md)
