// The people of the foundation shown on /rolunk (Marveen 6921, 6928; Péter, Telegram 14680). The board can
// change, so this list is the one place to edit: name, role as the foundation states it, the source of the
// role, the portrait file. A person shows when `publikus` is true; without a portrait the card shows the
// initials in the same 4:5 frame (the other board members' photos come later from Edina).
export type CsapatTag = {
  nev: string;
  /** which block of /rolunk the card sits in: the board, or the foundation's staff */
  csoport: 'kuratorium' | 'munkatars';
  /** the role as the foundation states it; left out where the source gives none (the card shows only the name) */
  szerep?: string;
  /** where the role comes from */
  forras: string;
  /** /public path of the portrait (4:5, 480x600 webp, head and shoulders, the same framing for everyone) */
  foto?: string;
  publikus: boolean;
};

export const CSAPAT: readonly CsapatTag[] = [
  // The board, in the order of Edina's list (e-mail of 2026-12-04 11:50, Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok
  // névsora", Marveen 10357). It gives the names only, so only Edit, whose role has its own source, has a role line.
  // Edina asks the members for their photos; until then the cards show the initials.
  {
    nev: 'Pohánka Edit',
    csoport: 'kuratorium',
    // Edina 2026-11-13: Edit is no longer AOSZ vice-president, so that role was taken out (Péter 15449).
    szerep: 'A kuratórium elnöke',
    forras: 'src/app/rolunk/page.tsx ("A kuratórium elnöke Pohánka Edit"); Edina 2026-11-13-i levele',
    // Drive "2. Portrék" / Pohánka Edit.png, cropped (Péter 14680: may go up now)
    foto: '/csapat/pohanka-edit.webp',
    publikus: true,
  },
  {
    nev: 'Németh Krisztina',
    csoport: 'kuratorium',
    forras: 'Edina 2026-12-04 11:50-es levele (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora")',
    publikus: true,
  },
  {
    nev: 'Bárdosi Emőke',
    csoport: 'kuratorium',
    forras: 'Edina 2026-12-04 11:50-es levele (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora")',
    publikus: true,
  },
  {
    nev: 'Boros Zsanett',
    csoport: 'kuratorium',
    forras: 'Edina 2026-12-04 11:50-es levele (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora"); a fotó: Edina 2026-12-06 22:42-es levele (Gmail 1a24d85c459feb83)',
    // A 1080x2400 phone selfie with black bars top and bottom: a 1080x1350 crop from (0, 200), bars left out,
    // the whole head in with some air above. The source is narrow, so the face is a little larger than on Edit's card.
    foto: '/csapat/boros-zsanett.webp',
    publikus: true,
  },
  {
    nev: 'Farkas-Kovács Dóra',
    csoport: 'kuratorium',
    forras: 'Edina 2026-12-04 11:50-es levele (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora"); a fotó: Edina 2026-12-06 22:42-es levele (Gmail 1a24d85c459feb83)',
    // 2316x3088, plain wall: a 2084x2605 crop from (232, 0), the face centred, the whole head in.
    foto: '/csapat/farkas-kovacs-dora.webp',
    publikus: true,
  },
  {
    nev: 'Sarangné Vass Edina',
    csoport: 'kuratorium',
    forras: 'Edina 2026-12-04 11:50-es levele (Gmail 1a240ad42bcc7e5d, "Kuratóriumi tagok névsora")',
    publikus: true,
  },
  {
    nev: 'Rumi Edina',
    csoport: 'munkatars',
    szerep: 'Alapítványi munkatárs',
    forras: 'Edina 2026-11-08-i levele (Marveen 6928)',
    // 2026-11-13 Edina sent a new photo (1049x1500, plain wall; Péter 15449): a 928x1160 crop from (86, 180),
    // the face about as wide as on Edit's card, the whole head in with some air above.
    foto: '/csapat/rumi-edina.webp',
    publikus: true,
  },
];

/** The people the page shows: the published ones, with or without a portrait. */
export function lathatoCsapat(csapat: readonly CsapatTag[]): readonly CsapatTag[] {
  return csapat.filter((t) => t.publikus);
}

/** Initials for the card without a portrait: "Pohánka Edit" -> "PE". */
export function monogram(nev: string): string {
  return nev.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toLocaleUpperCase('hu')).join('');
}
