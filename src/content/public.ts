// What the public pages show, as plain functions (no Next imports) so node:test can run them.
// Rule: the site never breaks because of the store. Empty, not configured, unreadable or invalid
// content all mean the seed.
import { SEED_CONTENT } from './seed';
import { BLOB_IMAGE_URL_RE, type ContentImage, type NewsItem, type ProgramItem, type SiteContent } from './types';
import { validateContent } from './validate';

export type ContentSource = 'store' | 'seed';

/** Valid stored content, or the seed. */
export function pickContent(raw: unknown): { content: SiteContent; source: ContentSource } {
  if (raw === null || raw === undefined) return { content: SEED_CONTENT, source: 'seed' };
  // lenient on the declaration: publicImage() below hides an undeclared image, and one such image
  // must never make the whole site fall back to the seed
  const v = validateContent(raw, { requireDeclaration: false });
  if (!v.ok) {
    console.warn('[tartalom] a tárolt tartalom hibás, a beépített tartalom jelenik meg');
    return { content: SEED_CONTENT, source: 'seed' };
  }
  return { content: v.value, source: 'store' };
}

/**
 * What the public pages show. It follows the editor's switch (src/lib/editorSwitch.ts):
 * - editor ON (Péter, Telegram 20161, 2026-12-07: Edina edits again): the content as picked, so what she saves in
 *   the editor is what the site shows; with no or invalid stored content, the seed (pickContent).
 * - editor OFF (Péter 19919, Marveen 10420, 2026-12-04): the news and the programs from the seed, which changes only
 *   through reviewed pull requests; the advent calendar from the store when it holds one, because the calendar's
 *   later windows must not be in the public repository before their day (#70).
 * The store is only read here.
 */
export function publicSiteContent(
  picked: { content: SiteContent; source: ContentSource },
  editorOn: boolean,
): { content: SiteContent; source: ContentSource } {
  if (editorOn) return picked;
  const advent = picked.source === 'store' ? picked.content.advent : SEED_CONTENT.advent;
  return { content: { ...SEED_CONTENT, ...(advent ? { advent } : {}) }, source: picked.source };
}

/** Runs the read and falls back to the seed on any error. */
export async function readContentSafely(read: () => Promise<unknown>): Promise<{ content: SiteContent; source: ContentSource }> {
  try {
    return pickContent(await read());
  } catch {
    console.warn('[tartalom] a tároló nem érhető el, a beépített tartalom jelenik meg');
    return { content: SEED_CONTENT, source: 'seed' };
  }
}

/**
 * Events that are over and get no new date (Edina 2026-11-13: the parent club of 2024-10-26). Whatever
 * the store says about them (featured, a registration link, the invitation's wording), they show among the
 * earlier items as a past event: no registration button or form, no invitation sentences. By id, not by
 * date: publishedAt is the publishing date, not the event's.
 * The past-tense text comes only from the 2024 report (point 3 and the poster printed in it, page 10):
 * "Az ősz folyamán két ilyen alkalomra került sor" + date, place, topic, speaker. Marveen 7374.
 * The cake sale of 2026-12-19 (Marveen 12987): only what Edina's own announcement says, in the past tense, with no
 * claim about how the day went (no amount, no visitor count). The date, the place and her poster stay on the card.
 */
const LEZARULT: ReadonlyMap<string, Pick<NewsItem, 'badge' | 'title' | 'description' | 'highlights'>> = new Map([
  ['szuloklub-2024-10-26', {
    badge: 'Lezárult esemény • Szülőklub',
    title: 'Szülőklub – „Foglald el magad egy kicsit! Önálló szabadidős tevékenységek tervezése, tanítása”',
    description: 'A 2024 őszén megtartott két szülőklub egyike, a PontMás Alapítvány irodájában (Szombathely, Sugár út 9.). Téma: „Foglald el magad egy kicsit! Önálló szabadidős tevékenységek tervezése, tanítása”. Előadó: Bárdosi Emőke, az Aranyhíd EGYMI szakirányos gyógypedagógusa.',
    highlights: [],
  }],
  ['sutivasar-2026-12-19', {
    badge: 'Lezárult esemény • Jótékonysági sütivásár',
    title: 'Jótékonysági sütivásár a Family Centerben',
    description: 'A PontMás Vas Megyei Autista Gyermekekért Alapítvány jótékonysági sütivására a Family Center Szombathelyben. A vásár bevétele az alapítvány munkáját támogatja.\n\nNagyon köszönjük mindazoknak, akik süteményt ajánlottak fel, segítettek a szervezésben, vagy vásárlóként csatlakoztak hozzánk.',
    highlights: [],
  }],
]);

