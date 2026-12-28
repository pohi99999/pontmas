import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Users, HandHeart, School, HelpCircle, ArrowRight } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import FeatureCard from '@/components/ui/FeatureCard';
import Button from '@/components/ui/Button';
import CopyButton from '@/components/ui/CopyButton';
import PontAblak from '@/components/brand/PontAblak';
import { CommunityBand } from '@/components/content/Gallery';
import CtaBand from '@/components/ui/CtaBand';
import { EGYSZAZALEK, forint } from '@/content/egyszazalek';
import { FOUNDATION } from '@/lib/foundation';
import { HomeNewsCard } from '@/components/content/ContentCards';
import { getPublicContent } from '@/content/publicContent';
import { homeNewsList } from '@/content/public';
import { aboveHero } from '@/content/newYear';
import AdventCalendar from '@/components/content/AdventCalendar';
import NewYearGreeting from '@/components/content/NewYearGreeting';

// The home page's title and description are the site's own (the layout's); its address is its own.
export const metadata: Metadata = pageMetadata('/');

// The "Aktuális" block reads the news list (the editor's store, or the seed), like /hirek; the editor's save
// revalidates this page too (src/lib/editorServer.ts). 300 s and not 3600 because of the advent calendar: the
// day's window opens at midnight in Budapest, and the page is rendered again at most five minutes later. The New Year
// greeting leaves the same way after 6 January.
export const revalidate = 300;

