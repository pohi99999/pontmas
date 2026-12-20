// Edina's two winning applications of 2026-12-04 (Marveen 10376, 10380; Péter GO 19878) as featured news: her
// titles and texts verbatim with her bold parts, her two pictures as small WebP files, the first of them the /hirek
// banner, and all three featured items (the two grants and the cake sale of 12-19) in the home page's "Aktuális".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { src } from './helpers/load.mjs';
import { htmlText, inOrder } from './helpers/fixtures.mjs';
import { renderHtml } from './helpers/render.mjs';

const { renderToStaticMarkup } = await import('react-dom/server');
const { createElement: h } = await import('react');
const { SEED_NEWS } = await src('content/seed.ts');
const meg = await src('content/hirMegjelenes.ts');
const cards = await src('components/content/ContentCards.tsx');
const { homeNewsList, HOME_NEWS_MAX } = await src('content/public.ts');

// Her two e-mails (Gmail 1a240e43a135f9c5, 12:50 and 1a240e9206d2b2c0, 12:55), the text between the title and the
// signature, with the e-mails' line wraps joined; *stars* are her bold parts.
const FOF = [
  "Örömmel osztjuk meg a hírt, hogy a *PontMás Vas Megyei Autista Gyermekekért Alapítvány* pályázata kedvező elbírálásban részesült a *FOF2026 programban*.",
  "Az *„Autizmusspecifikus családtámogatás és időszakos otthoni felügyelet Vas megyében”* című programunk megvalósítására *3 808 000 Ft támogatást* nyertünk.",
  "A 2027 márciusától december végéig megvalósuló program célja, hogy az autista gyermekeket, fiatalokat és családjaikat a mindennapokban is használható, személyre szabott segítséggel támogassuk.",
  "A tervezett szolgáltatások között autizmusspecifikus családtámogatás, gyakorlati segítségnyújtás, valamint időszakos otthoni felügyelet is szerepel. Ez utóbbi különösen fontos lehet azoknak a családoknak, ahol a szülők számára már néhány óra tehermentesítés is valódi segítséget jelent.",
  "A következő hónapokban részletesen is bemutatjuk majd az induló szolgáltatásokat, az igénybevétel lehetőségeit és a jelentkezés módját.",
  "Nagyon örülünk annak, hogy egy újabb lépéssel közelebb kerülhetünk ahhoz, hogy Vas megyében az autista emberek és családjaik számára több helyben elérhető, valódi szükségletekre épülő segítség legyen elérhető.",
  "*Elnyert támogatás: 3 808 000 Ft*\n*Megvalósítás időszaka: 2027. március 1. – december 31.*",
];
const SZULO = [
  "Újabb örömhírt oszthatunk meg: a *PontMás Vas Megyei Autista Gyermekekért Alapítvány* pályázata a *SZÜLŐ2026 programban* is kedvező elbírálásban részesült.",
  "A *„Szülősegítő központ kialakítása és családtámogató szolgáltatások elindítása Szombathelyen”* című programunk megvalósítására *700 000 Ft támogatást* nyertünk.",
  "A 2027 áprilisától december végéig megvalósuló program célja, hogy a hozzánk forduló szülők ne maradjanak egyedül a diagnózis után, a mindennapi nehézségekben vagy egy-egy nehezebb élethelyzetben.",
  "A tervezett szolgáltatások keretében szeretnénk személyes fogadási lehetőséget biztosítani, segítséget nyújtani a családoknak a szolgáltatások, támogatások és szakemberek közötti eligazodásban, valamint pszichológus és gyógypedagógus bevonásával szakmai támogatást is elérhetővé tenni.",
  "Fontos célunk az is, hogy a szülők számára ne csak információt, hanem valódi kapcsolódási és támogató lehetőséget teremtsünk.",
  "Ez a támogatás egy fontos lépés afelé, hogy Szombathelyen egy olyan szülősegítő szolgáltatás épülhessen tovább, ahová kérdésekkel, bizonytalansággal vagy nehéz élethelyzetben is bizalommal lehet fordulni.",
  "*Elnyert támogatás: 700 000 Ft*\n*Megvalósítás időszaka: 2027. április 1. – december 31.*",
  "A program részleteiről és az igénybe vehető szolgáltatásokról a későbbiekben folyamatosan tájékoztatást adunk.",
];

const ITEMS = [
  { id: 'fof2026-nyertes-palyazat', mail: FOF, title: '3 808 000 Ft támogatást nyert a PontMás Alapítvány', width: 900, height: 600 },
  { id: 'szulo2026-nyertes-palyazat', mail: SZULO, title: '700 000 Ft támogatást nyert a PontMás Alapítvány szülősegítő szolgáltatások elindítására', width: 900, height: 900 },
];
const bold = (mail) => mail.join('\n\n').match(/\*([^*]+)\*/g).map((s) => s.slice(1, -1));