export const LEZARULT_ESEMENYEK: ReadonlySet<string> = new Set(LEZARULT.keys());

/** A news item as the visitor sees it: an ended event loses the banner, its registration links and the
 *  invitation's sentences, and carries the "Lezárult esemény" badge. */
export function publicNews(item: NewsItem): NewsItem {
  const past = LEZARULT.get(item.id);
  if (!past) return item;
  return { ...item, ...past, featured: false, actionText: '', actionHref: '', googleFormHref: undefined };
}

/**
 * The banner item and the cards of /hirek. On main the banner was newsItems[0] and the cards
 * newsItems.slice(1); now the banner is the first visible featured item and the cards are every
 * other visible item, which is the same for the seed.
 */
export function splitNews(items: NewsItem[]): { featured: NewsItem | null; rest: NewsItem[] } {
  const visible = items.filter((n) => !n.hidden).map(publicNews);
  const featured = visible.find((n) => n.featured) ?? null;
  return { featured, rest: visible.filter((n) => n !== featured) };
}

/** How many featured items the home page's "Aktuális" block shows at most. */
export const HOME_NEWS_MAX = 3;

/**
 * The news items the home page shows (Edina 2026-11-30, Marveen 9739: "the next event or the latest news",
 * from the news list, never typed into the page): the visible featured items in list order, at most
 * HOME_NEWS_MAX, the first of them the /hirek banner item. Three since 2026-12-04 (Marveen 10376, 10380): the two
 * grant news came while the cake sale of 12-19 was still ahead, and all three should stay on the home page. An ended event is
 * never featured (publicNews). With no featured item: the newest visible item that is not an ended event.
 * Empty when there is nothing to show; the home page then shows no news block at all.
 */
export function homeNewsList(items: NewsItem[]): NewsItem[] {
  const { featured, rest } = splitNews(items);
  if (featured) return [featured, ...rest.filter((n) => n.featured)].slice(0, HOME_NEWS_MAX);
  const current = rest.filter((n) => !LEZARULT_ESEMENYEK.has(n.id));
  const newest = [...current].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  return newest ? [newest] : [];
}

/** The first item of homeNewsList(): the /hirek banner item when there is one. */
export function homeNews(items: NewsItem[]): NewsItem | null {
  return homeNewsList(items)[0] ?? null;
}

/** The first paragraph of a description, cut at a word boundary to at most `max` characters, with "…" when cut. */
export function newsExcerpt(text: string, max = 220): string {
  const first = (text.split(/\n[ \t]*\n+/).map((p) => p.trim()).find(Boolean) ?? '').replace(/\s+/g, ' ');
  if (first.length <= max) return first;
  const cut = first.slice(0, max + 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > 0 ? cut.slice(0, at) : first.slice(0, max)).replace(/[\s,;:–-]+$/, '')}…`;
}

/**
 * The contact form topic a program's "Érdeklődés" button opens (Edina 2026-11-30, Marveen 9739). A parent club
 * goes to the parent club topic, a camp to the camps, every other program (Kék Séta, family days, and whatever the
 * editor adds later) to events and family programs. Every value is one of TOPICS in src/lib/contact.ts.
 */
export function programTopic(program: Pick<ProgramItem, 'category' | 'title'>): 'szulo' | 'tabor' | 'rendezveny' {
  if (/szülőklub/i.test(program.title)) return 'szulo';
  if (program.category === 'camp') return 'tabor';
  return 'rendezveny';
}

export function visiblePrograms(items: ProgramItem[]): ProgramItem[] {
  return items.filter((p) => !p.hidden);
}

/** An image is shown only when it is from our store AND carries the child photo declaration. */
export function publicImage(image: ContentImage | undefined): ContentImage | null {
  if (!image || !image.childPhotoDeclaration) return null;
  if (!BLOB_IMAGE_URL_RE.test(image.url)) return null;
  return image;
}
