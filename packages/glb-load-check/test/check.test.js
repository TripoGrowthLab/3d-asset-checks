import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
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
test('the CLI reports the same material gaps as the library for a user file', () => {
  const file = 'fixtures/triangle.glb';
  for (const strict of [false, true]) {
    const result = spawnSync(process.execPath, ['bin/cli.js', file, ...(strict ? ['--pbr'] : [])],
      { encoding: 'utf8', timeout: 3000 });
    assert.equal(result.status, strict ? 1 : 0);
    assert.equal(result.stderr, '');
    assert.deepEqual(JSON.parse(result.stdout), {
      demo: false, ...inspectGlb(readFileSync(file), { requirePbr: strict }),
    });
  }
});
test('invalid combinations exit without starting a session or silently using a sample', () => {
  for (const args of [[], ['--pbr'], ['--demo', 'fixtures/triangle.glb'],
    ['--unknown'], ['not-a-model.txt'], ['a.glb', 'b.glb']]) {
    const result = spawnSync(process.execPath, ['bin/cli.js', ...args],
      { encoding: 'utf8', timeout: 3000 });
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.ok(result.stderr.startsWith('glb-load-check:'));
  }
});