test('the two items: newest first, featured, her titles and texts verbatim, her bold parts exactly, no signature', () => {
  assert.deepEqual(SEED_NEWS.slice(0, 2).map((n) => n.id), ITEMS.map((i) => i.id));
  for (const it of ITEMS) {
    const n = SEED_NEWS.find((x) => x.id === it.id);
    assert.equal(n.featured, true, it.id);
    assert.equal(n.hidden, false, it.id);
    assert.equal(n.publishedAt, '2026-12-04', it.id);
    assert.equal(n.title, it.title);
    assert.equal(n.description, it.mail.join('\n\n').replaceAll('*', ''), it.id);
    assert.deepEqual([...meg.HIR_KIEMELES.get(it.id)], bold(it.mail), it.id);
    // her signature (name, phone, the foundation's address, tax number) stays out of the item
    for (const s of ['Rumi Edina', '+36209698715', 'Váci M.', '18654996']) assert.ok(!JSON.stringify(n).includes(s), `${it.id}: ${s}`);
  }
});

test('the pictures: her attachments as WebP, 900 px and 560 px, the stated size, an alt text', () => {
  for (const it of ITEMS) {
    const p = meg.HIR_PLAKAT.get(it.id);
    assert.equal(p.width, it.width, it.id);
    assert.equal(p.height, it.height, it.id);
    for (const f of [p.src, p.srcSmall]) assert.equal(fs.readFileSync('public' + f).toString('ascii', 8, 12), 'WEBP', f);
    assert.ok(p.alt.length > 40, it.id);
  }
  assert.ok(meg.HIR_PLAKAT.get(ITEMS[0].id).alt.startsWith('Nyertünk! Autizmusspecifikus családtámogatás'));
  assert.ok(meg.HIR_PLAKAT.get(ITEMS[1].id).alt.startsWith('Nyertes pályázat! 700 000 Ft támogatás.'));
});

test('the banner card renders her paragraphs, her bold parts and the picture whole', () => {
  for (const it of ITEMS) {
    const n = SEED_NEWS.find((x) => x.id === it.id);
    const html = renderToStaticMarkup(h(cards.NewsFeaturedCard, { item: n }));
    const strong = [...html.matchAll(/<strong[^>]*>([\s\S]*?)<\/strong>/g)].map((m) => m[1]);
    assert.deepEqual(strong, bold(it.mail), it.id);
    // the two closing lines stay one paragraph with a line break, as in the mail
    assert.match(html, /Elnyert támogatás: [0-9 ]+ Ft<\/strong><br\/><strong[^>]*>Megvalósítás időszaka:/, it.id);
    assert.ok(html.includes(`src="${meg.HIR_PLAKAT.get(it.id).src}"`) && !/aspect-\[|object-cover/.test(html.match(/<img[^>]*data-plakat[^>]*>/)[0]), it.id);
    // Péter 19899: from 768 px the picture stands vertically centred beside the text, not at its top; on phones the
    // grid is off, so picture and text stay one under the other
    const grid = html.match(/<div class="([^"]*md:grid [^"]*)">/)[1].split(' ');
    assert.ok(grid.includes('md:items-center') && !grid.includes('md:items-start'), `${it.id}: ${grid.join(' ')}`);
    assert.ok(!grid.includes('grid') && !grid.some((c) => /^items-/.test(c)), 'no grid and no alignment below 768 px');
  }
});

test('/hirek: the FOF news is the banner, the SZÜLŐ2026 news the first card', async () => {
  delete process.env.BLOB_READ_WRITE_TOKEN; delete process.env.BLOB_CONTENT_READ_WRITE_TOKEN;
  const html = renderToStaticMarkup(await (await src('app/hirek/page.tsx')).default());
  inOrder(assert, htmlText(html), [ITEMS[0].title, 'További híreink és beszámolóink', ITEMS[1].title]);
  const first = (html.match(/<article[\s\S]*?<\/article>/g) ?? [])[0];
  assert.ok(htmlText(first).includes(ITEMS[1].title), 'the first card');
});

test('home "Aktuális": the two grant news in this order, each linked to /hirek; the ended cake sale is not there', async () => {
  assert.equal(HOME_NEWS_MAX, 3);
  const html = await renderHtml('app/page.tsx');
  const blocks = html.match(/<article data-fooldal-hir[\s\S]*?<\/article>/g) ?? [];
  const sale = SEED_NEWS.find((n) => n.id === 'sutivasar-2026-12-19');
  assert.deepEqual(blocks.map((b) => ITEMS.findIndex((i) => htmlText(b).includes(i.title))), [0, 1]);
  for (const s of [sale.title, 'sütivásár', 'Family Center', 'sutivasar-2026-12-19']) assert.ok(!html.includes(s), s);
  for (const b of blocks) assert.match(b, /href="\/hirek"[\s\S]*Részletek a Hírek oldalon/);
  assert.deepEqual(homeNewsList(SEED_NEWS).map((n) => n.id), ITEMS.map((i) => i.id));
});
