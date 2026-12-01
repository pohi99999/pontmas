"use client";

// The advent calendar's 24 windows (Edina 2026-12-01). It only shows what the server handed it: a window that is
// not open yet arrives without text and image (src/content/advent.ts), so there is nothing to reveal here.
// Phone first: 4 columns at 320 px, every window at least 44 px; an open window shows its picture and sentence
// in a native modal dialog (Escape and the close button close it, the focus returns to the window).
import { useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';
import type { AdventWindow } from '@/content/advent';

type OpenWindow = Extract<AdventWindow, { state: 'open' }>;

const tile = 'flex aspect-square w-full flex-col items-center justify-center rounded-2xl border text-center';

export default function AdventCalendar({ windows }: { windows: AdventWindow[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<OpenWindow | null>(null);

  function open(w: OpenWindow) {
    setShown(w);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <ol className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 lg:grid-cols-8" aria-label="Az adventi naptár ablakai">
        {windows.map((w) => (
          <li key={w.day} data-advent-nap={w.day} data-advent-allapot={w.state}>
            {w.state === 'open' ? (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => open(w)}
                className={`${tile} border-blue-700 bg-blue-700 text-white shadow-sm transition-colors hover:bg-blue-800 ${w.today ? 'ring-4 ring-amber-400 ring-offset-2' : ''}`}
              >
                <span aria-hidden="true" className="text-2xl font-black leading-none sm:text-3xl">{w.day}</span>
                <span aria-hidden="true" className="mt-1 text-[11px] font-bold leading-tight sm:text-xs">{w.today ? 'Mai ablak' : 'Megnyitás'}</span>
                <span className="sr-only">{`${w.day}. ablak megnyitása${w.today ? ' (mai ablak)' : ''}`}</span>
              </button>
            ) : w.state === 'soon' ? (
              <div className={`${tile} border-dashed border-blue-300 bg-blue-50 text-blue-900`}>
                <span aria-hidden="true" className="text-2xl font-black leading-none sm:text-3xl">{w.day}</span>
                <span aria-hidden="true" className="mt-1 text-[11px] font-bold leading-tight sm:text-xs">hamarosan</span>
                <span className="sr-only">{`${w.day}. ablak, hamarosan`}</span>
              </div>
            ) : (
              <div className={`${tile} border-slate-200 bg-slate-100 text-slate-700`}>
                <span aria-hidden="true" className="text-2xl font-black leading-none sm:text-3xl">{w.day}</span>
                <Lock className="mt-1 h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">{`${w.day}. ablak, még zárva`}</span>
              </div>
            )}
          </li>
        ))}
      </ol>

      <dialog
        ref={dialogRef}
        aria-labelledby="advent-ablak-cim"
        onClose={() => setShown(null)}
        onClick={(e) => {
          // a tap on the dark backdrop closes the window too
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/70"
      >
        {shown && (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 id="advent-ablak-cim" className="text-xl font-black text-blue-950">{shown.day}. ablak</h3>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-900 hover:bg-slate-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Bezárás</span>
              </button>
            </div>
            {/* A plain <img>, like the other content images: the editor already resized the file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shown.image.url}
              alt={shown.image.alt}
              width={shown.image.width}
              height={shown.image.height}
              decoding="async"
              className="h-auto max-h-[60vh] w-full rounded-2xl bg-slate-100 object-contain"
            />
            <p className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">{shown.text}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
