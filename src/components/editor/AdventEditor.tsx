"use client";

// The advent calendar in the editor (Edina 2026-12-01: "nap kiválasztása, kép, mondat, mentés"). One day at a
// time: pick the day, tick the declaration, choose the picture, write the sentence, save. A day opens on the
// home page only on its own date and only when it has both a picture and a sentence (src/content/advent.ts);
// the list says which days are ready.
import { useId, useState } from 'react';
import { adventDayStatus } from '@/content/advent';
import {
  ADVENT_DAYS,
  CHILD_PHOTO_DECLARATION_TEXT,
  DECLARATION_HEADER,
  LIMITS,
  type AdventCalendar,
  type AdventDay,
  type ContentImage,
} from '@/content/types';
import { MAX_BYTES, resizeForUpload } from './imageResize';

const btn = 'min-h-11 rounded-xl px-4 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = `${btn} bg-blue-700 text-white hover:bg-blue-800`;
const btnSecondary = `${btn} border border-slate-300 bg-white text-slate-900 hover:bg-slate-50`;
const btnDanger = `${btn} border border-red-300 bg-white text-red-800 hover:bg-red-50`;
const inputCls = 'block min-h-11 w-full rounded-xl border border-slate-300 px-3 text-base';

export const STATUS_TEXT: Record<ReturnType<typeof adventDayStatus>, string> = {
  kesz: 'kész, a napján kinyílik',
  'nincs-kep': 'hiányzik a kép',
  'nincs-mondat': 'hiányzik a mondat',
  ures: 'üres',
};

const UPLOAD_ERROR: Record<string, string> = {
  too_large: 'A kép túl nagy (legfeljebb 5 MB lehet).',
  not_an_image: 'Ez a fájl nem JPEG, PNG vagy WebP kép.',
  unreadable: 'A képet nem sikerült beolvasni.',
  too_big_dimensions: 'A kép mérete túl nagy.',
  declaration_required: 'A kép feltöltéséhez előbb be kell jelölni a gyermekfotó-nyilatkozatot.',
  has_metadata: 'A kép rejtett adatokat (például helyadatot) tartalmaz. Kérjük, töltse fel újra a szerkesztőn keresztül.',
  rate_limited: 'Túl sok kérés érkezett. Kérjük, próbálja újra később.',
  unauthorized: 'A belépése lejárt. Kérjük, lépjen be újra.',
  store_unavailable: 'A tároló most nem érhető el. Kérjük, próbálja újra később.',
};

export const defaultAlt = (day: number) => `Adventi naptár, ${day}. ablak képe`;

/** The calendar with one day replaced; a day with neither sentence nor picture is taken out of the list. */
export function withAdventDay(advent: AdventCalendar | undefined, entry: AdventDay): AdventCalendar {
  const days = (advent?.days ?? []).filter((d) => d.day !== entry.day);
  if (entry.text.trim() || entry.image) days.push(entry);
  // a calendar is switched on when it is first created: Edina fills it to be seen
  return { enabled: advent?.enabled ?? true, days: days.sort((a, b) => a.day - b.day) };
}

