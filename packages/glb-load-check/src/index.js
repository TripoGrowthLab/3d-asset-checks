/**
 * Self-contained GLB 2.0 preflight. Accepts Uint8Array/ArrayBuffer in Node or a browser.
 * No URI is resolved. The report deliberately excludes asset metadata, filenames and URIs.
 */
const signature = 0x46546c67;
const jsonChunk = 0x4e4f534a;
const binChunk = 0x004e4942;
const isIndex = n => Number.isSafeInteger(n) && n >= 0;
const positive = n => isIndex(n) && n > 0;
const decoders = {
  EXT_meshopt_compression: 'MeshoptDecoder',
  KHR_meshopt_compression: 'MeshoptDecoder',
  KHR_draco_mesh_compression: 'DRACOLoader',
  KHR_texture_basisu: 'KTX2Loader',
};

function parse(bytes) {
  if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes);
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected a byte array');
  if (bytes.byteLength < 20) throw new Error('Truncated GLB header');
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const word = i => data.getUint32(i, true);
  if (word(0) !== signature || word(4) !== 2) throw new Error('Expected a GLB 2.0 file');
  if (word(8) !== bytes.byteLength) throw new Error('File length differs from GLB header');
  let root, binary = null, chunkIndex = 0;
  for (let start = 12; start < bytes.length; chunkIndex++) {
    if (start + 8 > bytes.byteLength) throw new Error('Truncated chunk header');
    const length = word(start);
    const type = word(start + 4);
    const end = start + 8 + length;
    if (length % 4 || end > bytes.length) throw new Error('Invalid or truncated chunk');
    if (!chunkIndex && type !== jsonChunk) throw new Error('First chunk must be JSON');
    if (type === jsonChunk) {
      if (chunkIndex || length > 16 * 1024 * 1024) throw new Error('Duplicate or oversized JSON chunk');
      const decoder = new TextDecoder('utf-8', { fatal: true });
      try {
        root = JSON.parse(decoder.decode(bytes.subarray(start + 8, end)));
      } catch {
        throw new Error('Unreadable GLB JSON');
      }
    } else if (type === binChunk) {
      if (binary !== null || chunkIndex !== 1) throw new Error('Unexpected BIN chunk');
      binary = bytes.subarray(start + 8, end);
    }
    start = end;
  }
  if (root?.asset?.version !== '2.0') throw new Error('Expected asset.version 2.0');
  return { root, binary, length: bytes.byteLength };
}

