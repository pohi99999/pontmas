// The advent calendar of the home page (Edina 2026-12-01, Marveen 9900).
// - Which windows are open is decided by the date in Budapest, measured on both sides of midnight.
// - A window that is not open yet sends NOTHING of its content: what publicAdvent() returns is exactly what the
//   page hands the browser, so its JSON must not contain the later day's sentence or image address.
// - A window without both a picture (with the declaration) and a sentence stays closed ("hamarosan").
// - The editor's data: validation, the declaration stamp, a removed picture deleted from the store, the summary.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { src } from './helpers/load.mjs';
import { EDITOR, imageFor, htmlText } from './helpers/fixtures.mjs';

const { renderToStaticMarkup } = await import('react-dom/server');
const { createElement: h } = await import('react');
const { budapestDate, adventSeason, publicAdvent, adventDayStatus } = await src('content/advent.ts');
const { validateContent } = await src('content/validate.ts');
const { prepareSave } = await src('content/save.ts');
const { SEED_CONTENT } = await src('content/seed.ts');
const { MemoryContentStore } = await src('content/store.ts');
const AdventCalendar = (await src('components/content/AdventCalendar.tsx')).default;
const { withAdventDay } = await src('components/editor/AdventEditor.tsx');

const at = (iso) => new Date(iso);
const day = (n, store, extra = {}) => ({ day: n, text: `A(z) ${n}. nap mondata, csak itt szerepel ${n}x${n}.`, image: imageFor(store), ...extra });
const calendar = (days, enabled = true) => ({ enabled, days });

test('the day is the calendar day in Budapest, on both sides of midnight, in winter time (UTC+1)', () => {
  assert.deepEqual(budapestDate(at('2026-11-30T22:59:59Z')), { year: 2026, month: 11, day: 30 });
  assert.deepEqual(budapestDate(at('2026-11-30T23:00:00Z')), { year: 2026, month: 12, day: 1 });
  assert.deepEqual(budapestDate(at('2026-12-01T22:59:59Z')), { year: 2026, month: 12, day: 1 });
  assert.deepEqual(budapestDate(at('2026-12-01T23:00:00Z')), { year: 2026, month: 12, day: 2 });
});

test('the season: nothing before 1 December, window N on day N, all 24 from the 25th, nothing from 7 January', () => {
  assert.equal(adventSeason(at('2026-11-30T22:59:59Z')), null, '30 November 23:59:59 Budapest');
  assert.deepEqual(adventSeason(at('2026-11-30T23:00:00Z')), { openUpTo: 1, today: 1 }, '1 December 00:00 Budapest');
  assert.deepEqual(adventSeason(at('2026-12-01T22:59:59Z')), { openUpTo: 1, today: 1 }, '1 December 23:59:59');
  assert.deepEqual(adventSeason(at('2026-12-01T23:00:00Z')), { openUpTo: 2, today: 2 }, '2 December 00:00');
  assert.deepEqual(adventSeason(at('2026-12-24T11:00:00Z')), { openUpTo: 24, today: 24 });
  assert.deepEqual(adventSeason(at('2026-12-25T11:00:00Z')), { openUpTo: 24, today: null });
  assert.deepEqual(adventSeason(at('2027-01-06T22:59:59Z')), { openUpTo: 24, today: null }, '6 January 23:59:59');
  assert.equal(adventSeason(at('2027-01-06T23:00:00Z')), null, '7 January 00:00');
  assert.equal(adventSeason(at('2026-07-15T10:00:00Z')), null);
});

test('today open, tomorrow closed AND absent: the later day\'s sentence and image address are not in what the page gets', () => {
  const store = new MemoryContentStore();
  const days = [day(1, store), day(2, store), day(3, store)];
  const out = publicAdvent(calendar(days), at('2026-12-01T10:00:00Z'));
  assert.equal(out.today, 1);
  assert.equal(out.windows.length, 24);
  assert.deepEqual(out.windows[0], { day: 1, state: 'open', today: true, text: days[0].text, image: days[0].image });
  assert.deepEqual(out.windows[1], { day: 2, state: 'locked' });
  assert.deepEqual(out.windows[23], { day: 24, state: 'locked' });
  const sent = JSON.stringify(out);
  for (const d of days.slice(1)) {
    assert.ok(!sent.includes(d.text), `day ${d.day} sentence must not be sent`);
    assert.ok(!sent.includes(d.image.url), `day ${d.day} image address must not be sent`);
  }
  // one minute after midnight the second window is open, the third still is not
  const next = publicAdvent(calendar(days), at('2026-12-01T23:01:00Z'));
  assert.equal(next.windows[1].state, 'open');
  assert.equal(next.windows[1].today, true);
  assert.equal(next.windows[0].today, false, 'yesterday stays open, no longer today');
  assert.equal(next.windows[0].state, 'open');
  assert.ok(!JSON.stringify(next).includes(days[2].text));
});

