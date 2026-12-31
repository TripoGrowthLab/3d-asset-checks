import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { inspectGlb } from '../../packages/glb-load-check/src/index.js';
import { downloadReport } from './report.js';

test('the saved report matches the selected asset, including a failed check', async () => {
  const links = [];
  const previous = globalThis.document;
  let attached;
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'a');
      return {
        click() {
          assert.equal(attached, this);
          assert.equal(this.download, 'glb-check.json');
          links.push(this.href);
        },
        remove() { attached = undefined; },
      };
    },
    body: { appendChild(a) { attached = a; } },
  };
  try {
    downloadReport(null);
    assert.equal(links.length, 0);
    for (const key of ['missing', 'scooter']) {
      const file = new URL('../../packages/glb-load-check/fixtures/' + key + '.glb', import.meta.url);
      const result = inspectGlb(readFileSync(file));
      assert.equal(result.ok, key === 'scooter');
      downloadReport(result);
      assert.equal(attached, undefined);
      const url = links.at(-1);
      assert.match(url, /^blob:/);
      const response = await fetch(url);
      assert.equal(response.headers.get('content-type'), 'application/json');
      assert.deepEqual(await response.json(), result);
    }
    assert.equal(links.length, 2);
    await new Promise(resolve => setTimeout(resolve, 1150));
    for (const url of links) await assert.rejects(fetch(url));
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
