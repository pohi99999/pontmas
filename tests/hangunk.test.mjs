// /rolunk: the foundation's own voice, the parents' thoughts and the people (Péter 14682, Marveen 6928).
// The guard that matters: every "Amiért dolgozunk" sentence is already on the site, word for word, in the
// file it names, so no new claim can slip in.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AMIERT_DOLGOZUNK, SZULOI_GONDOLATOK } from '../src/content/hangunk.ts';
import { CSAPAT, lathatoCsapat, monogram } from '../src/content/csapat.ts';
import { renderHtml, visibleText } from './helpers/render.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');

test('every "Amiért dolgozunk" sentence is word for word in the file it names (no new claim)', () => {
  assert.ok(AMIERT_DOLGOZUNK.length >= 3);
  for (const m of AMIERT_DOLGOZUNK) {
    const file = m.forras.split(' ')[0];
    assert.ok(read(file).includes(m.szoveg), `${file}: ${m.szoveg}`);
    assert.doesNotMatch(m.szoveg, /[„”"]/, 'no quotation marks: the foundation speaks, nobody is quoted');
  }
});

test('the block has no parent framing, no names, no quotation marks', () => {
  const c = read('src/components/content/Hangunk.tsx');
  const block = c.slice(c.indexOf('export function AmiertDolgozunk'), c.indexOf('export function SzuloiGondolatok'));
  assert.match(block, />Amiért dolgozunk</);
  assert.doesNotMatch(block, /családoktól|szülő|blockquote|„/);
});

test('the parents\' thoughts render nothing until real ones are in, and each needs a consent', () => {
  assert.deepEqual([...SZULOI_GONDOLATOK], []);
  const c = read('src/components/content/Hangunk.tsx');
  assert.match(c, /if \(!SZULOI_GONDOLATOK\.length\) return null;/);
  assert.match(read('src/content/hangunk.ts'), /hozzajarulas: string/);
});

test('the people: roles from a source, the two portraits up, a card without a photo shows the initials', () => {
  const edit = CSAPAT.find((t) => t.nev === 'Pohánka Edit');
  const edina = CSAPAT.find((t) => t.nev === 'Rumi Edina');
  assert.ok(read('src/app/rolunk/page.tsx').includes('A kuratórium elnöke <strong>Pohánka Edit</strong>'));
  assert.match(edit.szerep, /kuratórium elnöke/);
  assert.equal(edina.szerep, 'Alapítványi munkatárs');
  for (const t of CSAPAT) assert.ok(t.forras.length > 10, t.nev);
  // Péter 14680: these two portraits go up now; the files exist, 4:5 (the other board members come without one)
  // Edina 2026-12-06 22:42 (Gmail 1a24d85c459feb83): Boros Zsanett's and Farkas-Kovács Dóra's portraits too.
  assert.deepEqual(CSAPAT.filter((t) => t.foto).map((t) => t.nev), ['Pohánka Edit', 'Boros Zsanett', 'Farkas-Kovács Dóra', 'Rumi Edina']);
  for (const t of CSAPAT.filter((t) => t.foto)) {
    const buf = fs.readFileSync('public' + t.foto);
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP', t.foto);
  }
  for (const t of CSAPAT.filter((t) => ['Boros Zsanett', 'Farkas-Kovács Dóra'].includes(t.nev)))
    assert.match(t.forras, /2026-12-06 22:42.*1a24d85c459feb83/, t.nev + ': the photo source is named');
  // published without a photo: shown, with initials; not published: hidden
  assert.equal(lathatoCsapat([{ nev: 'X Y', csoport: 'kuratorium', forras: 'z', publikus: true }]).length, 1);
  assert.equal(lathatoCsapat([{ nev: 'X Y', csoport: 'kuratorium', szerep: 'y', forras: 'z', publikus: false, foto: '/a.webp' }]).length, 0);
  assert.equal(monogram('Pohánka Edit'), 'PE');
  assert.equal(monogram('Újvári Ödön'), 'ÚÖ');
  const c = read('src/components/content/Hangunk.tsx');
  assert.match(c, /t\.foto \? \([\s\S]*<Image[\s\S]*\) : \([\s\S]*monogram\(t\.nev\)/);
});

test('placed on /rolunk', () => {
  const p = read('src/app/rolunk/page.tsx');
  assert.match(p, /<AmiertDolgozunk \/>\s*<SzuloiGondolatok \/>/);
  assert.match(p, /<CsapatSor \/>/);
});

// Edina, 2026-12-04 11:50 (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora"; Marveen 10357): the board, in her order.
// It replaces the eight names of the 2017 deed of foundation, which we had asked about on 11-30.
const KURATORIUM = ['Pohánka Edit', 'Németh Krisztina', 'Bárdosi Emőke', 'Boros Zsanett', 'Farkas-Kovács Dóra', 'Sarangné Vass Edina'];

test('the board is Edina\'s list, in her order, names only, and nobody outside it is called a member', async () => {
  const board = lathatoCsapat(CSAPAT).filter((t) => t.csoport === 'kuratorium');
  assert.deepEqual(board.map((t) => t.nev), KURATORIUM);
  // she gave no roles: only Edit (own source) has one, and no card carries contact data
  assert.deepEqual(board.filter((t) => t.szerep).map((t) => t.nev), ['Pohánka Edit']);
  for (const t of CSAPAT) assert.doesNotMatch(JSON.stringify(t), /@|\+36|telefon/i, t.nev);
  assert.deepEqual(lathatoCsapat(CSAPAT).filter((t) => t.csoport === 'munkatars').map((t) => t.nev), ['Rumi Edina']);

  // rendered: the "Kuratórium" list holds the six names in this order, each with initials or a portrait
  const html = await renderHtml('app/rolunk/page.tsx');
  const list = html.match(/<ul aria-labelledby="csapat-kuratorium"[\s\S]*?<\/ul>/);
  assert.ok(list, 'no board list on /rolunk');
  assert.ok(html.includes('id="csapat-kuratorium"') && visibleText(html).includes('Kuratórium'));
  const shown = [...list[0].matchAll(/<p class="mt-3 font-bold[^"]*">([^<]+)<\/p>/g)].map((m) => m[1]);
  assert.deepEqual(shown, KURATORIUM);
  assert.ok(list[0].includes('>NK</span>') && list[0].includes('>SV</span>'), 'a card without a photo shows the initials');
  for (const f of ['/csapat/boros-zsanett.webp', '/csapat/farkas-kovacs-dora.webp']) assert.ok(list[0].includes(encodeURIComponent(f)), f + ' is not rendered in the board list');
  assert.ok(!list[0].includes('>BZ</span>') && !list[0].includes('>FD</span>'), 'a card with a photo still shows initials');
  // the three names of the deed that are not on Edina's list appear nowhere on the site
  const text = visibleText(html);
  for (const gone of ['Horváth Gyula Lászlóné', 'Stéger Rita Anna', 'Szép Nikoletta']) assert.ok(!text.includes(gone), gone);
});
