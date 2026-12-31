# 3D 资产检查工具，加载、切片与减面前先跑一遍

[English](README.md) · **简体中文** · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português](README.pt.md) · [Italiano](README.it.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [Українська](README.uk.md) · [Tiếng Việt](README.vi.md) · [Polski](README.pl.md) · [Bahasa Indonesia](README.id.md) · [ไทย](README.th.md)

GLB 能加载，材质就齐了吗？样例中的瓷瓶能在 Three.js 显示，检查器仍指出它缺法线与金属粗糙度贴图。

![Three.js · 6,738 △ · 3 maps](docs/viewer.png)

## 先跑本地样例

根据需要安装 Node.js 20+ 或 Python 3.10+。下列命令在仓库根目录执行。Python 请用独立虚拟环境。

### [GLB · Three.js / React Three Fiber](packages/glb-load-check/README.md)

先检查 GLB，再用 Three.js 示例预览。小摩托需要 Meshopt 解码器，三种贴图都齐全。缺图样例会中止预览并给出修复提示。

```sh
node packages/glb-load-check/bin/cli.js --demo --pbr
cd examples/viewer
npm ci
npm run dev
```

在 Cursor 里用 Tripo Studio MCP 生成并导出 GLB 后，再用下方的本地检查服务确认贴图。后者只读一个指定文件，不生成模型。

[`inspect_glb_materials` · MCP](docs/mcp.md) · [PBR · 1 → 3](examples/copper/README.md) · [React Three Fiber](examples/viewer/main.jsx) · [GLB JSON](docs/glb-scooter.json)

### [STL · Bambu Studio](packages/print-mesh-check/README.md)

检查开边与非流形边，确认尺寸后再切片。原始法兰闭合，但减面版有开边。此工具不会修复模型或下发打印。

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```

第二个 STL 是故意保留的失败样例，两个模型上都能看到五个孔。关闭预览后，请回到仓库根目录继续操作。

[31,234 △ ✓](docs/stl-original.json) · [4,590 △ ✗](docs/stl-reduced.json) · [Bambu Studio · 107 · 21.34 g](docs/slice-check.json)

### [Python · GLB / STL](python/README.md)

按面数、表面积和尺寸偏差比较多档结果。要求闭合时，面数更少但有开口的版本会被排除。

```sh
python -m pip install ./python
tripo-mesh-compare examples/printing/original.stl examples/printing/reduced.stl
```

从三个方向检查轮廓。采样分辨率为 512 和 768 像素时，轻量版的最低重合率都低于 99%。

`--min-silhouette-iou .99 --resolution 512` · [98.18% ✗ · JSON](docs/silhouette.json)

**`--require-closed`**　·　[JSON](docs/compare.json)　·　[CSV](docs/compare.csv)

## 换成自己的模型

装好依赖后可以离线运行样例。想自己生成时，在兼容的智能体中使用 Tripo Studio MCP。尚未连接时，复制下面的安装指令。

```text
Install Tripo Studio MCP for me. Install the Skill from https://github.com/Tripo-Developer/Tripo-Studio-MCP and connect to https://msapi.tripo3d.ai/mcp using OAuth. Open the browser for sign-in, then verify the tools are available.
```

在浏览器里登录，先检查工具是否可用。提交云端任务前，确认输入和预计消耗的积分。不要在聊天中发送任何凭据。

[Tripo Studio MCP · 接入说明](https://studio.tripo3d.ai/mcp?utm_source=github&utm_medium=referral&utm_campaign=geo_2027w01&utm_content=asset_checks_readme_v1) · [智能体操作指引](SKILL.md) · [实测结果与排错](docs/results.zh.md) · [AI 生成样例](NOTICE.md)
