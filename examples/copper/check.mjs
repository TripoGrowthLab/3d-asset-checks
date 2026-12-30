// Compare two Tripo Studio MCP exports in place. No network calls.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspectGlb } from '../../packages/glb-load-check/src/index.js';

const local = (file) => readFile(new URL(file, import.meta.url));
const color = inspectGlb(await local('./color.glb'), {requirePbr: true});
const pbr = inspectGlb(await local('./pbr.glb'), {requirePbr: true});
assert.deepEqual({...color,demo:false}, JSON.parse(await local('./color.json')));
assert.deepEqual({...pbr,demo:false}, JSON.parse(await local('./pbr.json')));
assert.equal(color.ok, false);
assert.equal(pbr.ok, true);
assert.deepEqual(color.materials[0].missing, ['normal', 'metallicRoughness']);
assert.equal(color.triangles, pbr.triangles);
console.table([color,pbr].map(({ok,triangles,images,materials}) => ({ok,triangles,images,missing:materials[0].missing.join(', ')})));