export function inspectGlb(bytes, { requirePbr = false } = {}) {
  const { root: doc, binary, length } = parse(bytes);
  const keys = ['buffers', 'bufferViews', 'accessors', 'images', 'textures',
    'meshes', 'materials', 'extensionsRequired', 'extensionsUsed'];
  for (const key of keys) {
    if (doc[key] === undefined) doc[key] = [];
    if (!Array.isArray(doc[key])) throw new Error('Expected array for ' + key);
    if (doc[key].length > 100000) throw new Error('Too many items in ' + key);
  }
  const problems = [];
  let totalIssues = 0;
  function issue(code, path, severity = 'error') {
    totalIssues++;
    if (problems.length < 120) problems.push({ code, path, severity });
    if (severity === 'error') valid = false;
  }
  let valid = true;
  const referenced = new Set();
  const needed = new Set();
  const array = (a, key) => isIndex(key) && key < a.length && a[key] != null;
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const required = new Set(doc.extensionsRequired);
  for (const ext of [...required, ...doc.extensionsUsed]) {
    if (typeof ext === 'string' && has(decoders, ext)) needed.add(decoders[ext]);
    else if (required.has(ext) &&
      (typeof ext !== 'string' || !/^(KHR_mesh_quantization|KHR_materials_\w+|KHR_texture_transform|EXT_texture_webp|EXT_mesh_gpu_instancing|KHR_lights_punctual)$/.test(ext))) {
      issue('review-required-extension', 'extensionsRequired', 'warning');
    }
  }

  for (const [i, buf] of doc.buffers.entries()) {
    const field = 'buffers[' + i + ']';
    if (!positive(buf?.byteLength)) { issue('bad-buffer-length', field); continue; }
    if (buf.uri !== undefined) {
      if (typeof buf.uri !== 'string' || !/^data:[^,]+,.+/.test(buf.uri)) issue('external-buffer', field);
    } else if (i === 0) {
      if (binary === null || binary.length < buf.byteLength || binary.length > buf.byteLength + 3)
        issue('bin-size-mismatch', field);
    } else if (!buf.extensions?.EXT_meshopt_compression?.fallback &&
               !buf.extensions?.KHR_meshopt_compression?.fallback) issue('missing-buffer', field);
  }

  function fits(view) {
    const offset = view?.byteOffset ?? 0;
    return array(doc.buffers, view?.buffer) && isIndex(offset) && positive(view.byteLength) &&
      offset + view.byteLength <= doc.buffers[view.buffer].byteLength;
  }
  for (const [i, view] of doc.bufferViews.entries()) {
    const at = 'bufferViews[' + i + ']';
    if (!fits(view)) issue('buffer-view-out-of-range', at);
    const compressed = view?.extensions?.EXT_meshopt_compression ?? view?.extensions?.KHR_meshopt_compression;
    if (compressed) {
      needed.add('MeshoptDecoder');
      if (!fits(compressed)) issue('compressed-view-out-of-range', at);
    }
  }
  for (const [i, attr] of doc.accessors.entries()) {
    const at = 'accessors[' + i + ']';
    const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }[attr?.type];
    const size = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[attr?.componentType];
    if (!positive(attr?.count) || !positive(n) || !positive(size)) { issue('bad-accessor', at); continue; }
    if (attr.bufferView !== undefined) {
      if (!array(doc.bufferViews, attr.bufferView)) { issue('missing-view', at); continue; }
      const view = doc.bufferViews[attr.bufferView];
      const offset = attr.byteOffset ?? 0;
      const stride = view.byteStride ?? size * n;
      if (!isIndex(offset) || !positive(stride) || stride < size * n ||
          offset + stride * (attr.count - 1) + size * n > view.byteLength)
        issue('accessor-out-of-range', at);
    }
  }
  const usableImages = doc.images.map((image, i) => {
    const at = 'images[' + i + ']';
    if (image?.uri !== undefined) {
      if (typeof image.uri === 'string' && /^data:image\/[\w.+-]+;base64,.+/.test(image.uri)) return true;
      issue('external-image', at);
    } else if (!array(doc.bufferViews, image?.bufferView) || !fits(doc.bufferViews[image.bufferView]) ||
               typeof image?.mimeType !== 'string' || !image.mimeType.startsWith('image/')) {
      issue('missing-image-data', at);
    } else return true;
    return false;
  });
  const usableTextures = doc.textures.map((texture, i) => {
    const choices = [texture?.source, texture?.extensions?.KHR_texture_basisu?.source,
      texture?.extensions?.EXT_texture_webp?.source, texture?.extensions?.EXT_texture_avif?.source];
    if (choices.some(id => isIndex(id) && usableImages[id])) return true;
    issue('missing-image-source', 'textures[' + i + ']');
    return false;
  });
  let triangles = 0, primitives = 0, defaultUsed = false;
  for (const [i, mesh] of doc.meshes.entries()) {
    const at = 'meshes[' + i + ']';
    if (!Array.isArray(mesh?.primitives) || !mesh.primitives.length) { issue('missing-primitives', at); continue; }
    for (const [j, primitive] of mesh.primitives.entries()) {
      primitives++;
      const path = at + '.primitives[' + j + ']';
      const p = primitive ?? {};
      const pos = p.attributes?.POSITION;
      if (!array(doc.accessors, pos) || doc.accessors[pos].type !== 'VEC3') issue('missing-position', path);
      if (p.indices !== undefined && !array(doc.accessors, p.indices)) issue('missing-indices', path);
      const accessor = p.indices ?? pos;
      const count = array(doc.accessors, accessor) ? doc.accessors[accessor]?.count : 0;
      if (positive(count)) {
        if ((p.mode ?? 4) === 4) {
          if (count % 3) issue('incomplete-triangle', path);
          triangles += Math.floor(count / 3);
        } else if ([5, 6].includes(p.mode)) triangles += Math.max(0, count - 2);
      }
      if (p.material === undefined) defaultUsed = true;
      else if (!array(doc.materials, p.material)) issue('missing-material', path);
      else {
        referenced.add(p.material);
        const material = doc.materials[p.material];
        const maps = [material.pbrMetallicRoughness?.baseColorTexture,
          material.pbrMetallicRoughness?.metallicRoughnessTexture, material.normalTexture,
          material.emissiveTexture, material.occlusionTexture];
        for (const map of maps.filter(Boolean)) {
          const coord = map.extensions?.KHR_texture_transform?.texCoord ?? map.texCoord ?? 0;
          if (!isIndex(coord) || !array(doc.accessors, p.attributes?.['TEXCOORD_' + coord]))
            issue('missing-uv', path);
        }
      }
    }
  }
  if (!primitives) issue('no-renderable-mesh', 'meshes');
  if (defaultUsed && requirePbr) issue('missing-pbr-material', 'meshes');
  const materials = doc.materials.map((m, i) => {
    const used = referenced.has(i), path = 'materials[' + i + ']';
    function map(info, key) {
      if (info === undefined) return false;
      if (isIndex(info?.index) && usableTextures[info.index]) return true;
      issue('missing-texture', path + '.' + key);
      return false;
    }
    const pbr = m?.pbrMetallicRoughness;
    const maps = {
      baseColor: map(pbr?.baseColorTexture, 'baseColor'),
      normal: map(m?.normalTexture, 'normal'),
      metallicRoughness: map(pbr?.metallicRoughnessTexture, 'metallicRoughness'),
      occlusion: map(m?.occlusionTexture, 'occlusion'),
      emissive: map(m?.emissiveTexture, 'emissive'),
    };
    const missing = ['baseColor', 'normal', 'metallicRoughness'].filter(key => !maps[key]);
    if (used && requirePbr) {
      for (const key of missing) issue('map-required', path + '.' + key);
      if (m?.extensions?.KHR_materials_unlit) issue('unlit-material', path);
    }
    return { index: i, used, maps, missing };
  });
  return { ok: valid, bytes: length, primitives, triangles, images: doc.images.length,
    materials, defaultMaterialUsed: defaultUsed, requirePbr, decoders: [...needed].sort(),
    problems, totalIssues };
}
