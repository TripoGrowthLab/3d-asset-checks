import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const origin = [0, 0, 0], x = [10, 0, 0], y = [0, 10, 0], z = [0, 0, 10];
export const closed = [[origin,y,x],[origin,x,z],[origin,z,y],[x,y,z]];
export const open = closed.slice(1);
export const badEdge = [...closed,[origin,x,[10,-10,0]]];
export const joined = [...closed,...closed.map(face =>
  face.map(point => point.map(n => -n)).reverse())];
export const ascii = triangles => 'solid sample\n' + triangles.map(t =>
  'facet normal 0 0 0\n  outer loop\n' +
  t.map(p => '    vertex ' + p.join(' ') + '\n').join('') +
  '  endloop\nendfacet\n').join('') + 'endsolid sample\n';
export function binary(triangles) {
  const b = Buffer.alloc(84 + 50*triangles.length);
  b.write('solid example in binary');
  b.writeUInt32LE(triangles.length, 80);
  triangles.forEach((t,i) => t.flat().forEach((x,j) => b.writeFloatLE(x, 96 + 50*i + 4*j)));
  return b;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync('fixtures', { recursive: true });
  writeFileSync('fixtures/closed.stl', ascii(closed));
  writeFileSync('fixtures/open.stl', ascii(open));
  writeFileSync('fixtures/bad-edge.stl', binary(badEdge));
  writeFileSync('fixtures/point-contact.stl', binary(joined));
}
