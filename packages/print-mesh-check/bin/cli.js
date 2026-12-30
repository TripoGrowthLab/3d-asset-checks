#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { checkStl } from '../src/index.js';

const usage = 'print-mesh-check FILE.stl [--units mm|cm|m|in] [--scale N]\n' +
  'print-mesh-check --demo\n\n' +
  'Read-only local STL inspection. Scale changes the reported size only. No repair or printer connection.';

try {
  const { values, positionals } = parseArgs({
    options: { help: { type: 'boolean', short: 'h' }, demo: { type: 'boolean' },
      units: { type: 'string' }, scale: { type: 'string' } },
    allowPositionals: true,
  });
  if (values.help) {
    console.log(usage);
  } else {
    if (positionals.length !== (values.demo ? 0 : 1)) throw new Error(usage);
    const file = values.demo ? new URL('../fixtures/closed.stl', import.meta.url) : positionals[0];
    if (!values.demo && !/\.stl$/i.test(file)) throw new Error('Expected a .stl file');
    const stat = statSync(file);
    if (!stat.isFile() || stat.size > 64 * 1024 * 1024) throw new Error('Expected an STL of up to 64 MiB');
    const report = checkStl(readFileSync(file), {
      units: values.units ?? (values.demo ? 'mm' : 'unknown'),
      scale: Number(values.scale ?? 1),
    });
    console.log(JSON.stringify({ demo: !!values.demo, ...report }, null, 2));
    if (!report.ok) process.exitCode = 1;
  }
} catch (error) {
  console.error('print-mesh-check:', error.message);
  process.exitCode = 2;
}
