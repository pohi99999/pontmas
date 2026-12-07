// One-time measurement and sync of the stored news and programs against the reviewed seed, before the editor is
// switched back on (Péter, Telegram 20161, 2026-12-07; Marveen 10804).
//
// Why: since #82 (2026-12-04) the public pages show the seed's news and programs, whatever the store holds. With the
// editor back on they show the store's (src/content/public.ts publicSiteContent). If the store differs from the seed
// (it was saved from the seed of 2026-12-01 by the advent import, #70, and got the two grant news on 12-04, #80;
// the seed changed after that, e.g. #84), switching on would change the live pages. So, before switching on:
// - GET  measures: per list, the ids missing from the store, the ids only in the store, the ids whose fields differ
//   (with the field names), and whether the order differs; plus a digest of the stored news and programs.
// - POST {"expect": "<digest from the GET>"} makes the stored news and programs exactly the seed's, so the site
//   shows after the switch what it shows today. The advent calendar and everything else stored is kept. It is
//   saved the way the editor saves (validator, history copy: the previous content stays restorable, revalidation).
//   It writes only when the store still has the digest that was measured (409 otherwise), never an empty store
//   (the pages show the seed then anyway), and never when there is nothing to change.
//
// Guards, on every request: the key (a 256-bit random key whose SHA-256 is below; the key itself is in a 0600 file
// on the developer machine, not in the repository) and the deadline (410 after SEED_SYNC_UNTIL, Budapest). It works
// whether the editor is on or off, because it has to run before the switch. Nothing of the content travels in the
// request. The route is taken out again in a follow-up pull request, as #74 and #81 did.
import { budapestDate } from '../content/advent';
import { prepareSave } from '../content/save';
import { SEED_CONTENT } from '../content/seed';
import type { SiteContent } from '../content/types';
import type { EditorDeps } from './editorApi';

/** SHA-256 (hex) of the one-time key. */
export const SEED_SYNC_KEY_SHA256 = '73eae32e6deb066facd8412aec9ead71f7b47c40f2bbd290efbe9127ed91248e';
/** Last day (Budapest) on which the route works. */
export const SEED_SYNC_UNTIL = '2026-12-13';
export const SEED_SYNC_KEY_HEADER = 'x-seed-sync-key';
/** Who saved, in the history. */
export const SEED_SYNC_EDITOR = 'fejlesztői szinkron: a hírek és programok a seedből, a szerkesztő visszakapcsolása előtt (Marveen 10804)';

type Item = { id: string; title?: string };
export type ListReport = {
  seedCount: number;
  storeCount: number;
  /** in the seed, not in the store: these would disappear from the live pages */
  missingFromStore: { id: string; title: string }[];
  /** in the store, not in the seed: these would appear on the live pages */
  onlyInStore: { id: string; title: string }[];
  /** in both, with these fields different */
  changed: { id: string; fields: string[] }[];
  /** the shared ids are in a different order */
  orderDiffers: boolean;
};
export type SyncReport = { equal: boolean; news: ListReport; programs: ListReport };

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

/** JSON with the object keys sorted, so the same content always gives the same text. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

function compareList(seed: readonly Item[], store: readonly Item[]): ListReport {
  const s = new Map(seed.map((x) => [x.id, x]));
  const t = new Map(store.map((x) => [x.id, x]));
  const label = (x: Item) => ({ id: x.id, title: x.title ?? '' });
  const changed: ListReport['changed'] = [];
  for (const [id, a] of s) {
    const b = t.get(id);
    if (!b) continue;
    const ra = a as Record<string, unknown>, rb = b as Record<string, unknown>;
    const fields = [...new Set([...Object.keys(ra), ...Object.keys(rb)])]
      .filter((k) => canonical(ra[k]) !== canonical(rb[k]))
      .sort();
    if (fields.length) changed.push({ id, fields });
  }
  const sharedSeed = seed.filter((x) => t.has(x.id)).map((x) => x.id);
  const sharedStore = store.filter((x) => s.has(x.id)).map((x) => x.id);
  return {
    seedCount: seed.length,
    storeCount: store.length,
    missingFromStore: seed.filter((x) => !t.has(x.id)).map(label),
    onlyInStore: store.filter((x) => !s.has(x.id)).map(label),
    changed,
    orderDiffers: sharedSeed.join('\n') !== sharedStore.join('\n'),
  };
}

/** The stored news and programs against the seed's. */
export function compareWithSeed(stored: SiteContent, seed: SiteContent = SEED_CONTENT): SyncReport {
  const news = compareList(seed.news, stored.news);
  const programs = compareList(seed.programs, stored.programs);
  const same = (r: ListReport) => !r.missingFromStore.length && !r.onlyInStore.length && !r.changed.length && !r.orderDiffers;
  return { equal: same(news) && same(programs), news, programs };
}

/** What the POST must quote: the digest of the stored news and programs as they were measured. */
export async function storedDigest(stored: SiteContent): Promise<string> {
  return sha256Hex(canonical({ news: stored.news, programs: stored.programs }));
}

/** GET measures, POST {"expect": digest} syncs. Answers JSON. */
export async function handleSeedSync(
  req: Request,
  deps: Pick<EditorDeps, 'store' | 'now' | 'revalidate' | 'log'>,
  /** Only the tests pass another hash (of a key they make up) or another seed; the route uses the constants. */
  keySha256: string = SEED_SYNC_KEY_SHA256,
  seed: SiteContent = SEED_CONTENT,
): Promise<Response> {
  const { year, month, day } = budapestDate(deps.now());
  const today = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (today > SEED_SYNC_UNTIL) return fail(410, 'gone');
  const key = req.headers.get(SEED_SYNC_KEY_HEADER) ?? '';
  if (!key || !sameHex(await sha256Hex(key), keySha256)) return fail(401, 'unauthorized');
  if (req.method !== 'GET' && req.method !== 'POST') return fail(405, 'method_not_allowed');
  const store = deps.store;
  if (!store) return fail(503, 'store_unavailable');

  let prev: SiteContent | null;
  try {
    prev = await store.read();
  } catch {
    return fail(502, 'store_unavailable');
  }
  // nothing stored: the pages show the seed whether the editor is on or off
  if (!prev) return req.method === 'GET' ? json(200, { ok: true, storeEmpty: true, equal: true }) : fail(409, 'store_empty');

  const report = compareWithSeed(prev, seed);
  const digest = await storedDigest(prev);
  if (req.method === 'GET') return json(200, { ok: true, storeEmpty: false, ...report, digest });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, 'bad_body');
  }
  const expect = (body as { expect?: unknown } | null)?.expect;
  if (typeof expect !== 'string' || !sameHex(expect, digest)) return fail(409, 'changed_since_measured', { digest });
  if (report.equal) return fail(409, 'already_equal');

  const next: SiteContent = { ...prev, news: structuredClone(seed.news), programs: structuredClone(seed.programs) };
  const now = deps.now();
  const prepared = prepareSave(prev, next, SEED_SYNC_EDITOR, now);
  if (!prepared.ok) return json(400, { ok: false, error: 'invalid', errors: prepared.errors });
  try {
    await store.write(prepared.content, SEED_SYNC_EDITOR, `Fejlesztői szinkron: ${prepared.summary}`);
  } catch {
    return fail(502, 'store_unavailable');
  }
  deps.revalidate();
  deps.log('[seed-sync] a tárolt hírek és programok a seed szerint');
  return json(200, { ok: true, synced: report, summary: prepared.summary });
}
