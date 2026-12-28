// The foundation's New Year greeting (2026-12-28, Marveen 14554); when it is shown: src/content/newYear.ts.
// The words in the picture are too small on a phone, so they stand beside it as real text, and the picture's alt says
// only what is seen, not the words again. The picture is never cropped (it holds text). From 768 px it is beside the
// text and at most 560 px wide, and the room under the card is smaller than between the page's other parts, so the hero
// stays near the top. The card's two colours are in globals.css (.pm-ujev), the text's are the palette's.
export default function NewYearGreeting() {
  return (
    <section aria-labelledby="ujev-cim" className="container mx-auto -mb-10 px-4 pt-6 sm:px-6 md:-mb-20 md:pt-8 lg:px-8">
      <div className="pm-ujev grid items-center gap-x-10 gap-y-5 rounded-3xl border p-3 pb-7 md:grid-cols-2 md:p-4 xl:grid-cols-[560px_minmax(0,1fr)]">
        {/* On the first screen: loaded at once, in the size the window needs. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/ujev/koszonto-2027-1120.webp"
          srcSet="/ujev/koszonto-2027-640.webp 640w, /ujev/koszonto-2027-1120.webp 1120w, /ujev/koszonto-2027-1672.webp 1672w"
          sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 94vw"
          alt="Havas téli táj napkeltekor: gyertyás lámpás és egy fatábla a 2027-es évszámmal."
          width={1672}
          height={941}
          fetchPriority="high"
          decoding="async"
          className="h-auto w-full rounded-2xl"
        />
        <div className="min-w-0 px-2 sm:px-3 md:px-0 md:pr-6">
          <h2 id="ujev-cim" className="text-3xl leading-tight text-wrap! text-slate-900 lg:text-4xl xl:text-[2.75rem]">
            Boldog új esztendőt kívánunk!
          </h2>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-pretty text-slate-700 lg:mt-5 lg:text-xl lg:leading-relaxed">
            Legyen előttünk nyitott út, lelkünkben erő, közösségünkben összetartás, és mindennapjainkban jókedv és remény!
          </p>
        </div>
      </div>
    </section>
  );
}
