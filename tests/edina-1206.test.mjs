// Edina's mail of 2026-12-06 23:42 (Gmail 1a24d85c459feb83, "Két fotó, javítások, podcast-ek"; Marveen 10803, Péter GO
// 20158). Measured on the rendered pages where there is one, both ways: the right thing is there AND the wrong one is not.
// The two portraits are in tests/hangunk.test.mjs, next to the board list.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { renderHtml, visibleText } from './helpers/render.mjs';

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.(tsx?|mjs|json|txt)$/.test(e.name) ? [path.join(dir, e.name)] : []);

// 2) "Kikerülhet már az irodánk elérhetőségeinkhez": the foundation's address under the office phone
test('/irodank shows info@pontmas.hu as a mail link under "Elérhetőségünk"', async () => {
  const html = await renderHtml('app/irodank/page.tsx');
  assert.ok(html.includes('href="mailto:info@pontmas.hu"'), 'no mail link on /irodank');
  const text = visibleText(html);
  assert.ok(text.includes('E-mail: info@pontmas.hu'), 'the address is not shown as "E-mail: ..."');
  assert.ok(text.indexOf('Elérhetőségünk') < text.indexOf('info@pontmas.hu'), 'the address is not in the contact block');
  // the privacy address stays on the privacy notice only (tests/contact-data.test.mjs)
  assert.ok(!html.includes('pontmas2024'), '/irodank shows the privacy address');
});

// 3) "Vas megye/megyei" in our own words. Other bodies' official names keep their spelling.
const KEEP = ['Vas Vármegyei Pedagógiai Szakszolgálat', 'Vas Vármegyei Hírportál'];
test('no "vármegye" in our own wording; only the official names of other bodies keep it', () => {
  for (const f of files(path.resolve('src'))) {
    let s = fs.readFileSync(f, 'utf8');
    for (const k of KEEP) s = s.split(k).join('');
    assert.ok(!/vármegy/i.test(s), `${path.relative(process.cwd(), f)} still says "vármegye" in our own words`);
  }
});

test('the rendered pages say "Vas megyei/megyében", the library card is "Vas Megyei Szakkönyvtár"', async () => {
  const help = visibleText(await renderHtml('app/segitseg/page.tsx'));
  assert.ok(help.includes('Vas Megyei Szakkönyvtár') && !help.includes('Vas Vármegyei Szakkönyvtár'));
  assert.ok(help.includes('a Vas megyei autizmussal élő gyermekek'));
  // the official names of other bodies are unchanged, on purpose, every place they are (Ellenőr 10810: guard both)
  assert.ok(help.includes('Vas Vármegyei Pedagógiai Szakszolgálat'));
  for (const [f, name] of [['src/app/autizmus/page.tsx', 'Vas Vármegyei Pedagógiai Szakszolgálat'], ['src/app/programok/page.tsx', 'Vas Vármegyei Pedagógiai Szakszolgálat'],
    ['src/app/segitseg/page.tsx', 'Vas Vármegyei Pedagógiai Szakszolgálat'], ['src/app/rolunk-irtak/page.tsx', 'Vas Vármegyei Hírportál (VAOL)']])
    assert.ok(fs.readFileSync(f, 'utf8').includes(name), `${f}: the official name "${name}" was changed`);
  const faq = visibleText(await renderHtml('app/autizmus/page.tsx'));
  assert.ok(faq.includes('Hová fordulhatok Vas megyében diagnosztikai vizsgálatért?'));
  const footer = visibleText(await renderHtml('components/layout/Footer.tsx'));
  assert.ok(footer.includes('2015 óta a Vas megyei érintett családok') && !/vármegy/i.test(footer));
});

// 4) "Ez nem a teljes nevünk": the line under the wordmark is the full name, as on the posters
test('header and footer: "Vas Megyei Autista / Gyermekekért Alapítvány" under the wordmark, never the short form', async () => {
  for (const f of ['src/components/layout/Header.tsx', 'src/components/layout/Footer.tsx']) {
    const s = fs.readFileSync(f, 'utf8');
    // the subtitle's own markup, tags taken out: the full name, in this order (the header breaks it into three lines below 520 px)
    const sub = s.match(/<span className="block whitespace-nowrap">Vas Megyei Autista<\/span>[\s\S]*?Alapítvány<\/span>(<\/span>)?/);
    assert.ok(sub, f + ': no full-name subtitle');
    assert.equal(sub[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), 'Vas Megyei Autista Gyermekekért Alapítvány', f);
    assert.ok(!/>\s*Vas Megyei Alapítvány\s*</.test(s), `${f} still has the short subtitle`);
  }
  const footer = visibleText(await renderHtml('components/layout/Footer.tsx'));
  assert.match(footer, /Vas Megyei Autista\s*Gyermekekért Alapítvány/);
  // Below 520 px the header breaks the name into three lines: in two the logo touched the buttons at 340-480 px
  // (0 px, measured by Kenshin and Ellenőr 10810). The a11y run does not see this, so the markup is pinned here.
  const header = fs.readFileSync('src/components/layout/Header.tsx', 'utf8');
  assert.match(header, /Gyermekekért<span className="max-\[519px\]:block"> Alapítvány<\/span>/, 'the third line below 520 px');
  assert.match(header, /leading-\[1\.1\] min-\[520px\]:leading-tight/, 'the three lines fit the 80 px row');
});
