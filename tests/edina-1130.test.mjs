// Edina's answer of 2026-11-30 (Marveen 9739, Péter GO 19216): what the visitor sees, measured on the rendered
// pages, each in both directions where there is one (the right thing is there AND the wrong one is not).
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './helpers/load.mjs';
import { renderHtml, visibleText } from './helpers/render.mjs';

const { homeNews, homeNewsList, newsExcerpt, programTopic, splitNews } = await src('content/public.ts');
const { SEED_NEWS, SEED_PROGRAMS } = await src('content/seed.ts');
const { TOPICS } = await src('lib/contact.ts');
const { FOUNDATION } = await src('lib/foundation.ts');

const item = (over) => ({ ...SEED_NEWS[0], featured: false, hidden: false, ...over });

// 3) the home page shows the current news item, taken from the list
test('homeNews: the /hirek banner item first, else the newest current one, else nothing', () => {
  // since 2026-12-20 (Marveen 12987): the two grant news, in list order; the first is the /hirek banner. The cake
  // sale of 12-19 is over, so it is not among them any more
  assert.deepEqual(homeNewsList(SEED_NEWS).map((n) => n.id), ['fof2026-nyertes-palyazat', 'szulo2026-nyertes-palyazat']);
  assert.equal(homeNews(SEED_NEWS)?.id, 'fof2026-nyertes-palyazat');
  assert.equal(homeNews(SEED_NEWS)?.id, splitNews(SEED_NEWS).featured?.id, 'the same item as the /hirek banner');
  // at most three featured items, in list order; a hidden or ended one is never among them
  const f = (id) => item({ id, featured: true });
  assert.deepEqual(homeNewsList([f('1'), f('2'), f('3'), f('4')]).map((n) => n.id), ['1', '2', '3']);
  assert.deepEqual(homeNewsList([f('1'), item({ id: 'h', hidden: true, featured: true }), f('szuloklub-2024-10-26'), f('2')]).map((n) => n.id), ['1', '2']);
  // no featured item: the newest by publishedAt, not the first in the list
  const a = item({ id: 'a', publishedAt: '2026-01-01' }), b = item({ id: 'b', publishedAt: '2026-03-01' });
  assert.equal(homeNews([a, b])?.id, 'b');
  // a hidden item and an ended event are never the home page's news
  assert.equal(homeNews([item({ id: 'x', hidden: true, featured: true }), a])?.id, 'a');
  assert.equal(homeNews([item({ id: 'szuloklub-2024-10-26', publishedAt: '2030-01-01' }), a])?.id, 'a');
  assert.equal(homeNews([]), null);
  assert.equal(homeNews([item({ id: 'szuloklub-2024-10-26' })]), null);
});

test('newsExcerpt: the first paragraph, cut at a word with an ellipsis', () => {
  assert.equal(newsExcerpt('Rövid.\n\nMásodik bekezdés.'), 'Rövid.');
  const long = 'szó '.repeat(100).trim();
  const ex = newsExcerpt(long, 50);
  assert.ok(ex.endsWith('…') && ex.length <= 51 && !ex.includes('sz…'), ex);
});

test('the home page renders the item the list gives, linked to /hirek; the item is not typed into the page', async () => {
  const html = await renderHtml('app/page.tsx');
  const text = visibleText(html);
  const hir = homeNews(SEED_NEWS);
  assert.ok(text.includes('Aktuális'));
  assert.ok(text.includes(hir.title), 'the current title is on the home page');
  assert.ok(text.includes(hir.date));
  assert.match(html, /data-fooldal-hir[\s\S]*href="\/hirek"[\s\S]*Részletek a Hírek oldalon/);
  const page = (await import('node:fs')).readFileSync('src/app/page.tsx', 'utf8');
  assert.ok(!/sütivásár|december 19/i.test(page), 'the page source names no particular event');
});

// 4) the contact page: in-person office hours beside the seat
test('the contact page shows the office, Tuesday and Friday 9-13, and the phone', async () => {
  const html = await renderHtml('app/kapcsolat/page.tsx');
  const text = visibleText(html);
  assert.ok(text.includes('Személyes ügyfélfogadás Szombathely, Sugár út 9. 3. emelet'), text.slice(0, 300));
  assert.ok(text.includes('Kedd: 9.00-13.00') && text.includes('Péntek: 9.00-13.00'));
  assert.ok(text.includes('Székhely és cím'), 'the registered seat stays');
  assert.ok(html.includes('href="tel:+36209698715"') && text.includes('+36 20 969 8715'));
});

// 5) programs: every "Érdeklődés" button opens the form on a topic the form offers
test('each program\'s button opens the contact form on its own topic, one the server accepts', async () => {
  const want = { 'kek-seta': 'rendezveny', 'nyari-taborok': 'tabor', szuloklub: 'szulo', 'csaladi-napok': 'rendezveny' };
  for (const p of SEED_PROGRAMS) {
    assert.equal(programTopic(p), want[p.id], p.id);
    assert.ok(TOPICS.includes(programTopic(p)), p.id);
  }
  // the card itself, as /programok and the editor's preview render it
  const { ProgramCard } = await src('components/content/ContentCards.tsx');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createElement: h } = await import('react');
  for (const p of SEED_PROGRAMS) {
    const card = renderToStaticMarkup(h(ProgramCard, { program: p }));
    assert.ok(card.includes(`href="/kapcsolat?topic=${want[p.id]}"`), `${p.id}: ${card.match(/href="[^"]*"/g)}`);
    assert.ok(!card.includes('href="/kapcsolat"'), `${p.id}: a bare /kapcsolat button is left`);
  }
});

test('the form offers the two new topics, and the parent club link to the 2024 event is gone', async () => {
  for (const t of ['rendezveny', 'tabor']) assert.ok(TOPICS.includes(t));
  const help = await renderHtml('app/segitseg/page.tsx');
  assert.ok(!visibleText(help).includes('Következő szülőklub megtekintése'));
  assert.ok(visibleText(help).includes('Szülőklub és élménynapok'), 'the service itself stays');
});

// 7) the public Facebook page, in the footer and on the contact page
test('the public Facebook page is linked in the footer and on the contact page', async () => {
  assert.equal(FOUNDATION.facebookPage, 'https://www.facebook.com/profile.php?id=61596841852254');
  const link = `href="${FOUNDATION.facebookPage.replace('&', '&amp;')}"`;
  for (const p of ['components/layout/Footer.tsx', 'app/kapcsolat/page.tsx']) {
    const html = await renderHtml(p);
    assert.ok(html.includes(link), `${p} has no link to the Facebook page`);
    assert.match(html, new RegExp(`${link.replace(/[.?]/g, '\\$&')}[^>]*target="_blank"[^>]*rel="noopener noreferrer"`), p);
  }
});

// Marveen 9748: info@pontmas.hu works since 2026-11-30; it is the public address on /kapcsolat and in the footer,
// while the Gmail address stays on the privacy notice only.
test('info@pontmas.hu is a mail link on the contact page and in the footer; the Gmail address is not', async () => {
  assert.equal(FOUNDATION.email, 'info@pontmas.hu');
  for (const p of ['app/kapcsolat/page.tsx', 'components/layout/Footer.tsx']) {
    const html = await renderHtml(p);
    assert.ok(html.includes('href="mailto:info@pontmas.hu"'), `${p}: no mail link`);
    assert.ok(visibleText(html).includes('info@pontmas.hu'), `${p}: the address is not shown`);
    assert.ok(!html.includes(FOUNDATION.privacyEmail), `${p}: shows the privacy Gmail address`);
  }
});
