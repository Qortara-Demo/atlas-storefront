import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createStorefront } from '../src/server.mjs';

const revision = 'b781e7c9d462c497528b2380a9346c88a046abc2';
const apiRoot = process.env.ATLAS_API_ROOT;
assert.ok(apiRoot, 'Set ATLAS_API_ROOT to the companion API at ' + revision);
for (const [path, expected] of Object.entries({
  'src/server.mjs': '8eb08801ec71e0cf103097c127cd8beb976bd5e1',
  'src/catalog.mjs': '5bad532133412f4f4c43d9befcd75ccfab80323b'
})) {
  const bytes = await readFile(resolve(apiRoot, path));
  const actual = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  assert.equal(actual, expected, 'Pinned API blob mismatch: ' + path);
}
const { createApi } = await import(pathToFileURL(resolve(apiRoot, 'src/server.mjs')).href);
const start = async server => {
  await new Promise((done, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', done);
  });
  return 'http://127.0.0.1:' + server.address().port;
};
const stop = server => new Promise((done, reject) => server.close(error => error ? reject(error) : done()));

test('real Atlas cross-repository HTTP contract', async t => {
  const api = createApi();
  const upstream = await start(api);
  t.after(() => { if (api.listening) return stop(api); });
  const storefront = createStorefront(upstream);
  const base = await start(storefront);
  t.after(() => stop(storefront));
  const quote = items => fetch(base + '/api/quotes', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items })
  });
  await t.test('catalog matches actual API and uses integer prices', async () => {
    const direct = await fetch(upstream + '/v1/products');
    const proxied = await fetch(base + '/api/products');
    assert.equal(proxied.status, 200);
    const catalog = await proxied.json();
    assert.deepEqual(catalog, await direct.json());
    assert.equal(catalog.products.length, 3);
    assert.ok(catalog.products.every(p => Number.isInteger(p.priceCents) && Number.isInteger(p.stock)));
  });
  await t.test('quote price is server-owned, even when supplied a lower price', async () => {
    const response = await quote([{ id: 'atlas-mug', quantity: 2, priceCents: 1 }, { id: 'atlas-tote', quantity: 1 }]);
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.currency, 'USD');
    assert.equal(result.totalCents, 5800);
    assert.equal(result.lines[0].unitPriceCents, 1800);
  });
  await t.test('invalid stock, quantities and duplicate items are rejected', async () => {
    for (const items of [[{ id: 'atlas-mug', quantity: 25 }], [{ id: 'atlas-mug', quantity: 0 }], [{ id: 'atlas-mug', quantity: 1.5 }], [{ id: 'unknown', quantity: 1 }], [{ id: 'atlas-mug', quantity: 1 }, { id: 'atlas-mug', quantity: 1 }]]) {
      const response = await quote(items);
      assert.equal(response.status, 400);
      assert.equal((await response.json()).error, 'invalid quote request');
    }
  });
  await t.test('oversized requests are rejected by the storefront', async () => {
    const response = await quote([{ padding: 'x'.repeat(16384) }]);
    assert.equal(response.status, 413);
    await response.json();
  });
  await t.test('stopped API returns explicit service unavailability', async () => {
    await stop(api);
    for (const response of [await fetch(base + '/api/products'), await quote([{ id: 'atlas-mug', quantity: 1 }])]) {
      assert.equal(response.status, 503);
      assert.equal((await response.json()).error, 'catalog service unavailable');
    }
  });
});