test('a window never opens empty: picture without sentence, sentence without picture, undeclared picture all stay "soon"', () => {
  const store = new MemoryContentStore();
  const days = [
    { day: 1, text: 'Csak mondat.' },
    { day: 2, text: '', image: imageFor(store) },
    { day: 3, text: 'Nyilatkozat nélküli kép.', image: imageFor(store, { declared: false }) },
    { day: 4, text: '   ', image: imageFor(store) },
  ];
  const out = publicAdvent(calendar(days), at('2026-12-10T10:00:00Z'));
  assert.deepEqual(out.windows.slice(0, 5).map((w) => w.state), ['soon', 'soon', 'soon', 'soon', 'soon'], 'day 5 has no entry at all');
  assert.ok(!JSON.stringify(out).includes('Csak mondat.'), 'a closed window carries no text either');
  assert.deepEqual(['kesz', 'nincs-kep', 'nincs-mondat', 'ures'], [
    adventDayStatus(day(1, store)), adventDayStatus(days[0]), adventDayStatus(days[1]), adventDayStatus(undefined),
  ]);
});

test('switched off, missing, or out of season: no calendar at all', () => {
  const store = new MemoryContentStore();
  assert.equal(publicAdvent(calendar([day(1, store)], false), at('2026-12-01T10:00:00Z')), null);
  assert.equal(publicAdvent(undefined, at('2026-12-01T10:00:00Z')), null);
  assert.equal(publicAdvent(calendar([day(1, store)]), at('2026-11-15T10:00:00Z')), null);
  const after = publicAdvent(calendar([day(1, store), day(24, store)]), at('2026-12-28T10:00:00Z'));
  assert.equal(after.today, null);
  assert.equal(after.windows[23].state, 'open', 'after the 24th every finished window is open');
  assert.equal(after.windows[1].state, 'soon');
});

test('the rendered calendar: an open window is a button, a locked one shows no content, the dialog is empty until a tap', () => {
  const store = new MemoryContentStore();
  const days = [day(1, store), day(2, store)];
  const out = publicAdvent(calendar(days), at('2026-12-01T10:00:00Z'));
  const html = renderToStaticMarkup(h(AdventCalendar, { windows: out.windows }));
  assert.equal((html.match(/<li /g) ?? []).length, 24);
  assert.equal((html.match(/<button/g) ?? []).length, 1, 'only window 1 is a button');
  assert.match(html, /data-advent-nap="1" data-advent-allapot="open"/);
  assert.match(html, /data-advent-nap="2" data-advent-allapot="locked"/);
  assert.ok(!html.includes(days[1].text) && !html.includes(days[1].image.url));
  assert.ok(htmlText(html).includes('2. ablak, még zárva'));
});

test('the home page renders the calendar from publicAdvent() on the server, as the first section above the hero, revalidated every 300 s', () => {
  const page = fs.readFileSync(path.resolve('src/app/page.tsx'), 'utf8');
  assert.match(page, /export const revalidate = 300;/);
  // aboveHero() is publicAdvent(), except while the New Year greeting stands in the calendar's place (tests/newyear.test.mjs)
  assert.match(page, /const \{ greeting, advent \} = aboveHero\(content\.advent, new Date\(\)\);/);
  assert.match(page, /<AdventCalendar windows=\{advent\.windows\} \/>/);
  assert.ok(!/content\.advent\.days/.test(page), 'the raw days never reach the page markup');
  // Edina 12-01, Marveen 9929: while shown, the calendar is the first section, above the hero (and its h1), in the
  // markup too; it is drawn only when publicAdvent() gives it, so without it the page keeps its old order.
  const ret = page.indexOf('return (');
  const firstSection = page.indexOf('<section', ret);
  assert.ok(page.indexOf('{advent && (', ret) < firstSection && page.indexOf('advent-cim', ret) < page.indexOf('<h1', ret), 'the calendar comes before the hero');
  assert.ok(page.indexOf('advent-cim') < page.indexOf('aktualis-cim'), 'and before the "Aktuális" block');
  const client = fs.readFileSync(path.resolve('src/components/content/AdventCalendar.tsx'), 'utf8');
  assert.ok(!/from '@\/content\/(?:publicContent|store|blobStore)'/.test(client), 'the client component reads no store');
});

