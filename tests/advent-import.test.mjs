// The one-time advent import (src/lib/adventImport.ts; Péter 19405, Marveen 9912), with the store faked.
// Measured in both directions: the right key on time adds a day; a wrong or missing key, a late request,
// a taken day, a bad image or bad text change nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { src } from './helpers/load.mjs';
import { imageFor, jpeg, png } from './helpers/fixtures.mjs';

const imp = await src('lib/adventImport.ts');
const { MemoryContentStore } = await src('content/store.ts');
const { SEED_CONTENT } = await src('content/seed.ts');
const { publicAdvent } = await src('content/advent.ts');

const KEY = randomBytes(32).toString('hex');
const KEY_SHA = createHash('sha256').update(KEY).digest('hex');
const ON_TIME = new Date('2026-12-01T18:00:00.000Z');

function setup({ now = ON_TIME, content = null } = {}) {
  const store = new MemoryContentStore({ now: () => now });
  store.content = content;
  const logs = [];
  const deps = { store, now: () => now, revalidated: 0, revalidate() { this.revalidated++; }, log: (m) => logs.push(m) };
  return { store, deps, logs };
}

const body = (over = {}) => ({
  day: 1,
  text: 'Annak is helye van az ünnepben, aki csendesen örül.',
  alt: 'Adventi naptár, 1. ablak képe',
  image: Buffer.from(jpeg({ width: 1254, height: 1254 })).toString('base64'),
  ...over,
});
const call = (deps, b, { key = KEY, hash = KEY_SHA } = {}) => imp.handleAdventImport(
  new Request('https://pontmas.example.org/api/szerkeszto/advent-import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key === null ? {} : { [imp.ADVENT_IMPORT_KEY_HEADER]: key }) },
    body: JSON.stringify(b),
  }),
  deps,
  hash,
);

test('the right key adds the day: picture stored, sentence saved, the switch on, declaration stamped, history, revalidate', async () => {
  const { store, deps } = setup();
  const res = await call(deps, body());
  const out = await res.json();
  assert.equal(res.status, 200, JSON.stringify(out));
  assert.equal(store.files.size, 1);
  assert.ok(store.files.has(out.url));
  const saved = store.content;
  assert.equal(saved.advent.enabled, true);
  assert.deepEqual(saved.advent.days.map((d) => d.day), [1]);
  const d1 = saved.advent.days[0];
  assert.equal(d1.text, body().text);
  assert.deepEqual([d1.image.width, d1.image.height, d1.image.url], [1254, 1254, out.url]);
  assert.deepEqual(d1.image.childPhotoDeclaration, { declaredBy: imp.ADVENT_IMPORT_DECLARED_BY, at: ON_TIME.toISOString() });
  assert.deepEqual(saved.news, SEED_CONTENT.news, 'nothing else changed (empty store: the seed, as the editor does)');
  assert.equal(store.history.length, 1);
  assert.match(store.history[0].entry.summary, /^Fejlesztői feltöltés: adventi naptár bekapcsolva, adventi naptár: 1\. nap módosítva$/);
  assert.equal(deps.revalidated, 1);
  // and the home page opens it that day
  const pub = publicAdvent(saved.advent, ON_TIME);
  assert.equal(pub.windows[0].state, 'open');
});

test('the days add up one by one, existing content is kept, a later day stays out of the page until its date', async () => {
  const existing = { ...SEED_CONTENT, updatedAt: '2026-11-30T10:00:00.000Z', news: SEED_CONTENT.news.slice(0, 2) };
  const { store, deps } = setup({ content: existing });
  for (const day of [1, 2, 3]) {
    const res = await call(deps, body({ day, text: `Mondat ${day}.`, alt: `Kép ${day}` }));
    assert.equal(res.status, 200, `day ${day}`);
  }
  assert.deepEqual(store.content.advent.days.map((d) => d.day), [1, 2, 3]);
  assert.deepEqual(store.content.news, existing.news);
  assert.equal(store.files.size, 3);
  const sent = JSON.stringify(publicAdvent(store.content.advent, ON_TIME));
  assert.ok(sent.includes('Mondat 1.') && !sent.includes('Mondat 2.') && !sent.includes(store.content.advent.days[1].image.url));
});

