import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TOPICS } from '../src/lib/contact.ts';
import { renderHtml, visibleText } from './helpers/render.mjs';
import { FOUNDATION, foundationJsonLd } from '../src/lib/foundation.ts';

// Rumi Edina's answer (2026-11-03, card 92c278ae): the AOSZ Info-Pont closed, the bank is Erste Bank,
// the contact is her phone. No published address may lead to a mailbox nobody reads.
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.(tsx?|mjs|json)$/.test(e.name) ? [path.join(dir, e.name)] : []);
const src = files(path.resolve('src')).map((f) => [f, fs.readFileSync(f, 'utf8')]);

test('no page mentions the closed AOSZ Info-Pont or an unpublished e-mail address', () => {
  for (const [f, s] of src) {
    // info@pontmas.hu is allowed since 2026-11-30 (Marveen 9748: the mailbox works); the old Gmail address is not
    for (const bad of ['Info-Pont', 'pontmas.alapitvany@gmail.com'])
      assert.ok(!s.includes(bad), `${path.relative(process.cwd(), f)} contains ${bad}`);
  }
  assert.ok(!TOPICS.includes('aosz'), 'the contact form must not offer an Info-Pont appointment');
});

// Edina 2026-11-30 (Marveen 9741): requests about personal data may go to pontmas2024@gmail.com. The address
// is published on the privacy notice ONLY: it is spelled once, in src/lib/foundation.ts, and only the notice
// reads it. Every other page keeps it off, as before.
const PRIVACY_EMAIL = 'pontmas2024@gmail.com';
const PRIVACY_PAGE = path.resolve('src/app/adatkezeles/page.tsx');
const FOUNDATION_FILE = path.resolve('src/lib/foundation.ts');

test('the privacy e-mail is spelled only in foundation.ts and read only by the privacy notice', () => {
  assert.equal(FOUNDATION.privacyEmail, PRIVACY_EMAIL);
  for (const [f, s] of src) {
    if (f !== FOUNDATION_FILE) assert.ok(!s.includes(PRIVACY_EMAIL), `${path.relative(process.cwd(), f)} spells the privacy e-mail`);
    if (f !== FOUNDATION_FILE && f !== PRIVACY_PAGE) assert.ok(!/privacyEmail/.test(s), `${path.relative(process.cwd(), f)} reads the privacy e-mail`);
  }
});

test('the privacy notice shows the address as a mail link, the imprint does not', async () => {
  const notice = await renderHtml('app/adatkezeles/page.tsx');
  assert.ok(notice.includes(`href="mailto:${PRIVACY_EMAIL}"`), 'the notice has no mail link to the privacy address');
  assert.ok(visibleText(notice).includes(`E-mail (adatvédelmi kérelmek): ${PRIVACY_EMAIL}`));
  assert.ok(!(await renderHtml('app/impresszum/page.tsx')).includes(PRIVACY_EMAIL), 'the imprint shows the privacy address');
});

// Edina 2026-11-13 (Péter 15449): Edit is no longer the AOSZ vice-president. The foundation stays an AOSZ
// member organisation; only the vice-presidency goes, and no new role is written in its place.
test('no page names a vice-presidency any more, in the source or on the rendered pages', async () => {
  for (const [f, s] of src) assert.ok(!/alelnök/i.test(s), `${path.relative(process.cwd(), f)} still names a vice-presidency`);
  for (const p of ['app/page.tsx', 'app/rolunk/page.tsx']) {
    const shown = visibleText(await renderHtml(p));
    assert.ok(!/alelnök/i.test(shown), `${p} still shows a vice-presidency`);
    assert.ok(shown.includes('AOSZ'), `${p} still shows the AOSZ membership`);
  }
});

// Edina 2026-11-13 15:39 (Péter 15466): the home stat's label in her own words; the value stays "AOSZ".
test('the home AOSZ stat reads "Alapítványunk az AOSZ tagszervezete" on the rendered page', async () => {
  const shown = visibleText(await renderHtml('app/page.tsx'));
  assert.ok(shown.includes('Alapítványunk az AOSZ tagszervezete'), 'the home stat label is not Edina\'s wording');
  assert.ok(!shown.includes('Országos szövetségi tagság'), 'the previous label is still shown');
});

test('the bank account is named Erste Bank wherever it is shown, and the number is unchanged', async () => {
  assert.equal(FOUNDATION.bankAccount, '11600006-00000000-75701521');
  assert.equal(FOUNDATION.bankName, 'Erste Bank');
  // the rendered pages: every place that shows the account also names the bank
  for (const p of ['app/page.tsx', 'app/tamogatas/page.tsx', 'components/layout/Footer.tsx']) {
    const shown = visibleText(await renderHtml(p));
    assert.ok(shown.includes('11600006-00000000-75701521'), `${p} shows the account`);
    assert.ok(shown.includes('Bankszámlaszám (Erste Bank)'), `${p} shows the account without Erste Bank`);
  }
});

test('footer, contact page and JSON-LD carry the contact phone', async () => {
  for (const p of ['components/layout/Footer.tsx', 'app/kapcsolat/page.tsx']) {
    const html = await renderHtml(p);
    assert.ok(visibleText(html).includes('Rumi Edina') && html.includes('href="tel:+36209698715"'), p);
  }
  assert.equal(foundationJsonLd('https://pontmas.vercel.app').telephone, '+36 20 969 8715');
});
