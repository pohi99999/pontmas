// The content the site showed before the editor existed, moved here verbatim from
// src/app/hirek/page.tsx and src/app/programok/page.tsx (only id, publishedAt and hidden are new).
// Items added since then by a reviewed pull request come first (newest first); the test lists them by id.
// The public pages show this whenever the store is empty, not configured or unreachable.
// tests/editor-content.test.mjs compares it with a copy of main's arrays.
import type { NewsItem, ProgramItem, SiteContent } from './types';

export const SEED_NEWS: NewsItem[] = [
    // Edina 2026-12-04 12:50 (Gmail 1a240e43a135f9c5, "Nyertes pályázatok FOF 2026": "Mehet ki a weboldalra.";
    // Marveen 10376, Péter GO Telegram 19878): her title and text verbatim (the e-mail's line wraps joined, her
    // paragraphs and the closing two lines kept); the bold parts and the picture she attached are in hirMegjelenes.ts.
    // She wrote that both applications won, but sent the text of this one only: the other is not on the site.
    {
      id: "fof2026-nyertes-palyazat",
      publishedAt: "2026-12-04",
      hidden: false,
      featured: true,
      badge: "Hír • Nyertes pályázat",
      title: "3 808 000 Ft támogatást nyert a PontMás Alapítvány",
      date: "2026. december 4.",
      location: "",
      speaker: "",
      description: "Örömmel osztjuk meg a hírt, hogy a PontMás Vas Megyei Autista Gyermekekért Alapítvány pályázata kedvező elbírálásban részesült a FOF2026 programban.\n\nAz „Autizmusspecifikus családtámogatás és időszakos otthoni felügyelet Vas megyében” című programunk megvalósítására 3 808 000 Ft támogatást nyertünk.\n\nA 2027 márciusától december végéig megvalósuló program célja, hogy az autista gyermekeket, fiatalokat és családjaikat a mindennapokban is használható, személyre szabott segítséggel támogassuk.\n\nA tervezett szolgáltatások között autizmusspecifikus családtámogatás, gyakorlati segítségnyújtás, valamint időszakos otthoni felügyelet is szerepel. Ez utóbbi különösen fontos lehet azoknak a családoknak, ahol a szülők számára már néhány óra tehermentesítés is valódi segítséget jelent.\n\nA következő hónapokban részletesen is bemutatjuk majd az induló szolgáltatásokat, az igénybevétel lehetőségeit és a jelentkezés módját.\n\nNagyon örülünk annak, hogy egy újabb lépéssel közelebb kerülhetünk ahhoz, hogy Vas megyében az autista emberek és családjaik számára több helyben elérhető, valódi szükségletekre épülő segítség legyen elérhető.\n\nElnyert támogatás: 3 808 000 Ft\nMegvalósítás időszaka: 2027. március 1. – december 31.",
      highlights: [],
      actionText: "",
      actionHref: "",
    },
    // Edina 2026-12-04 12:55 (Gmail 1a240e9206d2b2c0, "Másik nyertes pályázat"; Marveen 10380): her second winning
    // application, the same way as the one above: title and text verbatim (line wraps joined, paragraphs and the two
    // bold closing lines kept). Her signature (name, phone, address, tax number) is left out, as in the item above.
    {
      id: "szulo2026-nyertes-palyazat",
      publishedAt: "2026-12-04",
      hidden: false,
      featured: true,
      badge: "Hír • Nyertes pályázat",
      title: "700 000 Ft támogatást nyert a PontMás Alapítvány szülősegítő szolgáltatások elindítására",
      date: "2026. december 4.",
      location: "",
      speaker: "",
      description: "Újabb örömhírt oszthatunk meg: a PontMás Vas Megyei Autista Gyermekekért Alapítvány pályázata a SZÜLŐ2026 programban is kedvező elbírálásban részesült.\n\nA „Szülősegítő központ kialakítása és családtámogató szolgáltatások elindítása Szombathelyen” című programunk megvalósítására 700 000 Ft támogatást nyertünk.\n\nA 2027 áprilisától december végéig megvalósuló program célja, hogy a hozzánk forduló szülők ne maradjanak egyedül a diagnózis után, a mindennapi nehézségekben vagy egy-egy nehezebb élethelyzetben.\n\nA tervezett szolgáltatások keretében szeretnénk személyes fogadási lehetőséget biztosítani, segítséget nyújtani a családoknak a szolgáltatások, támogatások és szakemberek közötti eligazodásban, valamint pszichológus és gyógypedagógus bevonásával szakmai támogatást is elérhetővé tenni.\n\nFontos célunk az is, hogy a szülők számára ne csak információt, hanem valódi kapcsolódási és támogató lehetőséget teremtsünk.\n\nEz a támogatás egy fontos lépés afelé, hogy Szombathelyen egy olyan szülősegítő szolgáltatás épülhessen tovább, ahová kérdésekkel, bizonytalansággal vagy nehéz élethelyzetben is bizalommal lehet fordulni.\n\nElnyert támogatás: 700 000 Ft\nMegvalósítás időszaka: 2027. április 1. – december 31.\n\nA program részleteiről és az igénybe vehető szolgáltatásokról a későbbiekben folyamatosan tájékoztatást adunk.",
      highlights: [],
      actionText: "",
      actionHref: "",
    },
    // Edina 2026-11-26 (Marveen 9386, Péter 18477): her text verbatim (the e-mail's line wraps joined, her
    // paragraphs kept); the bold parts and the poster are in hirMegjelenes.ts. Her signature's phone number,
    // address and tax number are left out: they never go into the editable content (types.ts).
    {
      id: "sutivasar-2026-12-19",
      publishedAt: "2026-11-26",
      hidden: false,
      featured: true,
      badge: "Esemény • Jótékonysági sütivásár",
      title: "Jótékonysági sütivásár a Family Centerben – találkozzunk december 19-én!",
      date: "2026. december 19. (szombat) 10:00–16:00",
      location: "Family Center Szombathely, 9700 Szombathely, Varasd u. 1.",
      speaker: "",
      description: "Advent idején különösen sokat jelent minden apró segítség. December 19-én a PontMás Vas Megyei Autista Gyermekekért Alapítvány is ott lesz a Family Center Szombathely jótékonysági sütivásárán.\n\nA vásár 10:00 és 16:00 óra között várja az érdeklődőket a Family Center Szombathelyben, 9700 Szombathely, Varasd u. 1. alatt.\n\nAzok, akik süteménnyel támogatják az alapítványt és a helyszínre hozzák felajánlásukat, 9:00–9:30 között tudják átadni a süteményeket.\n\nA sütivásár bevételével közvetlenül a PontMás Alapítvány munkáját lehet támogatni, ezért minden egyes vásárlás segítség számunkra.\n\nNagyon köszönjük mindazoknak, akik süteményt ajánlottak fel, segítenek a szervezésben, vagy vásárlóként csatlakoznak hozzánk.\n\nTalálkozzunk december 19-én a Family Centerben!\n\nRumi Edina\nPontMás Vas Megyei Autista Gyermekekért Alapítvány",
      highlights: [],
      actionText: "",
      actionHref: "",
    },
    {
      id: "szuloklub-2024-10-26",
      publishedAt: "2024-10-26",
      hidden: false,
      featured: true,
      badge: "Kiemelt Esemény • Szülőklub",
      title: "Meghívó: Szülőklub – „Foglald el magad egy kicsit! Önálló szabadidős tevékenységek tervezése, tanítása”",
      date: "2024. október 26. (Szombat) 14:00 - 16:30",
      location: "9700 Szombathely, Sugár út 9. (PontMás Alapítvány Irodája)",
      speaker: "Bárdosi Emőke – Az Aranyhíd EGYMI szakirányos gyógypedagógusa",
      description: "A PontMás Vas Megyei Autista Gyermekekért Alapítvány szeretettel meghívja az érintett szülőket, hozzátartozókat és szakembereket soron következő szakmai szülőklub rendezvényére. A részvétel ingyenes, de regisztrációhoz kötött.",
      highlights: [
        "Gyakorlati módszerek az önálló otthoni szabadidő eltöltéséhez",
        "Vizuális napirendek és tevékenység-tervezők alkalmazása",
        "Kötetlen szülői tapasztalatcsere és tanácsadás",
      ],
      actionText: "Regisztráció a Szülőklubra",
      actionHref: "/kapcsolat?topic=szulo",
      googleFormHref: "https://forms.gle/1gBnMZHoTn3DuZ189",
    },
    {
      id: "csaladi-nap-2024-skanzen",
      publishedAt: "2024-09-28",
      hidden: false,
      featured: false,
      badge: "Közösségi Élet • Beszámoló",
      title: "Családi Nap 2024 a Vasi Skanzenben – Közösségépítés és Szülőklub a természetben",
      date: "2024. szeptember 28.",
      location: "Vasi Skanzen, Szombathely",
      speaker: "Temesi Patrícia pszichológus & Pohánka Edit kuratóriumi elnök",
      description: "Hagyományos őszi családi napunkon a változékony idő ellenére is nagyszerű hangulatban gyűltek össze a családok. A gyermekek gyógypedagógusok és asszisztensek segítségével agyagozhattak, körmöcskézhettek, fát ültethettek, nyúlkuglizhattak és akadálypályán vehettek részt, míg a szülőknek Temesi Patrícia pszichológus vezetett interaktív és feltöltő csapatépítő beszélgetést.",
      highlights: [
        "Gyógypedagógusok által felügyelt kreatív állomások",
        "Pszichológiai támogatás és tapasztalatcsere az iskolakezdésről",
        "Közös pizza-parti és kötetlen barátkozás",
      ],
      actionText: "Részletes beszámoló",
      actionHref: "/programok",
    },
    {
      id: "tovabbkepzes-2024",
      publishedAt: "2024-04-01",
      hidden: false,
      featured: false,
      badge: "Szakmai Fejlesztés • Támogatás",
      title: "Továbbképzés gyógypedagógusok és asszisztensek részére (Szombathely MJV támogatásával)",
      date: "2024. április - május",
      location: "Autizmus Alapítvány Képzési Központ",
      speaker: "13 szombathelyi pedagógus az Aranyhíd EGYMI, Micimackó Óvoda és Váci Mihály Ált. Iskolából",
      description: "Alapítványunk a Szombathely Megyei Jogú Város Önkormányzati Támogatási Rendszerén keresztül elnyert 800.000 Ft támogatás segítségével 100%-ban finanszírozta a helyi szakemberek akkreditált 30 órás alapozó és kommunikációs-szociális képzéseit.",
      highlights: [
        "11 fő végezte el az Autizmussal élő gyermekek célzott pedagógiai ellátása 30 órás képzést",
        "2 fő végezte el a Szociális és kommunikációs készségek fejlesztése kurzust",
        "A képzések teljes 715.000 Ft-os díját az alapítvány finanszírozta",
      ],
      actionText: "Pályázati dokumentumok",
      actionHref: "/dokumentumok",
    },
    {
      id: "onkentes-felhivas",
      publishedAt: "2024-01-01",
      hidden: false,
      featured: false,
      badge: "Önkéntesség • Felhívás",
      title: "Önkéntes segítőket és aktivistákat keresünk!",
      date: "Folyamatosan",
      location: "Szombathely és környéke",
      speaker: "PontMás Alapítvány Kuratóriuma",
      description: "Munkánk bővülésével és a növekvő igényekkel párhuzamosan elkötelezett önkénteseket keresünk rendezvényeink lebonyolításához, szülőklubok szervezéséhez, kommunikációhoz és adminisztrációhoz.",
      highlights: [
        "Rendezvényszervezés (Kék Séta, Családi Nap, Szülőklubok)",
        "Gyermekfelügyelet és segítői közreműködés programokon",
        "Közösségi média és szemléletformáló kampányok támogatása",
      ],
      actionText: "Jelentkezem önkéntesnek",
      actionHref: "/kapcsolat?topic=onkentes",
    },
];

