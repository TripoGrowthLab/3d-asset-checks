// Offline demonstration. The source GLB is never modified.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { inspectGlb } from '../packages/glb-load-check/src/index.js';

const bytes = readFileSync(new URL('../packages/glb-load-check/fixtures/scooter.glb', import.meta.url));
const oldLength = bytes.readUInt32LE(12);
const doc = JSON.parse(bytes.subarray(20, 20 + oldLength).toString('utf8'));
function repack(document) {
  const json = Buffer.from(JSON.stringify(document));
  const padded = Buffer.concat([json, Buffer.alloc((-json.length) & 3, 32)]);
  const binary = bytes.subarray(20 + oldLength);
  const out = Buffer.concat([bytes.subarray(0, 20), padded, binary]);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(padded.length, 12);
  return out;
}
const saved = doc.materials[0].normalTexture;
assert.ok(saved);
delete doc.materials[0].normalTexture;
const checks = { requirePbr: true };
const before = inspectGlb(repack(doc), checks);
assert.equal(before.ok, false);
assert.deepEqual(before.materials[0].missing, ['normal']);
// Restore only the pointer recorded from this same asset. Never guess a texture index.
doc.materials[0].normalTexture = saved;
const after = inspectGlb(repack(doc), checks);
assert.equal(after.ok, true);
console.log(JSON.stringify({ before, after }, null, 2));
