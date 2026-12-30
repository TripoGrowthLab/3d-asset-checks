#!/usr/bin/env node
import { open } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { inspectGlb } from '../src/index.js';

const help = 'glb-load-check [--pbr] FILE.glb\n' +
  'glb-load-check --mcp [FILE.glb]\n' +
  'glb-load-check --demo [--pbr]\n\n' +
  'Read a single self-contained GLB. No uploads or URI resolution. Max file size 128 MiB.\n' +
  'The MCP server uses a bundled demo if no file is specified. Restart to inspect another file.';

async function main() {
  const { values, positionals } = parseArgs({
    options: { help: { type: 'boolean', short: 'h' }, pbr: { type: 'boolean' },
      mcp: { type: 'boolean' }, demo: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.help) { console.log(help); return; }
  if (positionals.length > 1 || (values.demo && positionals.length) ||
    (!positionals.length && !(values.demo || values.mcp)) || (values.mcp && values.pbr))
    throw new Error(help);
  const demo = positionals.length === 0;
  if (!demo && !/\.glb$/i.test(positionals[0])) throw new Error('Expected one .glb file');
  const file = await open(demo ? new URL('../fixtures/scooter.glb', import.meta.url) : positionals[0], 'r');
  let bytes;
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > 128 * 1024 * 1024) throw new Error('Expected a regular GLB up to 128 MiB');
    bytes = Buffer.alloc(stat.size);
    let at = 0;
    while (at < stat.size) {
      const { bytesRead } = await file.read(bytes, at, stat.size - at, at);
      if (!bytesRead) throw new Error('File changed while reading');
      at += bytesRead;
    }
  } finally { await file.close(); }
  if (!values.mcp) {
    const report = inspectGlb(bytes, { requirePbr: !!values.pbr });
    console.log(JSON.stringify({ demo, ...report }, null, 2));
    if (!report.ok) process.exitCode = 1;
    return;
  }
  const { serve } = await import('../src/mcp.js');
  await serve(bytes, demo);
}

main().catch(e => {
  console.error('glb-load-check:', e.message);
  process.exitCode = 2;
});
