# 模型能显示，能否直接用来渲染或打印

[English](results.md) · **简体中文** · [返回项目](../README.zh.md)

**模型能打开，还要做什么检查？** 看准备用它做什么。要做网页展示，先核对解码器和材质。要进切片器，先核对尺寸、开边和非流形边。轮廓相似的模型，也可能有破口。

## 三个能自己复核的例子

### 浏览器能显示，材质却很平

踏板车模型有 6,738 面，Three.js 需要 Meshopt 解码器，检测到 3 张图片。只有底色的花瓶也能显示，但缺法线贴图和金属度粗糙度贴图。先用[本地检查器](../packages/glb-load-check/README.md)核对绑定，再看光照下的材质。

```sh
node packages/glb-load-check/bin/cli.js --demo --pbr
node examples/copper/check.mjs
```

[铜水壶](../examples/copper/README.md)是另一组实测。Codex 调用 Tripo Studio MCP，为原生生成的水壶补齐两种贴图绑定。前后都是 8,572 面，图片从 1 张增加到 3 张。另有三次在参考图贴图后继续生成 PBR 的任务失败，原因未确认。没有把这两类输入混为同一结果。

### 尺寸很接近，切片器却报错

| STL | 三角面 | 开边 | 非流形边 |
| --- | ---: | ---: | ---: |
| [原件](../examples/printing/original.stl) | 31,234 | 0 | 0 |
| [减面版](../examples/printing/reduced.stl) | 4,590 | 49 | 3 |

从仓库根目录分别运行下列命令。第二条预期失败。两份文件都有设计好的通孔，但减面版还有网格裂口。Bambu Studio 导入时数出 41 条开边，脚本按坐标精确匹配数出 49 条。两者都发现异常，计数口径有差异。

```sh
node packages/print-mesh-check/bin/cli.js examples/printing/original.stl --units mm --scale 70
node packages/print-mesh-check/bin/cli.js examples/printing/reduced.stl --units mm --scale 70
```

STL 本身没有单位。`--scale 70` 只用于本次计算。仓库里的 [70 mm 副本](../examples/printing/flange-70mm.stl)另行缩放并居中，未修复网格。本地用 Bambu Lab A1、0.4 mm 喷嘴、0.20 mm Standard 和自动普通支撑切片，得到 107 层，预计用料 21.34 g。仅有[切片记录](slice-check.json)，未向设备发送任务，未实物打印。

### 缩略图看起来相同，放大才有差异

同一减面法兰的最差视角，在 256、512、768 像素下的轮廓交并比分别为 99.18%、98.18%、98.50%。若阈值是 99%，只跑第一档会放过另外两档都没通过的结果。换分辨率复查，并对需要封闭网格的任务单独启用 `--require-closed`。

[三档轮廓记录](silhouette.json) · [封闭性报告](compare-closed.json) · [本地材质检查](../examples/copper/README.md) · [安装与操作](../README.zh.md)
