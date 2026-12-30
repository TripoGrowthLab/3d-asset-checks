const limit = 400_000;
const unitsInMM = { mm: 1, cm: 10, m: 1000, in: 25.4 };
const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/;
const isFinitePoint = p => p.every(Number.isFinite);

function* binary(view, count) {
  if (count > limit) throw new Error('Triangle limit exceeded');
  for (let i = 0; i < count; i++) {
    const values = [];
    for (let j = 0; j < 9; j++)
      values.push(view.getFloat32(84 + 50*i + 12 + 4*j, true));
    if (!isFinitePoint(values)) throw new Error('Nonfinite vertex');
    yield [values.slice(0,3), values.slice(3,6), values.slice(6,9)];
  }
}

function* ascii(bytes) {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  let state = 'solid', face, count = 0;
  for (const match of text.matchAll(/[^\r\n]+/g)) {
    const line = match[0].trim();
    if (!line) continue;
    const tokens = line.split(/\s+/);
    const command = tokens[0].toLowerCase();
    if (state === 'solid' && command === 'solid') { state = 'facet'; continue; }
    if (state === 'facet' && command === 'endsolid') { state = 'solid'; continue; }
    if (state === 'facet' && /^facet\s+normal\s+/i.test(line) && tokens.length === 5 &&
        tokens.slice(2).every(value => decimal.test(value) && Number.isFinite(Number(value)))) {
      state = 'outer'; face = []; continue;
    }
    if (state === 'outer' && /^outer\s+loop$/i.test(line)) { state = 'vertex'; continue; }
    if (state === 'vertex' && command === 'vertex' && tokens.length === 4 &&
        tokens.slice(1).every(value => decimal.test(value))) {
      const point = tokens.slice(1).map(Number);
      if (!isFinitePoint(point)) throw new Error('Nonfinite vertex');
      face.push(point);
      if (face.length === 3) state = 'endloop';
      continue;
    }
    if (state === 'endloop' && /^endloop$/i.test(line)) { state = 'endfacet'; continue; }
    if (state === 'endfacet' && /^endfacet$/i.test(line)) {
      if (++count > limit) throw new Error('Triangle limit exceeded');
      yield face;
      state = 'facet'; continue;
    }
    throw new Error('Invalid ASCII STL or truncated binary STL. Expected ' + state);
  }
  if (state !== 'solid') throw new Error('Incomplete ASCII STL');
}

function forest() {
  const parent = [];
  function add() { parent.push(parent.length); }
  function find(i) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  function join(a, b) {
    const u = find(a), v = find(b);
    if (u !== v) parent[v] = u;
  }
  return { add, find, join };
}

const subtract = (p, q) => [p[0]-q[0], p[1]-q[1], p[2]-q[2]];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const round = n => Number(n.toPrecision(9));

/** Exact-coordinate edge and vertex-link check. Does not modify geometry. */
export function checkStl(bytes, { units = 'unknown', scale = 1 } = {}) {
  if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes);
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected a byte array');
  if (units !== 'unknown' && !Object.hasOwn(unitsInMM, units))
    throw new Error('Select mm, cm, m, in, or unknown');
  if (!Number.isFinite(scale) || scale <= 0 || scale > 1e6) throw new Error('Invalid scale');
  if (bytes.length > 64 * 1024 * 1024) throw new Error('Above 64 MiB');
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = bytes.length >= 84 ? data.getUint32(80, true) : -1;
  const isBinary = count >= 0 && 84 + 50 * count === bytes.length;
  const source = isBinary ? binary(data, count) : ascii(bytes);
  const vertices = new Map(), edges = new Map(), faces = new Set();
  const corners = forest(), shells = forest(), cornerVertex = [];
  let min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  let triangles = 0, degenerates = 0, duplicates = 0, volume6 = 0, origin;
  for (const tri of source) {
    triangles++;
    origin ??= tri[0];
    const ids = tri.map(v => {
      if (v.some(x => Math.abs(x) > 1e12)) throw new Error('Coordinate out of range');
      for (let j=0; j<3; j++) {
        max[j] = Math.max(max[j], v[j]);
        min[j] = Math.min(min[j], v[j]);
      }
      const key = v.join(',');
      if (!vertices.has(key)) vertices.set(key, vertices.size);
      return vertices.get(key);
    });
    const [a,b,c] = tri;
    const normal = cross(subtract(b,a), subtract(c,a));
    if (normal.every(x => x === 0)) { degenerates++; continue; }
    const faceKey = ids.slice().sort((x,y) => x-y).join(',');
    if (faces.has(faceKey)) { duplicates++; continue; }
    const face = faces.size;
    faces.add(faceKey);
    shells.add();
    volume6 += dot(subtract(a,origin), normal);
    for (const v of ids) { corners.add(); cornerVertex.push(v); }
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      const forward = ids[i] < ids[j];
      const lo = forward ? i : j, hi = forward ? j : i;
      const key = ids[lo] * (3 * limit + 1) + ids[hi];
      const e = edges.get(key);
      if (!e) {
        edges.set(key, { face, left: face*3+lo, right: face*3+hi, count: 1, forward });
      } else {
        e.count++;
        e.flipped = forward === e.forward;
        shells.join(e.face, face);
        corners.join(e.left, face*3+lo);
        corners.join(e.right, face*3+hi);
      }
    }
  }
  if (!triangles) throw new Error('No triangles');
  let boundaryEdges = 0, nonManifoldEdges = 0, windingConflicts = 0;
  for (const edge of edges.values()) {
    if (edge.count === 1) boundaryEdges++;
    else if (edge.count > 2) nonManifoldEdges++;
    else if (edge.flipped) windingConflicts++;
  }
  const vertexFans = new Int32Array(vertices.size);
  let pointContacts = 0;
  for (let i = 0; i < cornerVertex.length; i++) {
    if (corners.find(i) === i && ++vertexFans[cornerVertex[i]] === 2) pointContacts++;
  }
  let components = 0;
  for (let i=0; i<faces.size; i++) if (shells.find(i) === i) components++;
  const closed = !!faces.size && !boundaryEdges && !nonManifoldEdges && !pointContacts;
  const oriented = closed && !windingConflicts;
  const ok = oriented && !duplicates && !degenerates && volume6 > 0;
  const size = subtract(max, min).map(v => v*scale);
  const mm = units === 'unknown' ? null : size.map(v => round(v*unitsInMM[units]));
  const warnings = [];
  if (!mm) warnings.push('STL has no units. Specify the intended units before slicing.');
  if (mm && Math.min(...mm) < 1) warnings.push('A dimension is under 1 mm. Confirm scale.');
  if (components > 1) warnings.push('Multiple shells. Check separation, intersections and orientation.');
  if (oriented && volume6 <= 0) warnings.push('Non-positive net signed volume. Check winding and thickness.');
  return {
    ok, format: isBinary ? 'binary' : 'ascii', triangles, vertices: vertices.size,
    uniqueNondegenerateTriangles: faces.size, boundaryEdges, nonManifoldEdges,
    pointContacts, windingConflicts, duplicates, degenerates, components,
    closed, oriented, units, scale, dimensions: size.map(round), dimensionsMM: mm,
    signedVolumeMM3: oriented && mm && !duplicates && !degenerates ?
      round(volume6 / 6 * Math.pow(scale * unitsInMM[units], 3)) : null,
    warnings,
    scope: 'Topology only. No tests for self-intersection, clearance, wall thickness, support or printability.',
  };
}
