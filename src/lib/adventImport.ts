// One-time import of the advent calendar's first days (Péter Telegram 19405, Marveen 9912): the days Edina
// already sent are put on the site without the editor, by the developers, written with the server's own
// store tokens, so no token leaves Vercel. The repository is public, so the pictures and sentences of the
// later days are NOT in it: they arrive in the requests, one day per request.
//
// Guards, all of them on every request:
// - the key: the request carries a 256-bit random key whose SHA-256 is below; the key itself is not in the
//   repository (a 0600 file on the developer machine), so knowing this file does not open the door;
// - the deadline: after ADVENT_IMPORT_UNTIL (Budapest) the route answers 410, whatever the key;
// - add only: a day that already has a sentence or a picture is never overwritten (409), so Edina's own
//   work in the editor stays as it is;
// - the same checks as the editor: the image check of the upload route (format, size, no metadata), the
//   content validator, the declaration stamp, the history entry and the cache revalidation. No notification
//   mail is sent.
// The route is taken out again in a follow-up pull request.
import { budapestDate } from '../content/advent';
import { prepareSave } from '../content/save';
import { SEED_CONTENT } from '../content/seed';
import { ADVENT_DAYS, type AdventDay, type SiteContent } from '../content/types';
import type { EditorDeps } from './editorApi';
import { checkImage, MAX_UPLOAD_BYTES } from './imageCheck';

/** SHA-256 (hex) of the one-time key. */
export const ADVENT_IMPORT_KEY_SHA256 = '8c32f4aa14a7af077cec212573f52fa429cbedca13b1b45528b04bce25de81bb';
/** Last day (Budapest) on which the import works. */
export const ADVENT_IMPORT_UNTIL = '2026-12-03';
export const ADVENT_IMPORT_KEY_HEADER = 'x-advent-import-key';
/** Who made the declaration: the developers' upload of Edina's drawings, on which there is no child. */
export const ADVENT_IMPORT_DECLARED_BY = 'fejlesztői feltöltés: Edina grafikája, gyermek nincs rajta (Marveen 9912)';

const MAX_BODY_BYTES = Math.ceil(MAX_UPLOAD_BYTES * 1.4) + 4096;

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

function base64Bytes(v: string): Uint8Array | null {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(v)) return null;
  try {
    return Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

/**
 * POST { day, text, alt, image } (image: the JPEG, PNG or WebP bytes in base64) with the key header.
 * Answers { ok, day, url, summary } or { ok: false, error }.
 */
export async function handleAdventImport(
  req: Request,
  deps: Pick<EditorDeps, 'store' | 'now' | 'revalidate' | 'log'>,
  /** Only the tests pass another hash (of a key they make up); the route uses the constant. */
  keySha256: string = ADVENT_IMPORT_KEY_SHA256,
): Promise<Response> {
  const { year, month, day: d } = budapestDate(deps.now());
  const today = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  if (today > ADVENT_IMPORT_UNTIL) return fail(410, 'gone');
  const key = req.headers.get(ADVENT_IMPORT_KEY_HEADER) ?? '';
  if (!key || !sameHex(await sha256Hex(key), keySha256)) return fail(401, 'unauthorized');
  const store = deps.store;
  if (!store) return fail(503, 'store_unavailable');

  if (Number(req.headers.get('content-length') ?? '0') > MAX_BODY_BYTES) return fail(413, 'too_large');
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return fail(413, 'too_large');
  let body: { day?: unknown; text?: unknown; alt?: unknown; image?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return fail(400, 'invalid:json');
  }
  const day = body.day;
  if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > ADVENT_DAYS) return fail(400, 'invalid:day');
  if (typeof body.text !== 'string' || !body.text.trim()) return fail(400, 'invalid:text');
  if (typeof body.alt !== 'string' || !body.alt.trim()) return fail(400, 'invalid:alt');
  const bytes = typeof body.image === 'string' ? base64Bytes(body.image) : null;
  if (!bytes) return fail(400, 'invalid:image');
  const check = checkImage(bytes);
  if (!check.ok) return fail(check.status, check.error);

  let prev: SiteContent | null;
  try {
    prev = await store.read();
  } catch {
    return fail(502, 'store_unavailable');
  }
  const base = prev ?? SEED_CONTENT;
  const existing = base.advent?.days.find((x) => x.day === day);
  if (existing && (existing.text.trim() || existing.image)) return fail(409, 'day_taken');

  // the text and the alt are validated with the whole content below, BEFORE the image is stored
  const now = deps.now();
  const placeholder = 'https://placeholder.public.blob.vercel-storage.com/media/aaaaaaaaaaaaaaaaaaaaaaaa.jpg';
  const draft = (url: string): SiteContent => {
    const entry: AdventDay = {
      day,
      text: body.text as string,
      image: {
        url, alt: body.alt as string, width: check.width, height: check.height,
        childPhotoDeclaration: { declaredBy: ADVENT_IMPORT_DECLARED_BY, at: now.toISOString() },
      },
    };
    const days = [...(base.advent?.days ?? []).filter((x) => x.day !== day), entry].sort((a, b) => a.day - b.day);
    return { ...base, advent: { enabled: true, days } };
  };
  const trial = prepareSave(base, draft(placeholder), ADVENT_IMPORT_DECLARED_BY, now);
  if (!trial.ok) return json(400, { ok: false, error: 'invalid', errors: trial.errors });

  let file;
  try {
    file = await store.putFile(bytes, check.kind.ext, check.kind.contentType);
  } catch {
    return fail(502, 'store_unavailable');
  }
  const prepared = prepareSave(base, draft(file.url), ADVENT_IMPORT_DECLARED_BY, now);
  if (!prepared.ok) {
    await store.deleteFile(file.url).catch(() => undefined);
    return json(400, { ok: false, error: 'invalid', errors: prepared.errors });
  }
  try {
    await store.write(prepared.content, ADVENT_IMPORT_DECLARED_BY, `Fejlesztői feltöltés: ${prepared.summary}`);
  } catch {
    await store.deleteFile(file.url).catch(() => undefined);
    return fail(502, 'store_unavailable');
  }
  deps.revalidate();
  deps.log(`[advent-import] ${day}. nap feltöltve`);
  return json(200, { ok: true, day, url: file.url, summary: prepared.summary });
}