// The look (Lumen 12-01, Péter 19413, Marveen 9924): Edina's colours, the site's serif, still. The classes are the
// ones the stylesheet styles; the stylesheet has no animation for them, and the soft mode and high contrast tone them down.
test('the look: each state has its own class, the numbers in the serif, no animation, quieter in the soft mode', () => {
  const store = new MemoryContentStore();
  const out = publicAdvent(calendar([day(1, store), day(2, store)]), at('2026-12-02T10:00:00Z'));
  out.windows[2] = { day: 3, state: 'soon', today: false };
  const html = renderToStaticMarkup(h(AdventCalendar, { windows: out.windows }));
  assert.match(html, /data-advent-nap="1"[^>]*>\s*<button[^>]*class="[^"]*pm-ablak--nyitott/);
  assert.match(html, /data-advent-nap="2"[^>]*>\s*<button[^>]*class="[^"]*pm-ablak--ma/);
  assert.match(html, /data-advent-nap="3"[^>]*>\s*<div[^>]*class="[^"]*pm-ablak--hamarosan/);
  assert.match(html, /data-advent-nap="4"[^>]*>\s*<div[^>]*class="[^"]*pm-ablak--zart/);
  assert.ok(!/bg-blue-|ring-amber/.test(html), 'no trace of the old blue tiles');
  const css = fs.readFileSync(path.resolve('src/app/globals.css'), 'utf8');
  const block = css.slice(css.indexOf('.pm-advent {'));
  assert.ok(block.length > 100, 'the advent styles are in globals.css');
  assert.ok(!/animation|@keyframes/.test(block), 'nothing in the advent styles moves by itself');
  assert.match(block, /\.pm-ablak__szam \{[^}]*font-family: var\(--font-display\)/, 'the numbers in the serif of the site (Fraunces)');
  // the sentence under the picture has its own caption face since 12-01 evening (the test below)
  // The keyboard ring is cream on the green panel, and wins over the site's navy !important ring (Ellenőr 9932).
  assert.match(block, /\.pm-advent \.pm-ablak:focus-visible \{ outline: 3px solid #efe2bd !important;/);
  assert.match(block, /\.pm-advent-dialog \.pm-advent-dialog__zar:focus-visible \{ outline: 3px solid #efe2bd !important;/);
  assert.match(block, /\.pm-advent-dialog:focus-visible \{ outline: 3px solid #efe2bd !important;/, 'the dialog itself, opened with the keyboard, has the cream ring');
  assert.match(block, /@media \(max-width: 340px\) \{ \.pm-ablak__felirat \{ font-size: 10px;/, 'the labels fit a 320 px window');
  for (const rule of ['.sensory-friendly .pm-ablak--zart', '.sensory-friendly .pm-ablak--ma', '.contrast-high .pm-advent__ag']) {
    assert.ok(block.includes(rule), `${rule} is toned down`);
  }
  const page = fs.readFileSync(path.resolve('src/app/page.tsx'), 'utf8');
  assert.match(page, /<img src="\/advent\/fenyoag\.webp" alt="" /, 'the pine branch is decoration (empty alt), a local file');
  assert.ok(fs.existsSync(path.resolve('public/advent/fenyoag.webp')));
});

// The sentence under the picture is a quiet caption (Péter 19437/19440, his choice 19443): Cormorant Garamond italic,
// self-hosted by next/font with latin-ext (ő, ű), not preloaded (fetched only when a window is opened), centred, smaller
// than the window's title, a softer cream; the plain text face in high contrast. The text itself stays.
test('the window caption: a festive italic, self-hosted, loaded only when used, centred and quiet', () => {
  const layout = fs.readFileSync(path.resolve('src/app/layout.tsx'), 'utf8');
  const call = /Cormorant_Garamond\(\{([^}]*)\}\)/.exec(layout)?.[1] ?? '';
  assert.ok(call, 'the caption font comes from next/font');
  for (const part of ['"latin-ext"', 'style: "italic"', 'preload: false', 'variable: "--font-advent"']) assert.ok(call.includes(part), part);
  assert.ok(!/Dancing_Script/.test(layout), 'only the chosen face');
  const css = fs.readFileSync(path.resolve('src/app/globals.css'), 'utf8');
  const rule = /\.pm-advent-dialog__mondat \{([^}]*)\}/.exec(css)?.[1] ?? '';
  for (const part of ['font-family: var(--font-advent)', 'font-style: italic', 'text-align: center', 'color: #d8cba6', 'font-size: 1.0625rem']) assert.ok(rule.includes(part), part);
  assert.match(css, /\.contrast-high \.pm-advent-dialog__mondat \{[^}]*font-style: normal/);
  const client = fs.readFileSync(path.resolve('src/components/content/AdventCalendar.tsx'), 'utf8');
  assert.match(client, /<p className="pm-advent-dialog__mondat">\{shown\.text\}<\/p>/, 'the sentence is still text');
});

test('validation: days 1 to 24, each once, sentence at most 200 characters of plain text, picture with declaration', () => {
  const store = new MemoryContentStore();
  const ok = (advent) => validateContent({ ...SEED_CONTENT, advent });
  assert.ok(ok(calendar([day(1, store), day(24, store)])).ok);
  assert.ok(ok(calendar([{ day: 5, text: 'Csak a mondat.' }])).ok, 'half done is allowed');
  assert.ok(ok(calendar([{ day: 5, text: 'x'.repeat(200) }])).ok);
  assert.equal(ok(calendar([{ day: 5, text: 'x'.repeat(201) }])).ok, false);
  assert.equal(ok(calendar([{ day: 0, text: 'a' }])).ok, false);
  assert.equal(ok(calendar([{ day: 25, text: 'a' }])).ok, false);
  assert.equal(ok(calendar([{ day: 2.5, text: 'a' }])).ok, false);
  assert.equal(ok(calendar([{ day: 3, text: 'a' }, { day: 3, text: 'b' }])).ok, false, 'a day twice');
  assert.equal(ok(calendar([{ day: 3, text: '<b>a</b>' }])).ok, false, 'markup');
  assert.equal(ok(calendar([{ day: 3, text: 'a\nb' }])).ok, false, 'line break');
  assert.equal(ok(calendar([{ day: 3, text: 'a', extra: 1 }])).ok, false, 'unknown field');
  assert.equal(ok(calendar([{ day: 3, text: 'a', image: imageFor(store, { declared: false }) }])).ok, false, 'no declaration');
  assert.equal(ok(calendar([{ day: 3, text: 'a', image: { ...imageFor(store), url: 'https://example.org/x.jpg' } }])).ok, false, 'foreign image');
  assert.equal(ok({ enabled: 'igen', days: [] }).ok, false);
  assert.equal(ok({ enabled: true, days: [], color: 'red' }).ok, false);
  assert.ok(validateContent(SEED_CONTENT).ok, 'content without a calendar stays valid');
  const sorted = ok(calendar([{ day: 9, text: 'b' }, { day: 2, text: 'a' }]));
  assert.deepEqual(sorted.value.advent.days.map((d) => d.day), [2, 9]);
});

test('saving: the server stamps the declaration, a replaced picture is deleted, the summary names the day', () => {
  const store = new MemoryContentStore();
  const first = day(1, store);
  const forged = { ...first, image: { ...first.image, childPhotoDeclaration: { declaredBy: 'valaki@example.org', at: '2020-01-01T00:00:00.000Z' } } };
  const now = new Date('2026-12-01T12:00:00.000Z');
  const r1 = prepareSave(SEED_CONTENT, { ...SEED_CONTENT, advent: calendar([forged]) }, EDITOR, now);
  assert.ok(r1.ok, JSON.stringify(r1.errors));
  assert.deepEqual(r1.content.advent.days[0].image.childPhotoDeclaration, { declaredBy: EDITOR, at: now.toISOString() });
  assert.equal(r1.summary, 'adventi naptár bekapcsolva, adventi naptár: 1. nap módosítva');
  const replaced = { ...first, image: imageFor(store) };
  const r2 = prepareSave(r1.content, { ...r1.content, advent: calendar([replaced]) }, EDITOR, now);
  assert.deepEqual(r2.removedImages, [first.image.url]);
  assert.equal(r2.summary, 'adventi naptár: 1. nap módosítva');
  const r3 = prepareSave(r2.content, { ...r2.content, advent: { ...r2.content.advent, enabled: false } }, EDITOR, now);
  assert.equal(r3.summary, 'adventi naptár kikapcsolva');
  assert.deepEqual(r3.removedImages, []);
});

test('the editor\'s day update: replaces the day, drops an emptied day, switches a new calendar on', () => {
  const a = withAdventDay(undefined, { day: 3, text: 'Három.' });
  assert.deepEqual(a, { enabled: true, days: [{ day: 3, text: 'Három.' }] });
  const b = withAdventDay(a, { day: 1, text: 'Egy.' });
  assert.deepEqual(b.days.map((d) => d.day), [1, 3]);
  const c = withAdventDay({ ...b, enabled: false }, { day: 3, text: '  ' });
  assert.deepEqual(c, { enabled: false, days: [{ day: 1, text: 'Egy.' }] }, 'emptied day removed, the switch kept');
});
