"use client";

// The advent calendar's 24 windows (Edina 2026-12-01). It only shows what the server handed it: a window that is
// not open yet arrives without text and image (src/content/advent.ts), so there is nothing to reveal here.
// Phone first: 4 columns at 320 px, every window at least 44 px; an open window shows its picture and sentence
// in a native modal dialog (Escape and the close button close it, the focus returns to the window).
// The look (Lumen 12-01, Péter 19413, Marveen 9924): Edina's advent pictures, pine green, cream and gold, the
// numbers in the site's own serif (Fraunces, self-hosted); a closed window is a gift box with a gold ribbon, an open
// one cream paper, today's a warm gold edge. Still, no blinking: the classes live in globals.css (pm-advent-*), where
// the soft mode and high contrast tone them down.
import { useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';
import type { AdventWindow } from '@/content/advent';

type OpenWindow = Extract<AdventWindow, { state: 'open' }>;

const tile = 'pm-ablak flex aspect-square w-full flex-col items-center justify-center text-center';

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
                className={`${tile} ${w.today ? 'pm-ablak--ma' : 'pm-ablak--nyitott'}`}
              >
                <span aria-hidden="true" className="pm-ablak__szam pm-ablak__szam--nagy">{w.day}</span>
                <span aria-hidden="true" className="pm-ablak__felirat">{w.today ? 'Mai ablak' : 'Megnyitás'}</span>
                <span className="sr-only">{`${w.day}. ablak megnyitása${w.today ? ' (mai ablak)' : ''}`}</span>
              </button>
            ) : w.state === 'soon' ? (
              <div className={`${tile} pm-ablak--hamarosan`}>
                <span aria-hidden="true" className="pm-ablak__szam pm-ablak__szam--nagy">{w.day}</span>
                <span aria-hidden="true" className="pm-ablak__felirat">hamarosan</span>
                <span className="sr-only">{`${w.day}. ablak, hamarosan`}</span>
              </div>
            ) : (
              <div className={`${tile} pm-ablak--zart`}>
                <span aria-hidden="true" className="pm-ablak__szam pm-ablak__szam--kor">{w.day}</span>
                <Lock className="pm-ablak__lakat" aria-hidden="true" />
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
        className="pm-advent-dialog m-auto w-[calc(100%-2rem)] max-w-lg p-0"
      >
        {shown && (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 id="advent-ablak-cim" className="pm-advent-dialog__cim">
                <span aria-hidden="true" className="pm-ablak__szam pm-ablak__szam--kor">{shown.day}</span>
                <span>{shown.day}. ablak</span>
              </h3>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="pm-advent-dialog__zar inline-flex min-h-11 min-w-11 items-center justify-center rounded-full"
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
              className="h-auto max-h-[60vh] w-full rounded-2xl object-contain"
            />
            <p className="pm-advent-dialog__mondat">{shown.text}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
