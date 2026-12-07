// The one-time measurement and sync of the stored news and programs against the seed, before the editor goes back
// on (src/lib/seedSync.ts; Péter 20161, Marveen 10804), with the store faked. Both directions: GET only reads and
// names every difference; POST with the measured digest makes the stored lists the seed's and keeps the rest; a
// wrong key, a late call, an empty store, a store changed since the measurement or nothing to change write nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { src } from './helpers/load.mjs';

const sync = await src('lib/seedSync.ts');
const { MemoryContentStore } = await src('content/store.ts');
const { SEED_CONTENT, SEED_NEWS, SEED_PROGRAMS } = await src('content/seed.ts');
const { pickContent, publicSiteContent } = await src('content/public.ts');

const KEY = randomBytes(32).toString('hex');
const KEY_SHA = createHash('sha256').update(KEY).digest('hex');
const ON_TIME = new Date('2026-12-07T10:00:00.000Z');

// A store like the real one may be: the seed of an earlier day (here a program's place still "vármegyei", as before
// #84), one item only the editor saved, the last two news in the other order, and advent days.
const storedToday = () => {
  const c = structuredClone(SEED_CONTENT);
  c.programs[0] = { ...c.programs[0], location: 'Régi helyszín' };
  c.news = [c.news[0], c.news[2], c.news[1], ...c.news.slice(3)];
  c.news.push({ ...c.news[0], id: 'csak-a-tarban', title: 'Csak a tárban lévő hír', featured: false });
  c.advent = { enabled: true, days: [{ day: 1, text: 'Első ablak.' }, { day: 2, text: 'Második ablak.' }] };
  c.updatedAt = '2026-12-04T12:41:00.000Z';
  return c;
};

function setup({ now = ON_TIME, content = storedToday(), failing = false } = {}) {
  const store = new MemoryContentStore({ now: () => now });
  store.content = content;
  store.failing = failing;
  const logs = [];
  const deps = { store, now: () => now, revalidated: 0, revalidate() { this.revalidated++; }, log: (m) => logs.push(m) };
  return { store, deps, logs };
}

const req = (method, { key = KEY, body } = {}) => new Request('https://pontmas.example.org/api/szerkeszto/seed-sync', {
  method,
  headers: { ...(key === null ? {} : { [sync.SEED_SYNC_KEY_HEADER]: key }), ...(body ? { 'Content-Type': 'application/json' } : {}) },
  ...(body ? { body: JSON.stringify(body) } : {}),
});
const call = (deps, method, opts = {}) => sync.handleSeedSync(req(method, opts), deps, KEY_SHA);

test('GET measures and writes nothing: every difference named, with the digest', async () => {
  const { store, deps } = setup();
  const before = structuredClone(store.content);
  const res = await call(deps, 'GET');
  const out = await res.json();
  assert.equal(res.status, 200, JSON.stringify(out));
  assert.equal(out.equal, false);
  assert.deepEqual(out.news.onlyInStore, [{ id: 'csak-a-tarban', title: 'Csak a tárban lévő hír' }]);
  assert.deepEqual(out.news.missingFromStore, []);
  assert.equal(out.news.orderDiffers, true);
  assert.deepEqual(out.programs.changed, [{ id: SEED_PROGRAMS[0].id, fields: ['location'] }]);
  assert.equal(out.programs.orderDiffers, false);
  assert.match(out.digest, /^[0-9a-f]{64}$/);
  assert.deepEqual(store.content, before);
  assert.equal(store.history.length + deps.revalidated, 0);
});

test('a missing item is named as missing; the seed itself measures equal', async () => {
  const c = structuredClone(SEED_CONTENT);
  c.news = c.news.slice(1);
  const out = await (await call(setup({ content: c }).deps, 'GET')).json();
  assert.deepEqual(out.news.missingFromStore, [{ id: SEED_NEWS[0].id, title: SEED_NEWS[0].title }]);
  const same = await (await call(setup({ content: structuredClone(SEED_CONTENT) }).deps, 'GET')).json();
  assert.equal(same.equal, true);
});