export default async function Home() {
  const { content } = await getPublicContent();
  const hirek = homeNewsList(content.news);
  // computed on the server at render time: a window that is not open yet sends nothing of its content
  const { greeting, advent } = aboveHero(content.advent, new Date());
  const stats = [
    { value: '2015 óta', label: 'Segítjük a családokat', count: { from: 2005, to: 2015, suffix: '' } },
    { value: '40+', label: 'Érintett család hálózatunkban', count: { from: 0, to: 40, suffix: '+' } },
    { value: 'AOSZ', label: 'Alapítványunk az AOSZ tagszervezete', count: null },
  ];

  return (
    <div className="flex flex-col gap-16 md:gap-24 pb-20">

      {/* 0. Újévi köszöntő (the foundation, 2026-12-28, Marveen 14554): until the end of 6 January 2027 it stands in the
          calendar's place; aboveHero() gives one of the two, never both. */}
      {greeting && <NewYearGreeting />}

      {/* 0. Adventi naptár (Edina 2026-12-01, Marveen 9900): shown from 1 December to 6 January while the editor's
          switch is on; the windows and what opens when come from publicAdvent(). While it is shown it is the page's
          FIRST section, above the hero (Edina 12-01 16:4x, Péter, Marveen 9929), first in the markup too, so what is
          seen first is also what a keyboard and a screen reader meet first. Without it the page is as before. */}
      {advent && (
        <section aria-labelledby="advent-cim" className="container mx-auto px-4 pt-8 sm:px-6 md:pt-12 lg:px-8">
          <h2 id="advent-cim" className="eyebrow mb-3">
            <span className="pont" aria-hidden="true" />
            Adventi naptár
          </h2>
          {/* The calendar's own panel in Edina's colours (Lumen 12-01, Péter 19413): the pine branch is cut from her
              first advent picture (public/advent/fenyoag.webp), decoration only. */}
          <div className="pm-advent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/advent/fenyoag.webp" alt="" width={480} height={361} decoding="async" className="pm-advent__ag" />
            <p className="pm-advent__bevezeto">
              {advent.today
                ? 'December 1-jétől 24-ig minden nap egy új ablak nyílik, a korábbiak később is megnézhetők.'
                : 'Mind a 24 ablak kinyílt, bármelyik megnézhető.'}
            </p>
            <AdventCalendar windows={advent.windows} />
          </div>
        </section>
      )}

      {/* 1. Hero: the logo's sphere is a window to a photo from the summer camp (#26, with consent);
          the facts follow as a navy band, attached to the hero (review 2026-11-10). */}
      <section>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-16 pb-10 md:pb-14">
          {/* On phones (below 640 px) the sphere with the photo stands in the top right corner, beside the eyebrow, small,
              so the first screen has a picture (L1, Lumen's plan of 2026-11-18): at 390 px it started below the first
              screen (846 of 844). It takes no row of its own: the eyebrow makes room for it on its right and is at least
              as tall as the part of the mark beside it, so the title always starts under the mark; the spacing under the
              eyebrow, the title and the lead is tighter there, so the buttons do not move down (the first one is inside a
              360 x 640 first screen, as on main; review of #61). The letters keep their sizes. From 640 px everything is
              as before: Lumen's first plan made the sphere small on tablets too. */}
          <div className="relative grid lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            <div className="lg:col-span-7 min-w-0">
              <p className="eyebrow mb-6 max-sm:mb-2 max-sm:min-h-[3.875rem] max-sm:items-start! max-sm:pr-24">
                <span className="pont max-sm:mt-[0.3em]" aria-hidden="true" />
                {FOUNDATION.name}
              </p>
              <h1 className="text-[2.75rem] leading-[1.08] sm:text-6xl lg:text-[3.25rem] xl:text-[4.25rem] text-slate-900 mb-7 max-sm:mb-5">
                Közösen egy megértőbb, <br className="hidden sm:inline" />
                <span className="text-blue-700">támogatóbb világért</span>
              </h1>
              <p className="max-w-xl text-lg sm:text-xl text-slate-600 leading-relaxed mb-9 max-sm:mb-6">
                Autizmussal élő gyermekek, családjaik és oktatási intézmények sokoldalú támogatása Vas megyében. Szakértelem, közösség és valódi segítség 2015 óta.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4 [&>*]:whitespace-nowrap">
                <Button href="/tamogatas" size="lg" variant="primary" leftIcon={<Heart size={20} className="fill-white/30" />}>
                  Támogassa munkánkat (1%)
                </Button>
                <Button href="/autizmus" size="lg" variant="outline" leftIcon={<HelpCircle size={20} className="text-blue-600" />}>
                  Mi az az autizmus?
                </Button>
              </div>
            </div>
            <div className="max-sm:absolute max-sm:right-0 max-sm:-top-6 max-sm:w-20 lg:col-span-5 min-w-0">
              <div className="relative mx-auto sm:max-w-[380px] lg:max-w-[480px]" aria-hidden="true">
                <span className="lufi z-10" style={{ width: '10%', aspectRatio: '1', left: '58%', top: '13%' }} />
                <span className="lufi z-10" style={{ width: '5.5%', aspectRatio: '1', left: '45%', top: '21%' }} />
                <span className="lufi z-10" style={{ width: '3.6%', aspectRatio: '1', left: '74%', top: '20%' }} />
                <PontAblak
                  src="/images/galeria/tabor-korjatek.webp"
                  alt="Közös játék körben"
                  sizes="(min-width: 1024px) 350px, (min-width: 640px) 280px, 80px"
                />
              </div>
            </div>
          </div>

        </div>

        {/* The facts as a navy band with the sphere's soft light in the corner */}
        <div className="relative overflow-hidden bg-blue-950 text-white pm-sotet">
          <div
            className="pointer-events-none absolute -right-28 -top-36 h-[26rem] w-[26rem] rounded-full"
            aria-hidden="true"
            style={{ background: 'radial-gradient(circle, rgb(191 201 229 / .30), rgb(114 144 196 / .10) 55%, transparent 70%)' }}
          />
          <dl className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 grid sm:grid-cols-3 gap-8 sm:gap-10">
            {stats.map((stat) => (
              <div key={stat.value}>
                <dt className="display text-4xl md:text-5xl text-white">
                  {/* counts up once (Péter 14677); the server renders the final text, so without motion it simply stands */}
                  {stat.count ? (
                    <span data-mozgas="szam" data-szamlal={stat.count.to} data-tol={stat.count.from} data-utotag={stat.count.suffix} data-vegso={stat.value.split(' ')[0]}>
                      {stat.value.split(' ')[0]}
                    </span>
                  ) : stat.value.split(' ')[0]}
                  {stat.value.includes(' ') ? ` ${stat.value.split(' ').slice(1).join(' ')}` : ''}
                </dt>
                <dd className="text-[15px] text-blue-100 mt-2">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2/b. Aktuális (Edina 2026-11-30, Marveen 9739): the featured items of the news list, at most two, picked
          by homeNewsList(), never typed in here; no block at all when the list has nothing current. */}
      {hirek.length > 0 && (
        <section aria-labelledby="aktualis-cim" className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="aktualis-cim" className="eyebrow mb-5">
            <span className="pont" aria-hidden="true" />
            Aktuális
          </h2>
          <div className="space-y-6">
            {hirek.map((hir) => <HomeNewsCard key={hir.id} item={hir} />)}
          </div>
        </section>
      )}

      {/* 3. Fő Tevékenységek & Pillérek */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid xl:grid-cols-12 gap-x-10">
        <div className="xl:col-span-5 min-w-0" data-mozgas="fel">
        <SectionHeader
          align="left"
          className="xl:sticky xl:top-28"
          badge="Küldetésünk és tevékenységeink"
          title="Hogyan segítünk a mindennapokban?"
          subtitle="Összetett támogatási rendszert működtetünk, amely a gyermekektől a szülőkön át az intézményekig minden érintettre kiterjed."
        />

        </div>
        <div className="xl:col-span-7 min-w-0 grid sm:grid-cols-2 gap-x-10 gap-y-12">
          <FeatureCard
            icon={<Users size={28} />}
            title="Közösségépítés"
            description="Szülőklubok, Kék séták és képességfejlesztő nyári táborok, ahol az érintett családok megértő és biztonságos közegben kapcsolódhatnak."
            linkHref="/programok"
            linkLabel="Eseményeink"
            thread="continue-right"
          />

          <FeatureCard
            icon={<HelpCircle size={28} />}
            title="Szemléletformálás"
            description="Edukációs anyagok, tájékoztatók és rendezvények az autizmus társadalmi megértésének és elfogadásának növeléséért."
            linkHref="/autizmus"
            linkLabel="Tudástár"
            thread="continue"
          />

          <FeatureCard
            icon={<School size={28} />}
            title="Intézményi segítség"
            description="Vas megyei autizmus-specifikus és integráló iskolák, óvodák támogatása speciális fejlesztőeszközökkel."
            linkHref="/programok"
            linkLabel="Támogatottak"
            thread="continue-right"
          />

          <FeatureCard
            icon={<HandHeart size={28} />}
            title="Krízis Alap"
            description="Célzott anyagi és eszközbeli gyorssegély a váratlanul nehéz élethelyzetbe került érintett családok számára."
            linkHref="/tamogatas"
            linkLabel="Támogatás"
            thread="last"
          />
        </div>
        </div>
      </section>

      {/* The community in pictures (L3, Lumen's plan of 2026-11-18): the bluest, liveliest photos were only at the
          bottom of /rolunk. The band is in Gallery.tsx, beside the photos it shows. */}
      <CommunityBand />

      {/* 4. Donation: a full-width deep blue band, the tax and bank numbers in one row */}
      <section className="relative isolate overflow-hidden bg-blue-950 text-white pm-sotet">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          {/* Split layout (Péter 15566, Lumen's proposal 2): the children's sea mural (gallery, no person in it)
              is now shown in full in a frame instead of as a barely visible background under a navy cover, so
              the text sits on plain navy. Below 1024 px the picture is above the text, from 1024 px beside it.
              Decorative: aria-hidden, empty alt, lazy (far below the fold, never the LCP). Soft mode hides it
              as it hid the background before ([data-hatter]), and the text then takes the whole width. */}
          <div className="pm-egyszazalek grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
            <div data-hatter aria-hidden="true" className="lg:order-2 max-w-2xl lg:max-w-none">
              <Image
                src="/images/galeria/tengeri-falikep.webp"
                alt=""
                width={1200}
                height={676}
                sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, (min-width: 768px) 672px, 100vw"
                className="foto w-full h-auto rounded-3xl ring-1 ring-white/15"
              />
            </div>
            <div className="lg:order-1 min-w-0">
              <p className="eyebrow mb-5" style={{ color: '#c9d5ec' }}>
                <span className="pont" aria-hidden="true" />
                Rendelkezzen adója 1%-áról!
              </p>
              <h2 className="text-4xl sm:text-5xl text-white leading-[1.1] mb-6">
                Egyetlen kattintás az Ön részéről, óriási segítség a családoknak
              </h2>
              <p className="text-blue-100 text-lg leading-relaxed max-w-2xl mb-8">
                A személyi jövedelemadó 1%-ának felajánlása Önnek semmibe sem kerül, de számunkra a táborok, a szülőklubok és a krízis alap biztonságos működését jelenti.
              </p>
              {/* What the 1% brought, from the NAV's list (src/content/egyszazalek.ts); the source stays visible */}
              <figure className="border-l-2 border-blue-400 pl-5 max-w-2xl mb-8">
                {/* The NAV figure is the OFFERED amount (Ellenőr, #40), so the sentence says "ajánlott fel".
                    Words with a hyphenated suffix stay whole (whitespace-nowrap): the browser may break after
                    a hyphen, and "Ft-" / "ot" on two lines was measured at 284-294, 510-530 and 640-766 px. */}
                <p className="text-white text-xl sm:text-2xl leading-snug">
                  <span className="whitespace-nowrap">{EGYSZAZALEK.evben}</span>{' '}
                  <strong className="font-semibold">{EGYSZAZALEK.felajanlok} adózó</strong> összesen{' '}
                  <strong className="font-semibold whitespace-nowrap">{forint(EGYSZAZALEK.osszeg)}-ot</strong> ajánlott fel{' '}
                  <span className="whitespace-nowrap">1%-ából</span> a vasi autista gyermekek és családjaik támogatására.
                </p>
                <figcaption className="mt-2 text-sm text-blue-200">Forrás: NAV, {EGYSZAZALEK.kozzeteve}</figcaption>
              </figure>
              <Link
                href="/tamogatas"
                className="inline-flex items-center text-sm font-semibold text-blue-100 underline decoration-blue-400 underline-offset-4 hover:text-white transition-colors"
              >
                <span>Minden támogatási lehetőség megtekintése</span>
                <ArrowRight size={16} className="ml-1.5" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 sm:p-6 mt-10 text-slate-900">
            <h3 className="font-bold text-lg text-slate-900 border-b border-slate-100 pb-2 mb-4">
              PontMás Alapítvány Adatok
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <CopyButton
                textToCopy={FOUNDATION.taxNumber}
                label="Adószám (adó 1%)"
                sublabel="Kattintson az adószám vágólapra másolásához"
              />
              <CopyButton
                textToCopy={FOUNDATION.bankAccount}
                label={`Bankszámlaszám (${FOUNDATION.bankName})`}
                sublabel="Közvetlen banki átutaláshoz"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Kapcsolatfelvétel hívószó */}
      <CtaBand
        title="Kérdése van, vagy segítségre van szüksége?"
        text="Hívjon minket telefonon, vagy írjon nekünk közvetlenül üzenetet."
      >
        <Button href="/kapcsolat" variant="primary">
          Kapcsolatfelvétel
        </Button>
      </CtaBand>

    </div>
  );
}
