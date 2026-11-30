import type { Metadata } from 'next';
import { titledPage } from '@/lib/site';
import { MapPin, Phone, MessageSquare, ExternalLink, Clock } from 'lucide-react';
import Link from 'next/link';
import { IRODA_CIM, IRODANK } from '@/content/irodank';
import PageHeader from '@/components/ui/PageHeader';
import SectionHeader from '@/components/ui/SectionHeader';
import ContactForm from '@/components/forms/ContactForm';
import { FOUNDATION, ADDRESS_LINE, PHONE_HREF, EMAIL_HREF } from '@/lib/foundation';

// The description is the page's own opening sentence (its header's subtitle).
export const metadata: Metadata = titledPage(
  '/kapcsolat',
  "Kapcsolat | PontMás Alapítvány",
  "Forduljon hozzánk bizalommal kérdéseivel, tanácsadási igényével: hívjon minket telefonon, vagy írjon nekünk az űrlapon.",
);

export default function KapcsolatPage() {
  return (
    <div className="pb-20">
      
      {/* 1. Fejléc szekció */}
      <PageHeader
        badge="Elérhetőség"
        title="Lépjen kapcsolatba velünk!"
        subtitle="Forduljon hozzánk bizalommal kérdéseivel, tanácsadási igényével: hívjon minket telefonon, vagy írjon nekünk az űrlapon."
      />

      {/* 2. Kapcsolati és Irodai Információk + Form */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">
          
          {/* Bal oszlop: Elérhetőségek */}
          <div className="lg:col-span-5 space-y-8 lg:self-start lg:sticky lg:top-28">
            
            {/* Közvetlen elérhetőségek */}
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Székhely és cím</h2>
                  <p className="text-slate-600 text-sm mt-0.5">{ADDRESS_LINE}</p>
                </div>
              </div>

              {/* Edina 2026-11-30 (Marveen 9739): the in-person office beside the registered seat; address and hours
                  from src/content/irodank.ts, the one place /irodank reads them from too. */}
              <div data-ugyfelfogadas className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Clock size={24} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Személyes ügyfélfogadás</h2>
                  <p className="text-slate-600 text-sm mt-0.5">{IRODA_CIM}</p>
                  <ul className="text-slate-600 text-sm mt-1">
                    {IRODANK.fogadas.map((f) => (
                      <li key={f.nap}><span className="font-semibold text-slate-800">{f.nap}:</span> {f.ido}</li>
                    ))}
                  </ul>
                  <Link href="/irodank" className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-1 inline-flex min-h-11 items-center">
                    Irodánk részletesen
                  </Link>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Kapcsolattartó</h2>
                  <p className="text-slate-600 text-sm mt-0.5">{FOUNDATION.contactPerson}</p>
                  <a href={PHONE_HREF} className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-0.5 block">
                    {FOUNDATION.phone}
                  </a>
                  {/* Marveen 9748: info@pontmas.hu receives mail since 2026-11-30 */}
                  <a href={EMAIL_HREF} className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-0.5 block">
                    {FOUNDATION.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Facebook</h2>
                  {/* Edina 2026-11-30: the public page (src/lib/foundation.ts); the closed group stays below it */}
                  <a
                    href={FOUNDATION.facebookPage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-0.5 flex items-center gap-1"
                  >
                    <span>Nyilvános Facebook-oldalunk</span>
                    <ExternalLink size={14} />
                  </a>
                  <a 
                    href="https://www.facebook.com/groups/1622445488007296/?locale=hu_HU" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-0.5 inline-flex items-center gap-1"
                  >
                    <span>Zárt Facebook csoportunk</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Jobb oszlop: Kapcsolati űrlap */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

        </div>
      </section>

    </div>
  );
}