export const SEED_PROGRAMS: ProgramItem[] = [
    {
      id: 'kek-seta',
      publishedAt: '2024-04-02',
      hidden: false,
      category: 'event',
      title: 'Autizmus Világnapi "Kék Séta"',
      date: 'Minden év április 2. körül',
      location: 'Szombathely Fő tér és belváros',
      badge: 'Kiemelt éves esemény',
      description: 'Hagyományos és nagyszabású figyelemfelhívó sétánk, amellyel az autizmussal élők társadalmi elfogadását, láthatóságát hirdetjük. Célunk az előítéletek lebontása és a helyi közösség összefogása.',
      highlights: ['Kék lufik és szalagok', 'Közös séta érintett családokkal', 'Szakmai és szülői felszólalások']
    },
    {
      id: 'nyari-taborok',
      publishedAt: '2024-07-01',
      hidden: false,
      category: 'camp',
      title: 'Képességfejlesztő Nyári Táborok',
      date: 'Július - Augusztus (évente több turnusban)',
      location: 'Vas vármegyei élményhelyszínek',
      badge: 'Fejlesztő tábor',
      description: 'Kifejezetten autizmussal élő gyermekek számára megálmodott táboraink kiszámítható, biztonságos és elfogadó közeget nyújtanak. Gyógypedagógusok és képzett asszisztensek felügyeletével biztosítunk játékos készségfejlesztést és igazi kikapcsolódást.',
      highlights: ['Alacsony gyermek-felnőtt arány', 'Egyéni szenzoros igényekhez igazított programok', 'Közösségi élmények']
    },
    {
      id: 'szuloklub',
      publishedAt: '2024-01-01',
      hidden: false,
      category: 'family',
      title: 'Szülőklub és Tapasztalatcsere',
      date: 'Havonta rendszeresen',
      location: 'Szombathely',
      badge: 'Sorstársi közösség',
      description: 'Biztonságos és támogató beszélgetőfórum az érintett szülők számára. Meghívott szakemberek, gyógypedagógusok és egymást segítő szülők segítségével vitatjuk meg a mindennapi kihívásokat, intézményi kérdéseket.',
      highlights: ['Ingyenes részvétel', 'Szakértői témák és kötetlen beszélgetések', 'Érzelmi és gyakorlati támasz']
    },
    {
      id: 'csaladi-napok',
      publishedAt: '2024-04-01',
      hidden: false,
      category: 'family',
      title: 'Autizmus-barát Családi Napok',
      date: 'Tavaszi és őszi időszakban',
      location: 'Szombathely és környéke',
      badge: 'Családi program',
      description: 'Olyan kötetlen szabadidős programok, ahol a testvérek, szülők és a spektrumon lévő gyermekek együtt tölthetnek el egy élménydús napot, anélkül, hogy a környezet ítélkezésétől kellene tartaniuk.',
      highlights: ['Nyugtató pihenősátrak', 'Kreatív és mozgásos játékok', 'Családi kapcsolatépítés']
    }
];

export const SEED_CONTENT: SiteContent = {
  version: 1,
  updatedAt: null,
  news: SEED_NEWS,
  programs: SEED_PROGRAMS,
};
