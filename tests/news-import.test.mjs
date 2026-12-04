// The one-time import of the two grant news into the stored content (src/lib/newsImport.ts; Marveen 10413), with
// the store faked. Measured in both directions: the right key on time puts both items at the top of the stored
// news and keeps everything else; a wrong or missing key, a late request, an empty store, an item already there or
// a failing store change nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { src } from './helpers/load.mjs';

const imp = await src('lib/newsImport.ts');
const { MemoryContentStore } = await src('content/store.ts');
const { SEED_CONTENT, SEED_NEWS } = await src('content/seed.ts');
const { pickContent, homeNewsList, splitNews } = await src('content/public.ts');

const KEY = randomBytes(32).toString('hex');
const KEY_SHA = createHash('sha256').update(KEY).digest('hex');
const ON_TIME = new Date('2026-12-04T14:00:00.000Z');
const IDS = ['fof2026-nyertes-palyazat', 'szulo2026-nyertes-palyazat'];

// What the store holds today, as far as the code tells (the advent import of 12-01 saved that day's seed): the
// news without the two grant items, plus whatever the editor saved since (one extra item here), and advent days.
const storedToday = () => {
  const c = structuredClone(SEED_CONTENT);
  c.news = c.news.filter((n) => !IDS.includes(n.id));
  c.news.splice(1, 0, { ...c.news[0], id: 'szerkesztoi-hir', title: 'A szerkesztőben mentett hír', featured: false });
  c.advent = { enabled: true, days: [{ day: 1, text: 'Első ablak.' }] };
  c.updatedAt = '2026-12-01T15:00:00.000Z';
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

const call = (deps, { key = KEY, hash = KEY_SHA } = {}) => imp.handleNewsImport(
  new Request('https://pontmas.example.org/api/szerkeszto/news-import', {
    method: 'POST',
    headers: key === null ? {} : { [imp.NEWS_IMPORT_KEY_HEADER]: key },
  }),
  deps,
  hash,
);

test('the right key on time: both items on top as the seed has them, everything else kept, history, revalidate', async () => {
  const { store, deps, logs } = setup();
  const before = structuredClone(store.content);
  const res = await call(deps);
  const out = await res.json();
  assert.equal(res.status, 200, JSON.stringify(out));
  assert.deepEqual(out.added, IDS);
  const saved = store.content;
  assert.deepEqual(saved.news.slice(0, 2), IDS.map((id) => SEED_NEWS.find((n) => n.id === id)), 'verbatim from the seed');
  assert.deepEqual(saved.news.slice(2), before.news, 'the stored news, the editor\'s one included, untouched and in order');
  assert.deepEqual(saved.programs, before.programs);
  assert.deepEqual(saved.advent, before.advent, 'the advent days stay');
  assert.equal(store.history.length, 1);
  assert.equal(store.history[0].entry.editor, imp.NEWS_IMPORT_EDITOR);
  assert.match(store.history[0].entry.summary, /^Fejlesztői feltöltés: /);
  assert.equal(deps.revalidated, 1);
  assert.ok(logs.some((l) => l.includes('news-import')));
  // and the pages, reading the store, now show them: the /hirek banner and the first two home cards
  const { content, source } = pickContent(saved);
  assert.equal(source, 'store');
  assert.equal(splitNews(content.news).featured.id, IDS[0]);
  assert.deepEqual(homeNewsList(content.news).map((n) => n.id), [...IDS, 'sutivasar-2026-12-19']);
});

test('a second call writes nothing: the items are already there (409)', async () => {
  const { store, deps } = setup();
  assert.equal((await call(deps)).status, 200);
  const once = structuredClone(store.content);
  const res = await call(deps);
  assert.equal(res.status, 409);
  assert.deepEqual((await res.json()).ids, IDS);
  assert.deepEqual(store.content, once);
  assert.equal(store.history.length, 1);
});

test('one of them already there (put in by the editor): 409, nothing written', async () => {
  const content = storedToday();
  content.news.unshift({ ...SEED_NEWS.find((n) => n.id === IDS[1]), title: 'Edina saját változata' });
  const { store, deps } = setup({ content });
  const before = structuredClone(store.content);
  const res = await call(deps);
  assert.equal(res.status, 409);
  assert.deepEqual(store.content, before);
  assert.equal(store.history.length, 0);
});

test('wrong or missing key: 401, nothing written', async () => {
  for (const key of [null, '', randomBytes(32).toString('hex')]) {
    const { store, deps } = setup();
    const before = structuredClone(store.content);
    const res = await call(deps, { key });
    assert.equal(res.status, 401, String(key));
    assert.deepEqual(store.content, before);
    assert.equal(store.history.length + deps.revalidated, 0);
  }
});

test('the deadline: on the last day (Budapest) it works, from the next midnight 410 whatever the key', async () => {
  const last = setup({ now: new Date('2026-12-06T22:59:00.000Z') }); // 23:59 in Budapest
  assert.equal((await call(last.deps)).status, 200);
  const late = setup({ now: new Date('2026-12-06T23:00:00.000Z') }); // 00:00 on 12-07 in Budapest
  const before = structuredClone(late.store.content);
  assert.equal((await call(late.deps)).status, 410);
  assert.deepEqual(late.store.content, before);
});

test('an empty store (the pages show the seed, which has both) or a failing store: nothing written', async () => {
  const empty = setup({ content: null });
  assert.equal((await call(empty.deps)).status, 409);
  assert.equal(empty.store.content, null);
  const down = setup({ failing: true });
  assert.equal((await call(down.deps)).status, 502);
  assert.equal(down.deps.revalidated, 0);
});

test('the real key is not in the repository, only its hash; the route uses the constant; items come from the seed', () => {
  assert.match(imp.NEWS_IMPORT_KEY_SHA256, /^[0-9a-f]{64}$/);
  const route = fs.readFileSync(path.resolve('src/app/api/szerkeszto/news-import/route.ts'), 'utf8');
  assert.match(route, /handleNewsImport\(request, await editorDeps\(\)\)/, 'no third argument: the constant hash');
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.ok(!tracked.some((f) => /import-key|\.key$/i.test(f)), 'no key file in git');
  assert.deepEqual(imp.importItems().map((n) => n.id), IDS);
  assert.throws(() => imp.importItems([]), /not in the seed/);
});
