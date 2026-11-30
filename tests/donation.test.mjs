import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { renderHtml, visibleText } from './helpers/render.mjs';

test('Donation page includes SectionHeader, CopyButton for 1% and bank details, and CSR guide', async () => {
  const donationPath = path.resolve('src/app/tamogatas/page.tsx');
  const donationContent = fs.readFileSync(donationPath, 'utf8');

  assert.ok(donationContent.includes('SectionHeader'), 'Donation page must use SectionHeader');
  assert.ok(donationContent.includes('CopyButton'), 'Donation page must use CopyButton component');
  // what the visitor reads, not how the source spells it: the numbers come from src/lib/foundation.ts
  const shown = visibleText(await renderHtml('app/tamogatas/page.tsx'));
  assert.ok(shown.includes('18654996-1-18'), 'Donation page must feature tax number');
  assert.ok(shown.includes('11600006-00000000-75701521'), 'Donation page must feature bank account');
  assert.ok(donationContent.includes('CSR') || donationContent.includes('Vállalat'), 'Donation page must include corporate support information');
});

// Edina 2026-11-30 (Marveen 9739): the foundation is not közhasznú, so a company's donation does not lower its
// corporate tax. The corporate card says nothing about tax; it stays a neutral invitation to support.
test('the corporate card promises no tax relief', async () => {
  const shown = visibleText(await renderHtml('app/tamogatas/page.tsx'));
  for (const w of [/társasági\s*adó/i, /adókedvezmény/i, /adóalap/i, /adóigazol/i])
    assert.ok(!w.test(shown), `the support page still promises tax relief (${w})`);
  assert.ok(shown.includes('Vállalkozása adománnyal vagy egy-egy rendezvényünk célzott támogatásával is segítheti munkánkat.'));
});
