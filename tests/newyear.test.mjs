// The New Year greeting of the home page (the foundation's request of 2026-12-28, Marveen 14554).
// - It is there by the day in Budapest until the end of 6 January 2027, gone from 7 January, and never comes back.
// - While it is there the advent calendar is not; the calendar's own rules and stored data do not change, so it is back
//   the next December.
// - The words of the picture are real text beside it, and the alt does not say them again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { src } from './helpers/load.mjs';
import { imageFor, htmlText } from './helpers/fixtures.mjs';

const { renderToStaticMarkup } = await import('react-dom/server');
const { createElement: h } = await import('react');
const { newYearGreetingShown, aboveHero } = await src('content/newYear.ts');
const { publicAdvent } = await src('content/advent.ts');
const { MemoryContentStore } = await src('content/store.ts');
const NewYearGreeting = (await src('components/content/NewYearGreeting.tsx')).default;

const at = (iso) => new Date(iso);
const store = new MemoryContentStore();
const calendar = { enabled: true, days: [{ day: 1, text: 'Az első ablak mondata.', image: imageFor(store) }] };

test('the greeting: until 6 January 23:59:59 in Budapest, not from 7 January 00:00, only at the turn to 2027', () => {
  for (const [iso, shown, what] of [
    ['2026-12-27T22:59:59Z', false, '27 December 23:59:59'],
    ['2026-12-27T23:00:00Z', true, '28 December 00:00'],
    ['2026-12-31T23:00:00Z', true, '1 January 00:00'],
    ['2027-01-06T22:59:59Z', true, '6 January 23:59:59'],
    ['2027-01-06T23:00:00Z', false, '7 January 00:00'],
    ['2027-07-01T10:00:00Z', false, 'the summer'],
    ['2027-12-28T10:00:00Z', false, '28 December 2027'],
    ['2028-01-01T10:00:00Z', false, '1 January 2028'],
    ['2028-01-06T10:00:00Z', false, '6 January 2028'],
    ['2026-01-01T10:00:00Z', false, '1 January 2026'],
  ]) assert.equal(newYearGreetingShown(at(iso)), shown, `${what} Budapest`);
});

test('above the hero: the greeting in the calendar\'s place this season, the calendar back in December 2027, nothing between', () => {
  const before = JSON.stringify(calendar);
  for (const iso of ['2026-12-28T12:00:00Z', '2027-01-01T12:00:00Z', '2027-01-06T22:59:59Z']) {
    assert.ok(publicAdvent(calendar, at(iso)), `${iso}: the calendar's own season still runs`);
    assert.deepEqual(aboveHero(calendar, at(iso)), { greeting: true, advent: null }, iso);
  }
  for (const iso of ['2027-01-06T23:00:00Z', '2027-06-15T12:00:00Z', '2027-11-30T22:59:59Z'])
    assert.deepEqual(aboveHero(calendar, at(iso)), { greeting: false, advent: null }, iso);
  for (const [iso, today] of [['2027-11-30T23:00:00Z', 1], ['2027-12-24T12:00:00Z', 24], ['2027-12-28T12:00:00Z', null], ['2028-01-06T12:00:00Z', null]]) {
    const top = aboveHero(calendar, at(iso));
    assert.equal(top.greeting, false, `${iso}: no greeting of 2027`);
    assert.equal(top.advent?.today, today, iso);
    assert.deepEqual(top.advent, publicAdvent(calendar, at(iso)), `${iso}: the calendar as it always was`);
  }
  assert.equal(aboveHero({ ...calendar, enabled: false }, at('2027-12-10T12:00:00Z')).advent, null, 'the editor\'s switch still hides it');
  assert.deepEqual(aboveHero(undefined, at('2027-01-01T12:00:00Z')), { greeting: true, advent: null }, 'the greeting needs no calendar');
  assert.equal(JSON.stringify(calendar), before, 'the stored calendar is not changed');
});

test('the greeting\'s words are text on the page, the alt does not repeat them, the picture files are there in their sizes', () => {
  const html = renderToStaticMarkup(h(NewYearGreeting));
  assert.match(html, /<h2 id="ujev-cim"[^>]*>Boldog új esztendőt kívánunk!<\/h2>/);
  assert.ok(htmlText(html).includes('Legyen előttünk nyitott út, lelkünkben erő, közösségünkben összetartás, és mindennapjainkban jókedv és remény!'));
  const img = /<img [^>]*>/.exec(html)[0]; // React puts a preload link for the same files before it
  const alt = /alt="([^"]+)"/.exec(img)[1];
  assert.ok(!/esztend|Legyen|lelk/i.test(alt), alt);
  assert.match(img, /width="1672" height="941"/, 'its place is kept while it loads');
  const files = [...img.matchAll(/(\/ujev\/[\w-]+-(\d+)\.webp) (\d+)w/g)];
  assert.equal(files.length, 3);
  for (const [, url, named, w] of files) {
    assert.equal(named, w);
    const b = fs.readFileSync(path.resolve(`public${url}`));
    assert.equal(b.toString('latin1', 8, 16), 'WEBPVP8 ', url);
    assert.equal(b.readUInt16LE(26) & 0x3fff, Number(w), `${url} is ${w} px wide`);
  }
});

test('the home page shows it first, above the hero', () => {
  const page = fs.readFileSync(path.resolve('src/app/page.tsx'), 'utf8');
  const shown = page.indexOf('{greeting && <NewYearGreeting />}');
  assert.ok(shown > 0 && shown < page.indexOf('<h1'));
});
