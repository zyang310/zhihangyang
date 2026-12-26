import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

// Let Vite resolve the same TypeScript and media imports the site uses, without opening a port.
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { whereIs, titleOf, windowFor, PROJECTS } = await server.ssrLoadModule('/src/world/content.ts').finally(() => server.close());

test('invalid and inherited names fall back to the room', () => {
  for (const hash of ['#%', '#%E0%A4', '#constructor', '#__proto__', '#toString', '#unknown', '#room']) {
    assert.equal(whereIs(hash), null, hash);
  }
});

test('legacy links point to the same windows as current links', () => {
  for (const hash of ['#mogi', '#projects/mogi', '#projects%2Fmogi']) {
    assert.deepEqual(whereIs(hash), { zone: 'desk', sub: 'mogi' });
  }
  assert.equal(whereIs('#experience/mogi'), null);
  assert.deepEqual(whereIs('#experience/sas'), { zone: 'desk', sub: 'sas' });
  assert.equal(whereIs('#life/travel').zone, 'map');
});

test('the Projects overview and every item in it have working addresses and titles', () => {
  assert.equal(titleOf(whereIs('#desk/projects')), 'Projects');
  assert.ok(PROJECTS.items.length);
  for (const item of PROJECTS.items) {
    assert.equal(titleOf(whereIs(`#desk/${item.id}`)), item.title);
  }
});

test('project links share one desktop window and leave other windows independent', () => {
  assert.equal(windowFor('projects'), 'projects');
  for (const item of PROJECTS.items) {
    assert.equal(windowFor(whereIs(`#projects/${item.id}`).sub), 'projects');
  }
  for (const id of ['home', 'sas', 'college']) assert.equal(windowFor(id), id);
});

test('map links only open cities in the selected country', () => {
  assert.deepEqual(whereIs('#map/japan/kyoto'), { zone: 'map', sub: 'japan', city: 'kyoto' });
  assert.equal(whereIs('#map/china/kyoto').city, undefined);
  assert.equal(whereIs('#map/constructor/kyoto').sub, undefined);
  assert.equal(whereIs('#map/japan/constructor').city, undefined);
});
