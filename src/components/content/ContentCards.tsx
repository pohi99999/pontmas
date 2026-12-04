// The cards of /hirek and /programok. The public pages and the editor's preview both render these,
// so the preview shows exactly what will be live. The markup is the one the pages had on main;
// the only additions are the optional image and hiding a block whose field is empty.
import Link from 'next/link';
import { ArrowRight, Calendar, CheckCircle2, ExternalLink, GraduationCap, MapPin } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { newsExcerpt, programTopic, publicImage } from '@/content/public';
import { descriptionBlocks, HIR_KIEMELES, HIR_PLAKAT, type NewsPoster } from '@/content/hirMegjelenes';
import type { ContentImage, NewsItem, ProgramItem } from '@/content/types';

/** Shown only with the child photo declaration (publicImage); a draft image renders nothing. */
export function ContentImageView({ image, className = '' }: { image?: ContentImage; className?: string }) {
  const img = publicImage(image);
  if (!img) return null;
  return (
    // A plain <img> on purpose: the files are already resized in the editor, and next/image remote
    // optimisation would need extra configuration and cost.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={img.url}
      alt={img.alt}
      width={img.width}
      height={img.height}
      loading="lazy"
      decoding="async"
      className={`foto w-full aspect-[4/3] rounded-2xl bg-slate-100 object-cover ${className}`.trim()}
    />
  );
}

/**
 * The description: paragraphs at blank lines, line breaks kept, the author's bold parts (HIR_KIEMELES) in
 * <strong>. A text without newlines is the one <p> it always was.
 */
export function NewsDescription({ item, className }: { item: NewsItem; className: string }) {
  const blocks = descriptionBlocks(item.description, HIR_KIEMELES.get(item.id));
  return (
    <>
      {blocks.map((lines, pi) => (
        <p key={pi} className={className}>
          {lines.map((segs, li) => [
            li > 0 ? <br key={`br${li}`} /> : null,
            ...segs.map((s, si) => (s.bold ? <strong key={`${li}-${si}`} className="font-bold text-slate-900">{s.text}</strong> : s.text)),
          ])}
        </p>
      ))}
    </>
  );
}

/** A poster from the repository (HIR_PLAKAT): whole, never cropped, at its own aspect ratio. */
export function NewsPosterView({ poster, className = '' }: { poster: NewsPoster; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={poster.src}
      srcSet={`${poster.srcSmall} 560w, ${poster.src} ${poster.width}w`}
      sizes="(min-width: 768px) 40vw, 100vw"
      alt={poster.alt}
      width={poster.width}
      height={poster.height}
      loading="lazy"
      decoding="async"
      data-plakat
      className={`w-full h-auto rounded-2xl bg-white shadow-sm ${className}`.trim()}
    />
  );
}

/** The large banner of /hirek (on main: newsItems[0]). With a poster: the poster beside the text from 768 px,
 *  vertically centred on it (Péter 19899: a long text left the picture hanging at the top). */
export function NewsFeaturedCard({ item }: { item: NewsItem }) {
  const poster = HIR_PLAKAT.get(item.id);
  const body = <NewsFeaturedBody item={item} />;
  if (!poster) {
    return (
      <div className="rounded-[2.5rem] bg-blue-50 p-6 sm:p-8 md:p-12 space-y-6">
        <ContentImageView image={item.image} />
        {body}
      </div>
    );
  }
  return (
    <div className="rounded-[2.5rem] bg-blue-50 p-6 sm:p-8 md:p-12 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:items-center">
      <div className="mx-auto mb-6 max-w-[420px] md:mb-0 md:max-w-none">
        <NewsPosterView poster={poster} />
      </div>
      <div className="min-w-0 space-y-6">{body}</div>
    </div>
  );
}

