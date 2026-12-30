import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

function pad(data, value) {
  return Buffer.concat([data, Buffer.alloc((-data.length) & 3, value)]);
}
export function triangle(modify = () => {}) {
  const positions = Buffer.alloc(36);
  [-1,-1,0, 1,-1,0, 0,1,0].forEach((x, i) => positions.writeFloatLE(x, 4*i));
  const root = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    buffers: [{ byteLength: 36 }],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3',
      min: [-1,-1,0], max: [1,1,0] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.2, 0.8, 0.55, 1] } }],
  };
  modify(root);
  const json = pad(Buffer.from(JSON.stringify(root)), 0x20);
  const header = Buffer.alloc(20);
  header.write('glTF');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + positions.length, 8);
  header.writeUInt32LE(json.length, 12);
  header.write('JSON', 16);
  const bin = Buffer.alloc(8);
  bin.writeUInt32LE(positions.length);
  bin.write('BIN\0', 4);
  return Buffer.concat([header, json, bin, positions]);
}
export function missing(doc) {
  doc.images = [{ uri: 'missing-base-color.png' }];
  doc.textures = [{ source: 0 }];
  doc.materials[0].pbrMetallicRoughness.baseColorTexture = { index: 0 };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync('fixtures', { recursive: true });
  writeFileSync('fixtures/triangle.glb', triangle());
  writeFileSync('fixtures/missing.glb', triangle(missing));
}
