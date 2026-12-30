import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { checkStl } from '../src/index.js';
import { ascii, binary, closed, open, badEdge, joined } from './shapes.js';

test('closed oriented tetrahedron in ASCII and binary with a solid header', () => {
  for (const input of [Buffer.from(ascii(closed)), binary(closed)]) {
    const report = checkStl(input, { units: 'mm' });
    assert.equal(report.ok, true);
    assert.equal(report.components, 1);
    assert.deepEqual(report.dimensionsMM, [10,10,10]);
    assert.ok(Math.abs(report.signedVolumeMM3 - 1000/6) < .0001);
  }
});
test('units are explicit and scaling does not mutate input', () => {
  const data = binary(closed);
  const report = checkStl(data);
  assert.equal(report.dimensionsMM, null);
  assert.equal(report.signedVolumeMM3, null);
  const mm = checkStl(data, { units: 'in', scale: 2 });
  assert.deepEqual(mm.dimensionsMM, [508,508,508]);
  assert.deepEqual(data, binary(closed));
  assert.throws(() => checkStl(data, { units: 'km' }));
  assert.throws(() => checkStl(data, { scale: 0 }));
});
test('open triangle ring', () => {
  const r = checkStl(binary(open));
  assert.equal(r.boundaryEdges, 3);
  assert.equal(r.ok, false);
});
test('edge shared by three faces', () => {
  assert.equal(checkStl(binary(badEdge)).nonManifoldEdges, 1);
});
test('touching at only one vertex is not a manifold', () => {
  const report = checkStl(binary(joined));
  assert.equal(report.pointContacts, 1);
  assert.equal(report.boundaryEdges, 0);
  assert.equal(report.closed, false);
  assert.equal(report.components, 2);
});
test('duplicate and degenerate faces reported before topology checks', () => {
  const r = checkStl(binary([...closed, closed[0], Array(3).fill([0,0,0])]));
  assert.equal(r.ok, false);
  assert.equal(r.duplicates, 1);
  assert.equal(r.degenerates, 1);
  assert.equal(r.uniqueNondegenerateTriangles, 4);
});
test('local winding conflict and full inversion', () => {
  const flip = t => t.slice().reverse();
  const mixed = checkStl(binary([flip(closed[0]), ...open]));
  assert.equal(mixed.windingConflicts, 3);
  assert.equal(mixed.ok, false);
  const inverted = checkStl(binary(closed.map(flip)), { units: 'mm' });
  assert.ok(inverted.signedVolumeMM3 < 0);
  assert.equal(inverted.ok, false);
});
test('bad binary, no facets, and malformed ASCII', () => {
  assert.throws(() => checkStl(binary([])));
  assert.throws(() => checkStl(binary(closed).subarray(0, 144)));
  assert.throws(() => checkStl(Buffer.from(ascii(open).replace('endloop', 'oops'))));
  const b = binary(open);
  b.writeFloatLE(NaN, 96);
  assert.throws(() => checkStl(b));
});
test('CLI exit status', () => {
  const run = path => spawnSync(process.execPath, ['bin/cli.js', path]).status;
  assert.equal(run('fixtures/closed.stl'), 0);
  assert.equal(run('fixtures/open.stl'), 1);
  assert.equal(run('fixtures/point-contact.stl'), 1);
  assert.equal(run('unknown.stl'), 2);
});