test('a wrong, missing or empty key: 401 and nothing written', async () => {
  for (const key of [null, '', randomBytes(32).toString('hex'), KEY_SHA, `${KEY}0`, KEY.slice(0, -1)]) {
    const { store, deps } = setup();
    const res = await call(deps, body(), { key });
    assert.equal(res.status, 401, `key ${String(key).slice(0, 8)}`);
    assert.equal(store.files.size, 0);
    assert.equal(store.content, null);
    assert.equal(deps.revalidated, 0);
  }
});

test('the deadline: works on 3 December (Budapest), 410 from 4 December 00:00 Budapest, even with the right key', async () => {
  const last = setup({ now: new Date('2026-12-03T22:59:59.999Z') });
  assert.equal((await call(last.deps, body())).status, 200);
  const late = setup({ now: new Date('2026-12-03T23:00:00.000Z') });
  assert.equal((await call(late.deps, body())).status, 410);
  assert.equal(late.store.files.size, 0);
  assert.equal(late.store.content, null);
});

test('add only: a day with a sentence or a picture is never overwritten (409), nothing stored', async () => {
  const s = new MemoryContentStore();
  for (const taken of [{ day: 1, text: 'Edina mondata.' }, { day: 1, text: '', image: imageFor(s) }]) {
    const content = { ...SEED_CONTENT, updatedAt: '2026-12-01T10:00:00.000Z', advent: { enabled: false, days: [taken] } };
    const { store, deps } = setup({ content });
    const res = await call(deps, body());
    assert.equal(res.status, 409);
    assert.equal(store.files.size, 0);
    assert.deepEqual(store.content.advent, content.advent, 'unchanged, the switch too');
  }
});

test('bad input changes nothing: day, text, alt, image, metadata, markup, too long', async () => {
  const cases = [
    [body({ day: 0 }), 400], [body({ day: 25 }), 400], [body({ day: '1' }), 400],
    [body({ text: '' }), 400], [body({ text: '<b>x</b>' }), 400], [body({ text: 'x'.repeat(201) }), 400], [body({ text: 'a\nb' }), 400],
    [body({ alt: '' }), 400], [body({ image: 'nem base64!' }), 400],
    [body({ image: Buffer.from('nem kép').toString('base64') }), 415],
    [body({ image: Buffer.from(jpeg({ exif: true })).toString('base64') }), 422],
    [body({ image: Buffer.from(jpeg({ width: 1601, height: 800 })).toString('base64') }), 422],
  ];
  for (const [b, status] of cases) {
    const { store, deps } = setup();
    const res = await call(deps, b);
    assert.equal(res.status, status, JSON.stringify({ ...b, image: b.image.slice(0, 12) }));
    assert.equal(store.files.size, 0, 'no file left behind');
    assert.equal(store.content, null);
  }
  const ok = setup();
  assert.equal((await call(ok.deps, body({ image: Buffer.from(png({ width: 1254, height: 1254 })).toString('base64') }))).status, 200, 'a PNG goes too');
});

test('the real key is not in the repository, only its hash; the route uses the constant', () => {
  assert.match(imp.ADVENT_IMPORT_KEY_SHA256, /^[0-9a-f]{64}$/);
  const route = fs.readFileSync(path.resolve('src/app/api/szerkeszto/advent-import/route.ts'), 'utf8');
  assert.match(route, /handleAdventImport\(request, await editorDeps\(\)\)/, 'no third argument: the constant hash');
  const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.ok(!tracked.some((f) => /import-key|advent-\d\d\.(png|jpg)|NAPOK/i.test(f)), 'no key file, no day picture or sentence list in git');
});
