# Inspect GLB materials from a local MCP client

This read-only stdio server starts with a single GLB selected by you. A tool request cannot select another file. With no file argument it runs a scooter demo. The JSON report exposes map flags and diagnostics, not model bytes, file paths or material names.

## From the repository

Enter `packages/glb-load-check` and run `npm ci`. Supply the absolute path to its `bin/cli.js` and the file you intend to inspect to your client. For example, use this configuration in a client with an `mcpServers` setting.

```json
{
  "mcpServers": {
    "material-review": {
      "command": "node",
      "args": ["/absolute/path/to/glb-load-check/bin/cli.js", "--mcp", "/absolute/path/to/prop.glb"]
    }
  }
}
```

Restart after changing the file. List tools. Ask the client to call `inspect_glb_materials` with `{"requirePbr":true}`. Verify `demo=false`, review `problems` and inspect the rendered result. A `false` value for `ok` means that the asset failed a check. The server can still be working correctly. The default map gate rejects incomplete map sets. Use `requirePbr=false` to check basic loading requirements.

## Need to generate the texture?

Connect [Tripo Studio MCP](https://github.com/Tripo-Developer/Tripo-Studio-MCP) separately. A prompt to generate the example would request an isolated pistachio retro scooter with an orange seat and PBR textures. Ask for a credit estimate and approve the job first. Confirm completion and export the GLB. The local inspector does not call Studio. For our [measured example](results.md), PBR at generation succeeded. Separate PBR conversion on the reference-textured models did not.

For a full before-and-after example, inspect [both watering cans](../examples/copper/README.md). The standalone cloud PBR step succeeded on this generated object. A separate reference-texture workflow failed at the PBR step.

## Possible fixes

| Finding | Action |
| --- | --- |
| `demo=true` | Start the server with your own absolute GLB path. |
| `external-image` | Re-export with images embedded in the GLB. |
| `map-required` | Reconnect a known map or generate the missing texture and export again. |
| `missing-uv` | Supply the correct texture coordinates. |
| Decoder listed | Configure it in the engine before loading. |

Run `node examples/check-map.mjs` at the repository root to remove a normal-map reference in memory and restore it from a trusted copy of the same model. This demonstrates the difference between absent pixels and a broken reference. It never overwrites the original.
