import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from '@/components/ui/PageHeader';
import { DraftBanner, DraftSources, Section } from '@/components/legal/LegalParts';
import { ADDRESS_LINE, EMAIL_HREF, FOUNDATION } from '@/lib/foundation';
import { LEGAL_DRAFT } from '@/lib/legal';
import { titledPage } from '@/lib/site';

// Impresszum, DRAFT (src/lib/legal.ts): the service provider's data a website has to show
// (2001. évi CVIII. törvény 4. §, to be confirmed in the legal review).

// Its own address, title and share texts like every page (src/lib/site.ts); not indexed while it is a draft.
export const metadata: Metadata = {
  ...titledPage(
    '/impresszum',
    "Impresszum | PontMás Alapítvány",
    "A weboldal üzemeltetőjének és tárhelyszolgáltatójának adatai.",
  ),
  robots: LEGAL_DRAFT ? { index: false, follow: false } : undefined,
};

export default function ImpresszumPage() {
  return (
    <>
      <PageHeader badge="Jogi adatok" title="Impresszum" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <article className="mx-auto max-w-3xl">
          <DraftBanner />

          <Section id="uzemelteto" title="A weboldal üzemeltetője">
            <ul className="space-y-1">
              <li><strong>Név:</strong> {FOUNDATION.name}</li>
              <li><strong>Székhely:</strong> {ADDRESS_LINE}</li>
              {/* Edina, 2026-11-13: the number in the foundation's rules is the right one (src/lib/foundation.ts) */}
              <li><strong>Nyilvántartási szám:</strong> {FOUNDATION.registrationNumber}</li>
              {/* Edina, 2026-11-30: the court and the case number of the court's extract (src/lib/foundation.ts) */}
              <li><strong>Nyilvántartó bíróság:</strong> {FOUNDATION.registryCourt} ({FOUNDATION.registryCaseNumber})</li>
              <li><strong>Adószám:</strong> {FOUNDATION.taxNumber}</li>
              <li>
                <strong>Képviselő:</strong> {/* Péter's confirmation, 2026-11-10 (Telegram 14695) */}
                Pohánka Edit, a kuratórium elnöke
              </li>
              <li><strong>Telefon:</strong> {FOUNDATION.phone} ({FOUNDATION.contactPerson})</li>
              <li>
                {/* Edina, 2026-12-04 11:38 (Gmail 1a240a2e386f0eb2, point 8): "legyen az info@"; the address is live since 2026-11-30 */}
                <strong>E-mail:</strong> <a href={EMAIL_HREF} className="underline">{FOUNDATION.email}</a>
              </li>
            </ul>
          </Section>

          <Section id="tarhely" title="Tárhelyszolgáltató">
            {/* measured: the Vercel project "pontmas" serves the site. Address and e-mail read on 2026-12-04 in
                https://vercel.com/legal/privacy-notice ("Contact Us", last updated June 1, 2026) and the same in
                https://vercel.com/legal/dpa (UK addendum, "Main address", "Contact details") */}
            <ul className="space-y-1">
              <li><strong>Név:</strong> Vercel Inc.</li>
              <li><strong>Cím:</strong> 440 N Barranca Avenue #4133, Covina, CA 91723, Amerikai Egyesült Államok</li>
              <li>
                <strong>Elérhetőség:</strong>{' '}
                <a href="mailto:privacy@vercel.com" className="underline">privacy@vercel.com</a>, https://vercel.com
              </li>
            </ul>
          </Section>

          <Section id="adatvedelem" title="Adatvédelem">
            <p>
              A személyes adatok kezeléséről az <Link href="/adatkezeles" className="underline">adatkezelési tájékoztató</Link> szól.
            </p>
          </Section>

          <DraftSources />
        </article>
      </div>
    </>
  );
}
