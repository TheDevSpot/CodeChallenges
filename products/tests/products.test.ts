import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test, type TestContext } from 'node:test';
import { createProductServer } from '../server/products.ts';
import { type Catalog, matchingSuggestions, nameLimit } from '../src/catalog.ts';

async function start(t: TestContext) {
  const server = createProductServer().listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = 'http://127.0.0.1:' + address.port + '/products';
  return {
    list: async (): Promise<Catalog> => (await fetch(url)).json(),
    create: (body: string) => fetch(url, { method: 'POST', body }),
    update: (id: number, isPublic: unknown) =>
      fetch(url + '/' + id, { method: 'PATCH', body: JSON.stringify({ isPublic }) }),
  };
}

test('creating a product stores the trimmed name and empty details on the server', async t => {
  const api = await start(t);
  const original = await api.list();
  const response = await api.create(JSON.stringify({ name: '  Potato 1 kg  ', price: 8 }));
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.deepEqual(created, {
    id: original.products.length + 1,
    name: 'Potato 1 kg', price: null, description: '', photo: null, isPublic: true,
  });
  assert.deepEqual((await api.list()).products, [created, ...original.products]);
});

test('bad requests do not create blank or partial products', async t => {
  const api = await start(t);
  const before = await api.list();
  for (const input of ['not json', 'null', '{}', '{"name":7}', '{"name":"  "}',
    JSON.stringify({ name: 'x'.repeat(nameLimit + 1) })]) {
    assert.equal((await api.create(input)).status, 400);
  }
  assert.deepEqual(await api.list(), before);
  assert.equal((await api.create(JSON.stringify({ name: 'x'.repeat(nameLimit) }))).status, 201);
});

test('visibility changes affect only the specified product, even when names match', async t => {
  const api = await start(t);
  const { products } = await api.list();
  const target = products.at(-1)!;
  assert.equal((await api.update(target.id, false)).status, 200);
  assert.equal((await api.update(target.id, 'true')).status, 400);
  assert.equal((await api.update(999, true)).status, 404);
  target.isPublic = false;
  assert.deepEqual((await api.list()).products, products);
});

test('suggestions match part of a name, ignore case, and omit products newly added', async t => {
  const api = await start(t);
  const catalog = await api.list();
  assert.deepEqual(matchingSuggestions(catalog, ' '), []);
  assert.deepEqual(matchingSuggestions(catalog, ' PoT '), ['Potato 1 kg', 'Potato chips', 'Sweet potato']);
  await api.create(JSON.stringify({ name: 'potato chips' }));
  assert.deepEqual(matchingSuggestions(await api.list(), 'pot'), ['Potato 1 kg', 'Sweet potato']);
});
