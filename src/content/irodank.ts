// /irodank: the office, in Edina's words (her mail "Elmaradt anyagok", 2026-11-13 16:12; Péter, Telegram 15487).
// The text runs from "AZ AOSZ Info-pont…" to the phone number, word for word. The two hearts after the first
// sentence are left out (the site uses no emoji); the phone comes from src/lib/foundation.ts, the one place
// for it, shown in the same format as everywhere else on the site.
// Hours: Tuesday and Friday 9-13. Her 11-13 text had Friday 9-12; her mail of 2026-11-17 11:56 confirms Friday
// 9-13 too, so the poster and her mail now agree and the hours follow them. Whether the poster itself goes on the
// page is not decided. E-mail: info@pontmas.hu (live since 2026-11-30, Marveen 9748) is shown under the phone since
// Edina asked for it on 2026-12-06 22:42 (Gmail 1a24d85c459feb83: "Kikerülhet már az irodánk elérhetőségeinkhez").

import { FOUNDATION } from '@/lib/foundation';

export const IRODA_CIM = 'Szombathely, Sugár út 9. 3. emelet';

// The route link under the address (Edina 2026-11-17 13:51, Péter 16703). A Google Maps search for the foundation's
// registered name and the street address; on 2026-11-17 it opened the foundation's verified Google profile directly
// ("PontMás Vas Megyei Autista Gyermekekért Alapítvány", Alapítvány, Szombathely, Sugár út 9-3. emelet, 9700).
// A link only, no embedded map: an iframe would load Google's cookies and tracking on our page.
export const IRODA_TERKEP_URL = `https://www.google.com/maps/search/?${new URLSearchParams({
  api: '1',
  query: `${FOUNDATION.name} Szombathely Sugár út 9`,
})}`;
export const IRODA_TERKEP_SZOVEG = 'Útvonal a Google Térképen';

export const IRODANK = {
  bevezeto: 'AZ AOSZ Info-pont a régi formájában és névvel szeptembertől már nem elérhető, de nem hagyunk magatokra benneteket!',
  hely: 'A régi helyünkön (Szombathely, Sugár út 9. 3. emelet) ismét van személyes ügyfélfogadás, Rumi Edina várja a családokat a személyes megkeresésekkel.',
  bovites: 'Szeretnénk bővíteni szolgáltatásainkat, erről hamarosan be is fogunk számolni.',
  fogadasCim: 'Ügyfélfogadás:',
  fogadas: [
    { nap: 'Kedd', ido: '9.00-13.00' },
    { nap: 'Péntek', ido: '9.00-13.00' },
  ],
  egyeztetes: 'Telefonos egyeztetés alapján természetesen más időpontot is tudunk találni!',
  elerhetosegCim: 'Elérhetőségünk:',
} as const;
