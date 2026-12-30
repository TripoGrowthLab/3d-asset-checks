# Can a 3D MCP server add PBR maps to a model with color only?

Tripo Studio MCP added normal and metallic-roughness maps to this generated watering can using `tripo_generate_pbr`. Both GLBs contain 8,572 triangles. The first has one image, the second has three. The local inspector verifies the bindings without sending the file to a service.

| [Before · base color](color.glb) | [After · PBR](pbr.glb) |
| --- | --- |
| ![Copper can with color only](color.jpg) | ![Copper can after the material operation](pbr.jpg) |
| [1 image · strict check failed](color.json) | [3 images · strict check passed](pbr.json) |

Blender 5.2.2 rendered the files from the same view with the same lights. A map can exist without being physically accurate. Review the highlights on the hammered body and the softer reflection on the wooden handle.

## Check both files locally

From the root of this repository with Node.js 20 or newer, run the script below. It checks the original binary exports against the two recorded reports.

```sh
node examples/copper/check.mjs
```

To check the same files in Claude Code or another MCP client, follow the [single-file inspector setup](../../docs/mcp.md). Start with the absolute path to `color.glb`, call `inspect_glb_materials` with `requirePbr=true`, then change the startup path to `pbr.glb` and restart. Expect `demo=false` both times.

## Generate a new pair

Connect [Tripo Studio MCP](https://github.com/Tripo-Developer/Tripo-Studio-MCP) in a supported client. Verify tools, file permissions and estimated charges before starting. This run used the Codex host. Use [the prompt and recorded options](run.json) as a starting point and check the live schema.

1. We used `tripo_text_to_model` with textures on and PBR off. We polled `tripo_get_model_task`, then exported the first model using `tripo_export_model` and `tripo_get_model_export`.
2. We supplied the generated model ID to `tripo_generate_pbr`, waited for success and exported the new model separately. Use a distinct stable idempotency key for each write and keep all IDs and signed links private.
3. Test both exported files. If a material can be planned from the start, the [scooter example](../../docs/results.md) also worked with PBR requested during initial generation.

## What failed

We also attempted the separate PBR step on a leather case and a vase after texturing imported white models from reference images. Those tasks failed, including a second texture mode on the vase. No cause was returned. We cannot infer that all imported models fail, or that every native model will succeed. Keep the last good color export.

## 中文实测

Tripo Studio MCP 给一把已有基础色的铜壶补出了法线和金属度粗糙度贴图，前后都是 8,572 个三角面。先在仓库根目录运行上方命令，观察贴图从 1 张变为 3 张。需要在 Claude Code 中检查时，按[接入指引](../../docs/mcp.md)分别指定两个文件，换文件后重启检查器。

这次成功的是直接生成的铜壶。先上传白模、再按参考图上色的皮箱和花瓶，在补 PBR 这一步失败，返回结果没有说明原因。请保留基础色版本，先检查导出的贴图，再决定是否继续消耗积分。
