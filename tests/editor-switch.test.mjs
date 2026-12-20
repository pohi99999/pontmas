// The editor off, the public pages from the seed (Péter 19919, Marveen 10416 and 10420). Measured in both
// directions: without EDITOR_ENABLED=1 every editor page and API route is a 404, with it they work as before; the
// news and programs come from the seed even when the store holds other ones, and the advent calendar from the store.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { src } from './helpers/load.mjs';
import { renderHtml, visibleText } from './helpers/render.mjs';

const sw = await src('lib/editorSwitch.ts');
const { publicNews, publicSiteContent, pickContent } = await src('content/public.ts');
const { SEED_CONTENT, SEED_NEWS, SEED_PROGRAMS } = await src('content/seed.ts');

// the tests never reach a store: without these the editor has none (createContentStore answers null)
delete process.env.BLOB_CONTENT_READ_WRITE_TOKEN;
delete process.env.BLOB_READ_WRITE_TOKEN;

const withSwitch = async (value, fn) => {
  const before = process.env.EDITOR_ENABLED;
  if (value === undefined) delete process.env.EDITOR_ENABLED; else process.env.EDITOR_ENABLED = value;
  try { return await fn(); } finally {
    if (before === undefined) delete process.env.EDITOR_ENABLED; else process.env.EDITOR_ENABLED = before;
  }
};

const ROUTES = [
  ['api/szerkeszto/belepes/route.ts', 'POST'],
  ['api/szerkeszto/feltoltes/route.ts', 'POST'],
  ['api/szerkeszto/kilepes/route.ts', 'POST'],
  ['api/szerkeszto/login/route.ts', 'POST'],
  ['api/szerkeszto/tartalom/route.ts', 'GET'],
  ['api/szerkeszto/tartalom/route.ts', 'PUT'],
];
const req = (method) => new Request('https://pontmas.example.org/api/szerkeszto/x', {
  method,
  headers: { 'Content-Type': 'application/json', Origin: 'https://pontmas.example.org' },
  ...(method === 'GET' ? {} : { body: '{}' }),
});

test('the switch: only exactly "1" turns the editor on', () => {
  for (const v of [undefined, '', '0', 'true', 'yes', ' 2 ']) assert.equal(sw.editorEnabled({ EDITOR_ENABLED: v }), false, String(v));
  for (const v of ['1', ' 1 ']) assert.equal(sw.editorEnabled({ EDITOR_ENABLED: v }), true, v);
  assert.equal(sw.editorEnabled({}), false, 'unset: off');
});

test('editor off (no EDITOR_ENABLED): every editor API route answers 404', async () => {
  await withSwitch(undefined, async () => {
    for (const [file, method] of ROUTES) {
      const res = await (await src(`app/${file}`))[method](req(method));
      assert.equal(res.status, 404, `${method} ${file}`);
    }
  });
});

test('editor on (EDITOR_ENABLED=1): the routes reach the editor again (no 404)', async () => {
  await withSwitch('1', async () => {
    for (const [file, method] of ROUTES) {
      const res = await (await src(`app/${file}`))[method](req(method));
      assert.notEqual(res.status, 404, `${method} ${file}`);
    }
  });
});

test('the editor pages: 404 while off, rendered while on', async () => {
  for (const page of ['app/szerkeszto/page.tsx', 'app/szerkeszto/belepes/page.tsx']) {
    await withSwitch(undefined, async () => {
      await assert.rejects(renderHtml(page), (e) => e.digest === 'NEXT_HTTP_ERROR_FALLBACK;404', `${page} while off`);
    });
    await withSwitch('1', async () => {
      const text = visibleText(await renderHtml(page));
      assert.match(text, /Tartalomszerkesztő|Belépés a szerkesztőbe/, `${page} while on`);
    });
  }
});

// What the store held on 2026-12-04, in shape: other news and programs than the seed (an older list, an item only
// the editor saved), and the advent days
const stored = () => {
  const c = structuredClone(SEED_CONTENT);
  c.news = [{ ...SEED_NEWS[2], id: 'csak-a-tarban', title: 'Csak a tárban lévő hír' }, ...SEED_NEWS.slice(2)];
  c.programs = SEED_PROGRAMS.slice(1);
  c.advent = { enabled: true, days: [{ day: 1, text: 'Első ablak.' }, { day: 2, text: 'Második ablak.' }] };
  c.updatedAt = '2026-12-04T12:41:00.000Z';
  return c;
};

test('editor OFF: news and programs from the seed even when the store has others; advent from the store', () => {
  const picked = pickContent(stored());
  assert.equal(picked.source, 'store');
  const { content, source } = publicSiteContent(picked, false);
  assert.equal(source, 'store');
  assert.deepEqual(content.news, SEED_NEWS, 'the seed\'s news, the store\'s are ignored');
  assert.deepEqual(content.programs, SEED_PROGRAMS, 'the seed\'s programs');
  assert.ok(!content.news.some((n) => n.id === 'csak-a-tarban'));
  assert.deepEqual(content.advent, stored().advent, 'the stored advent days, as they are');
  // no store: the seed, with no advent calendar (the seed has none)
  const seedOnly = publicSiteContent(pickContent(null), false);
  assert.equal(seedOnly.source, 'seed');
  assert.deepEqual(seedOnly.content.news, SEED_NEWS);
  assert.equal(seedOnly.content.advent, SEED_CONTENT.advent);
});

// Péter 20161 (2026-12-07): Edina edits again, so with the switch on the pages show what she saves.
test('editor ON: news, programs and advent from the store; with no or invalid stored content, the seed', () => {
  const { content, source } = publicSiteContent(pickContent(stored()), true);
  assert.equal(source, 'store');
  assert.deepEqual(content.news, stored().news, 'the store\'s news, the editor\'s own item included');
  assert.ok(content.news.some((n) => n.id === 'csak-a-tarban'));
  assert.deepEqual(content.programs, stored().programs);
  assert.deepEqual(content.advent, stored().advent);
  for (const raw of [null, { news: 'nem lista' }]) {
    const fallback = publicSiteContent(pickContent(raw), true);
    assert.equal(fallback.source, 'seed');
    assert.deepEqual(fallback.content.news, SEED_NEWS);
    assert.deepEqual(fallback.content.programs, SEED_PROGRAMS);
  }
});

test('every public page reads through publicSiteContent with the switch; the store is only read', () => {
  const loader = fs.readFileSync('src/content/publicContent.ts', 'utf8');
  assert.match(loader, /return publicSiteContent\(await readContentSafely\(\(\) => readCached\(configured\)\), editorEnabled\(\)\);/);
  for (const p of ['src/app/page.tsx', 'src/app/hirek/page.tsx', 'src/app/programok/page.tsx'])
    assert.match(fs.readFileSync(p, 'utf8'), /await getPublicContent\(\)/, p);
  assert.ok(!/\.write\(/.test(loader), 'the public loader never writes the store');
});

test('the home page and /hirek, rendered: the seed\'s news', async () => {
  const hirek = visibleText(await renderHtml('app/hirek/page.tsx'));
  for (const n of SEED_NEWS.filter((x) => !x.hidden).slice(0, 3).map(publicNews)) assert.ok(hirek.includes(n.title), n.title);
  const home = visibleText(await renderHtml('app/page.tsx'));
  assert.ok(home.includes(SEED_NEWS[0].title));
});