test('POST with the measured digest: the stored news and programs become the seed\'s, the advent kept, history, revalidate', async () => {
  const { store, deps, logs } = setup();
  const before = structuredClone(store.content);
  const { digest } = await (await call(deps, 'GET')).json();
  const res = await call(deps, 'POST', { body: { expect: digest } });
  const out = await res.json();
  assert.equal(res.status, 200, JSON.stringify(out));
  assert.deepEqual(store.content.news, SEED_NEWS);
  assert.deepEqual(store.content.programs, SEED_PROGRAMS);
  assert.deepEqual(store.content.advent, before.advent, 'the advent days stay');
  assert.equal(store.history.length, 1);
  assert.equal(store.history[0].entry.editor, sync.SEED_SYNC_EDITOR);
  assert.match(store.history[0].entry.summary, /^Fejlesztői szinkron: /);
  assert.equal(deps.revalidated, 1);
  assert.ok(logs.some((l) => l.includes('seed-sync')));
  // with the editor on, the pages read the store: now the same news and programs as with the editor off
  const on = publicSiteContent(pickContent(store.content), true).content;
  const off = publicSiteContent(pickContent(store.content), false).content;
  assert.deepEqual(on.news, off.news);
  assert.deepEqual(on.programs, off.programs);
  assert.deepEqual(on.advent, off.advent);
  // and a second measurement says equal; a second POST writes nothing
  const again = await (await call(deps, 'GET')).json();
  assert.equal(again.equal, true);
  const second = await call(deps, 'POST', { body: { expect: again.digest } });
  assert.equal(second.status, 409);
  assert.equal((await second.json()).error, 'already_equal');
  assert.equal(store.history.length, 1);
});

test('POST without the measured digest, or after the store changed: 409, nothing written', async () => {
  for (const body of [undefined, {}, { expect: 'x' }, { expect: '0'.repeat(64) }]) {
    const { store, deps } = setup();
    const before = structuredClone(store.content);
    const res = await call(deps, 'POST', { body });
    assert.ok([400, 409].includes(res.status), String(res.status));
    assert.deepEqual(store.content, before);
    assert.equal(store.history.length + deps.revalidated, 0);
  }
  const { store, deps } = setup();
  const { digest } = await (await call(deps, 'GET')).json();
  store.content = { ...store.content, news: store.content.news.slice(1) }; // Edina saved in between
  const res = await call(deps, 'POST', { body: { expect: digest } });
  assert.equal(res.status, 409);
  assert.equal((await res.json()).error, 'changed_since_measured');
  assert.equal(store.history.length, 0);
});

test('wrong or missing key: 401; after the deadline (Budapest): 410; nothing written either way', async () => {
  for (const key of [null, '', randomBytes(32).toString('hex')]) {
    for (const method of ['GET', 'POST']) {
      const { store, deps } = setup();
      const before = structuredClone(store.content);
      const res = await call(deps, method, { key, body: method === 'POST' ? { expect: 'x' } : undefined });
      assert.equal(res.status, 401, `${method} ${key}`);
      assert.deepEqual(store.content, before);
    }
  }
  const last = setup({ now: new Date('2026-12-13T22:59:00.000Z') }); // 23:59 on 12-13 in Budapest
  assert.equal((await call(last.deps, 'GET')).status, 200);
  const late = setup({ now: new Date('2026-12-13T23:00:00.000Z') }); // 00:00 on 12-14
  assert.equal((await call(late.deps, 'GET')).status, 410);
  const { digest } = await (await call(setup().deps, 'GET')).json();
  const before = structuredClone(late.store.content);
  assert.equal((await call(late.deps, 'POST', { body: { expect: digest } })).status, 410);
  assert.deepEqual(late.store.content, before);
});

test('an empty store (the pages show the seed either way) or a failing store: nothing written', async () => {
  const empty = setup({ content: null });
  const got = await (await call(empty.deps, 'GET')).json();
  assert.equal(got.storeEmpty, true);
  assert.equal((await call(empty.deps, 'POST', { body: { expect: 'x' } })).status, 409);
  assert.equal(empty.store.content, null);
  const down = setup({ failing: true });
  assert.equal((await call(down.deps, 'GET')).status, 502);
  assert.equal(down.deps.revalidated, 0);
});

test('the real key is not in the repository, only its hash; the route uses the constants and works with the editor off', () => {
  assert.match(sync.SEED_SYNC_KEY_SHA256, /^[0-9a-f]{64}$/);
  const route = fs.readFileSync(path.resolve('src/app/api/szerkeszto/seed-sync/route.ts'), 'utf8');
  assert.equal((route.match(/handleSeedSync\(request, await editorDeps\(\)\)/g) ?? []).length, 2, 'GET and POST, no extra arguments');
  assert.ok(!route.includes('editorEnabled'), 'it has to run before the switch, so it does not look at it');
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.ok(!tracked.some((f) => /sync-key|\.key$/i.test(f)), 'no key file in git');
});
