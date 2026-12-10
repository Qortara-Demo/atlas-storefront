import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createStorefront } from '../src/server.mjs';

test('quote proxy preserves the API contract and rejects oversized bodies', async t => {
  let requests = 0;
  const upstream = createServer(async (req, res) => {
    requests++;
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks));
    assert.equal(req.method, 'POST');
    assert.equal(req.url, '/v1/quotes');
    assert.equal(req.headers['content-type'], 'application/json');
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ currency: 'USD', totalCents: body.items[0].quantity * 1800 }));
  });
  await new Promise(resolve => upstream.listen(0, '127.0.0.1', resolve));
  t.after(() => upstream.close());
  const storefront = createStorefront('http://127.0.0.1:' + upstream.address().port);
  await new Promise(resolve => storefront.listen(0, '127.0.0.1', resolve));
  t.after(() => storefront.close());
  const base = 'http://127.0.0.1:' + storefront.address().port;
  const request = body => fetch(base + '/api/quotes', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body
  });
  const response = await request(JSON.stringify({ items: [{ id: 'atlas-mug', quantity: 2 }] }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { currency: 'USD', totalCents: 3600 });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const oversized = await request(JSON.stringify({ padding: 'x'.repeat(16384) }));
  assert.equal(oversized.status, 413);
  assert.equal(requests, 1);
});
