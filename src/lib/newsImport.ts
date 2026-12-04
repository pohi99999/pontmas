// One-time import of the two grant news of 2026-12-04 into the stored content (Marveen 10413, 10414).
//
// Why: the public pages show the stored content whenever the store holds one, and the one-time advent import
// (#70, 2026-12-01) saved the seed of that day into the until-then empty store. Since then a news item added
// to the seed by a reviewed pull request (#79: FOF2026 and SZÜLŐ2026) does not reach the site. This route puts
// those two items, as they are in the reviewed seed, at the top of the stored news, the way the editor would
// save them: the content validator, a history entry (the previous content stays restorable), revalidation.
//
// Guards, on every request:
// - the key: the request carries a 256-bit random key whose SHA-256 is below; the key itself is not in the
//   repository (a 0600 file on the developer machine);
// - the deadline: after NEWS_IMPORT_UNTIL (Budapest) the route answers 410, whatever the key;
// - add only: when either id is already among the stored news, nothing is written (409), so the editor's own
//   work stays as it is; the other stored news, programs and advent days are kept untouched;
// - nothing travels in the request: the items come from the reviewed seed, by id.
// The route is taken out again in a follow-up pull request.
import { budapestDate } from '../content/advent';
import { prepareSave } from '../content/save';
import { SEED_NEWS } from '../content/seed';
import type { NewsItem, SiteContent } from '../content/types';
import type { EditorDeps } from './editorApi';

/** SHA-256 (hex) of the one-time key. */
export const NEWS_IMPORT_KEY_SHA256 = '8298e2c27470a7a39727cc39fbe928994456505d0e091401efe0513c77cd97ad';
/** Last day (Budapest) on which the import works. */
export const NEWS_IMPORT_UNTIL = '2026-12-06';
export const NEWS_IMPORT_KEY_HEADER = 'x-news-import-key';
/** The items to add, newest first, as the seed has them. */
export const NEWS_IMPORT_IDS = ['fof2026-nyertes-palyazat', 'szulo2026-nyertes-palyazat'] as const;
/** Who saved, in the history: the developers, from the reviewed seed. */
export const NEWS_IMPORT_EDITOR = 'fejlesztői feltöltés: a két nyertes pályázat híre a seedből (Marveen 10413)';

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
const fail = (status: number, error: string, extra: Record<string, unknown> = {}) => json(status, { ok: false, error, ...extra });

async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant time for equal lengths; both sides are 64 hex characters here. */
function sameHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** The items, copied from the seed. */
export function importItems(seed: readonly NewsItem[] = SEED_NEWS): NewsItem[] {
  return NEWS_IMPORT_IDS.map((id) => {
    const item = seed.find((n) => n.id === id);
    if (!item) throw new Error(`not in the seed: ${id}`);
    return structuredClone(item);
  });
}

/** POST with the key header and no body. Answers { ok, added, summary } or { ok: false, error }. */
export async function handleNewsImport(
  req: Request,
  deps: Pick<EditorDeps, 'store' | 'now' | 'revalidate' | 'log'>,
  /** Only the tests pass another hash (of a key they make up); the route uses the constant. */
  keySha256: string = NEWS_IMPORT_KEY_SHA256,
): Promise<Response> {
  const { year, month, day } = budapestDate(deps.now());
  const today = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (today > NEWS_IMPORT_UNTIL) return fail(410, 'gone');
  const key = req.headers.get(NEWS_IMPORT_KEY_HEADER) ?? '';
  if (!key || !sameHex(await sha256Hex(key), keySha256)) return fail(401, 'unauthorized');
  const store = deps.store;
  if (!store) return fail(503, 'store_unavailable');

  let prev: SiteContent | null;
  try {
    prev = await store.read();
  } catch {
    return fail(502, 'store_unavailable');
  }
  // nothing stored: the pages show the seed, which already has both items
  if (!prev) return fail(409, 'store_empty');
  const there = NEWS_IMPORT_IDS.filter((id) => prev.news.some((n) => n.id === id));
  if (there.length) return fail(409, 'already_there', { ids: there });

  const now = deps.now();
  const next: SiteContent = { ...prev, news: [...importItems(), ...prev.news] };
  const prepared = prepareSave(prev, next, NEWS_IMPORT_EDITOR, now);
  if (!prepared.ok) return json(400, { ok: false, error: 'invalid', errors: prepared.errors });
  try {
    await store.write(prepared.content, NEWS_IMPORT_EDITOR, `Fejlesztői feltöltés: ${prepared.summary}`);
  } catch {
    return fail(502, 'store_unavailable');
  }
  deps.revalidate();
  deps.log(`[news-import] ${NEWS_IMPORT_IDS.join(', ')} a tárolt hírek elejére`);
  return json(200, { ok: true, added: [...NEWS_IMPORT_IDS], summary: prepared.summary });
}