export default function AdventEditor({ advent, editor, busy, canSave, onSave, onMessage }: {
  advent: AdventCalendar | undefined;
  editor: string;
  busy: boolean;
  canSave: boolean;
  onSave: (advent: AdventCalendar, okText: string) => Promise<boolean>;
  onMessage: (m: { kind: 'ok' | 'error'; text: string } | null) => void;
}) {
  const [day, setDay] = useState(1);
  const stored = advent?.days.find((d) => d.day === day);
  const [draft, setDraft] = useState<AdventDay>(stored ?? { day, text: '' });
  const [ticked, setTicked] = useState(!!stored?.image);
  const [uploading, setUploading] = useState(false);
  const selectId = useId();
  const textId = useId();
  const altId = useId();
  const enabled = advent?.enabled ?? true;
  const changed = JSON.stringify(draft) !== JSON.stringify(stored ?? { day, text: '' });

  function pick(n: number) {
    const s = advent?.days.find((d) => d.day === n);
    setDay(n);
    setDraft(s ? JSON.parse(JSON.stringify(s)) : { day: n, text: '' });
    setTicked(!!s?.image);
    onMessage(null);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!ticked) {
      onMessage({ kind: 'error', text: UPLOAD_ERROR.declaration_required });
      return;
    }
    setUploading(true);
    onMessage(null);
    try {
      const { blob, width, height } = await resizeForUpload(file);
      if (blob.size > MAX_BYTES) {
        onMessage({ kind: 'error', text: UPLOAD_ERROR.too_large });
        return;
      }
      const res = await fetch('/api/szerkeszto/feltoltes', { method: 'POST', headers: { 'Content-Type': 'image/jpeg', [DECLARATION_HEADER]: '1' }, body: blob });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok) {
        onMessage({ kind: 'error', text: UPLOAD_ERROR[body?.error] ?? 'A kép feltöltése nem sikerült.' });
        return;
      }
      // who and when is written again by the server when the content is saved
      const image: ContentImage = {
        url: body.url, alt: draft.image?.alt || defaultAlt(day), width: body.width ?? width, height: body.height ?? height,
        childPhotoDeclaration: { declaredBy: editor, at: new Date().toISOString() },
      };
      setDraft((d) => ({ ...d, image }));
    } catch {
      onMessage({ kind: 'error', text: 'A képet nem sikerült feldolgozni vagy feltölteni.' });
    } finally {
      setUploading(false);
    }
  }

  async function saveDay() {
    const entry: AdventDay = { day, text: draft.text.trim(), ...(draft.image ? { image: { ...draft.image, alt: draft.image.alt.trim() || defaultAlt(day) } } : {}) };
    const ok = await onSave(withAdventDay(advent, entry), `A(z) ${day}. nap mentve.`);
    if (ok) setDraft(entry);
  }

  async function clearDay() {
    if (!window.confirm(`Biztosan kiüríti a(z) ${day}. napot? A kép és a mondat törlődik.`)) return;
    const ok = await onSave(withAdventDay(advent, { day, text: '' }), `A(z) ${day}. nap kiürítve.`);
    if (ok) {
      setDraft({ day, text: '' });
      setTicked(false);
    }
  }

  async function toggle(on: boolean) {
    await onSave({ enabled: on, days: advent?.days ?? [] }, on ? 'Az adventi naptár látszik a honlapon.' : 'Az adventi naptár nem látszik a honlapon.');
  }

  const status = adventDayStatus(draft);

  return (
    <div className="space-y-5">
      <label className="flex min-h-11 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-base text-slate-900">
        <input type="checkbox" className="mt-0.5 h-6 w-6 flex-shrink-0" checked={enabled} disabled={busy || !canSave || !advent}
          onChange={(e) => void toggle(e.target.checked)} />
        <span>
          <span className="font-bold">A naptár látszik a honlapon</span>
          <span className="block text-sm text-slate-700">
            December 1. és január 6. között, a főoldalon. Minden ablak a saját napján nyílik ki (budapesti idő szerint), és csak
            akkor, ha van képe és mondata.{!advent && ' Az első mentett nappal együtt kapcsol be.'}
          </span>
        </span>
      </label>

      <div className="space-y-1">
        <label htmlFor={selectId} className="block text-sm font-bold text-slate-900">Melyik nap?</label>
        <select id={selectId} value={day} onChange={(e) => pick(Number(e.target.value))} disabled={busy || uploading} className={inputCls}>
          {Array.from({ length: ADVENT_DAYS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}. nap ({STATUS_TEXT[adventDayStatus(advent?.days.find((d) => d.day === n))]})</option>
          ))}
        </select>
      </div>

      <fieldset className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-slate-900">A(z) {day}. nap képe</legend>
        <label className="flex items-start gap-3 text-base text-slate-900">
          <input type="checkbox" className="mt-1 h-6 w-6 flex-shrink-0" checked={ticked || !!draft.image} disabled={!!draft.image || uploading}
            onChange={(e) => setTicked(e.target.checked)} />
          <span>{CHILD_PHOTO_DECLARATION_TEXT}</span>
        </label>
        {!draft.image && (
          <label className="block">
            <span className="sr-only">Kép kiválasztása</span>
            <input type="file" accept="image/*" disabled={uploading || !ticked || busy} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }}
              className="block min-h-11 w-full text-base file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-blue-700 file:px-4 file:font-bold file:text-white disabled:opacity-50" />
          </label>
        )}
        {uploading && <p role="status" className="text-sm text-slate-700">Feltöltés folyamatban...</p>}
        {draft.image && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draft.image.url} alt="" width={draft.image.width} height={draft.image.height} className="h-auto max-h-60 w-auto rounded-xl border border-slate-200" />
            <div className="space-y-1">
              <label htmlFor={altId} className="block text-sm font-bold text-slate-900">A kép rövid leírása (látássérült látogatóknak, nem kötelező)</label>
              <input id={altId} value={draft.image.alt} maxLength={LIMITS.alt} onChange={(e) => setDraft((d) => ({ ...d, image: { ...d.image!, alt: e.target.value } }))} className={inputCls} />
            </div>
            <button type="button" className={btnDanger} disabled={busy} onClick={() => { setDraft((d) => ({ day: d.day, text: d.text })); setTicked(false); }}>Kép eltávolítása</button>
          </div>
        )}
      </fieldset>

      <div className="space-y-1">
        <label htmlFor={textId} className="block text-sm font-bold text-slate-900">A(z) {day}. nap mondata</label>
        <textarea id={textId} value={draft.text} maxLength={LIMITS.adventText} rows={3}
          onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value.replace(/[\r\n]+/g, ' ') }))} className={`${inputCls} py-2`} />
        <span className="block text-right text-xs text-slate-600">{draft.text.length} / {LIMITS.adventText} karakter</span>
      </div>

      <p className={`rounded-xl p-3 text-sm ${status === 'kesz' ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`} role="status">
        {status === 'kesz'
          ? `Kész: a(z) ${day}. ablak a saját napján kinyílik (ha az már elmúlt, most is nyitva van).`
          : `Ez a nap még ${STATUS_TEXT[status]}: a honlapon zárva marad, "hamarosan" felirattal.`}
      </p>

      <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-slate-200 bg-slate-50 py-3">
        <button type="button" className={`${btnPrimary} col-span-2 min-h-14 text-lg`} disabled={!canSave || busy || uploading || !changed} onClick={() => void saveDay()}>
          {busy ? 'Mentés...' : `A(z) ${day}. nap mentése`}
        </button>
        <button type="button" className={btnSecondary} disabled={busy || !changed} onClick={() => pick(day)}>Mégse</button>
        <button type="button" className={btnDanger} disabled={busy || !canSave || !stored} onClick={() => void clearDay()}>Nap kiürítése</button>
      </div>
    </div>
  );
}
