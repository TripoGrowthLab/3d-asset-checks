import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { triangle, missing } from './make-fixtures.js';
import { inspectGlb } from '../src/index.js';

test('handles plain color and a nonzero buffer offset', () => {
  const input = Buffer.concat([Buffer.alloc(5), triangle()]).subarray(5);
  const v = inspectGlb(input);
  assert.equal(v.ok, true);
  assert.equal(v.triangles, 1);
  assert.equal(v.defaultMaterialUsed, false);
  assert.equal(inspectGlb(input, { requirePbr: true }).ok, false);
});
test('raw meshopt scooter has a loadable PBR map set', () => {
  const report = inspectGlb(readFileSync('fixtures/scooter.glb'), { requirePbr: true });
  assert.equal(report.ok, true);
  assert.deepEqual(report.decoders, ['MeshoptDecoder']);
  assert.deepEqual(report.materials[0].missing, []);
  assert.equal(report.triangles, 6738);
});
test('external image is never resolved or echoed', () => {
  const report = inspectGlb(triangle(missing));
  assert.equal(report.ok, false);
  assert.ok(report.problems.some(p => p.code === 'external-image'));
  assert.doesNotMatch(JSON.stringify(report), /missing-base-color/);
});
test('malformed container, metadata and accessors', () => {
  assert.throws(() => inspectGlb(Buffer.alloc(12)));
  assert.throws(() => inspectGlb(triangle().subarray(0, -4)));
  assert.throws(() => inspectGlb(triangle(root => root.meshes = 'not an array')));
  const data = triangle(root => { root.accessors[0].count = 6; });
  assert.equal(inspectGlb(data).problems[0].code, 'accessor-out-of-range');
});
test('missing geometry, material and UV references fail', () => {
  for (const edit of [root => root.meshes = [], root => root.accessors = [],
    root => root.materials = [], root => root.bufferViews[0].byteOffset = 1024,
    root => { root.buffers[0].uri = '../outside.bin'; }]) {
    assert.equal(inspectGlb(triangle(edit)).ok, false);
  }
  assert.ok(inspectGlb(triangle(missing)).problems.some(p => p.code === 'missing-uv'));
});
test('CLI distinguishes missing dependencies and invalid files', () => {
  const run = args => spawnSync(process.execPath, ['bin/cli.js', ...args], { encoding: 'utf8' });
  assert.equal(run(['--demo', '--pbr']).status, 0);
  assert.equal(run(['fixtures/missing.glb']).status, 1);
  assert.equal(run(['absent.glb']).status, 2);
});
for (const demo of [true, false]) {
  test('stdio SDK round trip ' + (demo ? 'with demo' : 'with a fixed local file'), async () => {
    const client = new Client({ name: 'preflight-test', version: '1.0.0' });
    const args = [resolve('bin/cli.js'), '--mcp'];
    if (!demo) args.push(resolve('fixtures/triangle.glb'));
    try {
      await client.connect(new StdioClientTransport({ command: process.execPath, args }));
      const { tools } = await client.listTools();
      assert.equal(tools.length, 1);
      assert.equal(tools[0].name, 'inspect_glb_materials');
      assert.deepEqual(Object.keys(tools[0].inputSchema.properties), ['requirePbr']);
      const reply = await client.callTool({ name: 'inspect_glb_materials', arguments: {} });
      const record = reply.structuredContent;
      assert.equal(record.demo, demo);
      assert.equal(record.ok, demo);
      assert.deepEqual(JSON.parse(reply.content[0].text), record);
      const plain = await client.callTool({ name: 'inspect_glb_materials', arguments: { requirePbr: false } });
      assert.equal(plain.structuredContent.ok, true);
    } finally { await client.close(); }
  });
}