function NewsFeaturedBody({ item }: { item: NewsItem }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Badge variant="info">
          {item.badge}
        </Badge>
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-800 bg-blue-100/80 px-3 py-1.5 rounded-full">
          <Calendar className="h-4 w-4" />
          <span>{item.date}</span>
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
        {item.title}
      </h2>

      {(item.location || item.speaker) && (
        <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-700 bg-white/80 p-5 rounded-2xl border border-blue-100">
          {item.location && (
            <div className="flex items-start gap-2.5">
              <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-slate-900">Helyszín:</span>
                <span>{item.location}</span>
              </div>
            </div>
          )}
          {item.speaker && (
            <div className="flex items-start gap-2.5">
              <GraduationCap className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-slate-900">Előadó:</span>
                <span>{item.speaker}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <NewsDescription item={item} className="text-base text-slate-700 leading-relaxed" />
      </div>

      {item.highlights.length > 0 && (
        <div className="space-y-2 border-t border-blue-100 pt-4">
          <h3 className="font-bold text-slate-900 text-sm">Főbb témák és program:</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {item.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(item.actionHref || item.googleFormHref) && (
        <div className="flex flex-wrap items-center gap-4 pt-4">
          {item.actionHref && (
            <Button
              href={item.actionHref}
              variant="primary"
              size="lg"
              className="bg-blue-700 hover:bg-blue-800"
            >
              {item.actionText}
            </Button>
          )}
          {item.googleFormHref && (
            <a
              href={item.googleFormHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900 px-4 py-2.5 rounded-xl border border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <span>Google-űrlap megnyitása</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      )}
    </>
  );
}

/** One card of "További híreink és beszámolóink" (on main: newsItems.slice(1)). */
export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article
      className="min-w-0 flex flex-col justify-between rounded-[2rem] border border-slate-200 bg-white p-7"
    >
      <div className="space-y-4">
        {HIR_PLAKAT.get(item.id) ? (
          <NewsPosterView poster={HIR_PLAKAT.get(item.id)!} className="mx-auto max-w-[420px]" />
        ) : publicImage(item.image) ? (
          <ContentImageView image={item.image} />
        ) : (
          // No photo (Péter 15566, Lumen's proposal 3): a calm band in the brand's blue with the logo's still
          // spheres, so a card without a picture does not open with a wall of text. Decorative only.
          <div data-kartya-sav aria-hidden="true" className="pm-kartya-sav relative -mx-7 -mt-7 mb-6 h-20 overflow-hidden rounded-t-[calc(2rem-1px)]">
            <span className="lufi" style={{ width: 46, height: 46, right: 32, top: 17 }} />
            <span className="lufi" style={{ width: 16, height: 16, right: 88, top: 14 }} />
            <span className="lufi" style={{ width: 10, height: 10, right: 92, top: 46 }} />
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            {item.badge}
          </span>
          <span className="text-xs text-slate-600">
            {item.date}
          </span>
        </div>

        {/* Hyphenation only on phones, where a long word ("tevékenységek") in a narrow card could push the page
            sideways; from 768 px the card is wide enough, and the lines are balanced instead of split words. */}
        <h3 className="display text-2xl text-slate-900 leading-snug break-words max-md:hyphens-auto md:text-balance">
          {item.title}
        </h3>

        <NewsDescription item={item} className="text-sm text-slate-600 leading-relaxed" />

        {item.highlights.length > 0 && (
          <div className="border-t border-slate-100 pt-3 space-y-2">
            {item.highlights.map((h, hIdx) => (
              <div key={hIdx} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {item.actionHref && (
        <div className="pt-6 mt-4 border-t border-slate-100">
          <Link
            href={item.actionHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <span>{item.actionText}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </article>
  );
}

/**
 * The home page's "Aktuális" card (Edina 2026-11-30, Marveen 9739): the item homeNews() picks from the news list,
 * short: badge, date, title, place, the first paragraph cut to a few lines, and a link to the whole item on
 * /hirek. With a poster, a small copy of it beside the text from 640 px.
 */
export function HomeNewsCard({ item }: { item: NewsItem }) {
  const poster = HIR_PLAKAT.get(item.id);
  return (
    <article data-fooldal-hir className="rounded-[2rem] border border-blue-100 bg-blue-50 p-6 sm:p-8 sm:flex sm:items-start sm:gap-8">
      {poster && (
        <div className="hidden sm:block flex-none w-40">
          <NewsPosterView poster={poster} />
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="info">{item.badge}</Badge>
          {item.date && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{item.date}</span>
            </span>
          )}
        </div>
        <h3 className="display text-2xl text-slate-900 leading-snug break-words max-md:hyphens-auto md:text-balance">{item.title}</h3>
        {item.location && (
          <p className="flex items-start gap-2 text-sm text-slate-700">
            <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{item.location}</span>
          </p>
        )}
        <p className="text-sm text-slate-600 leading-relaxed">{newsExcerpt(item.description)}</p>
        <Link
          href="/hirek"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 transition-colors"
        >
          <span>Részletek a Hírek oldalon</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

/** One card of the program list on /programok. */
export function ProgramCard({ program }: { program: ProgramItem }) {
  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden md:flex">
      {publicImage(program.image) && (
        <div className="flex-none md:w-5/12">
          <ContentImageView image={program.image} className="!rounded-none md:h-full md:!aspect-auto" />
        </div>
      )}
      <div className="min-w-0 flex-1 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 mb-2 inline-block">
            {program.badge}
          </span>
          <h2 className="text-3xl text-slate-900">
            {program.title}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <Calendar size={14} className="text-blue-600" />
            <span>{program.date}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <MapPin size={14} className="text-slate-400" />
            <span>{program.location}</span>
          </div>
        </div>
      </div>

      <p className="text-slate-600 text-base leading-relaxed">
        {program.description}
      </p>

      {program.highlights.length > 0 && (
        <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Főbb jellemzők:</span>
          <ul className="grid sm:grid-cols-3 gap-2">
            {program.highlights.map((h, i) => (
              <li key={i} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end pt-2">
        {/* opens the contact form on this program's topic (Edina 2026-11-30) */}
        <Button href={`/kapcsolat?topic=${programTopic(program)}`} variant="ghost" size="sm" rightIcon={<ArrowRight size={14} />}>
          Érdeklődés és részletek
        </Button>
      </div>
      </div>
    </div>
  );
}
