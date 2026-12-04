import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AccessibilityToolbar from "@/components/ui/AccessibilityToolbar";
import ReadingRuler from "@/components/ui/ReadingRuler";
import { SensoryProvider } from "@/context/SensoryContext";
import { jsonLdScript } from "@/lib/jsonLd";
import { THEME_SCRIPT } from "@/lib/theme";
import { MOZGAS_SCRIPT } from "@/lib/mozgas";
import MozgasKapu from "@/components/ui/MozgasKapu";
import { foundationJsonLd } from "@/lib/foundation";
import { DEFAULT_DESCRIPTION, DEFAULT_SHARE_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin", "latin-ext"] });
// The heading font: one static weight, subset to Hungarian in one small file (fonts/README.txt). The variable
// Google file cost about 1.5 s of mobile LCP (measured). display: optional: a slow first visit stays on the
// fallback, and the big titles never jump.
// The generated fallback face is metric-matched to a SERIF (review 2026-11-10): with next/font's default
// (Arial) a slow first visit showed the titles in a sans face, so the page lost its character exactly then.
const fraunces = localFont({
  src: "./fonts/fraunces-500-hu.woff2",
  weight: "500",
  display: "optional",
  variable: "--font-display",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

// The advent window's caption (Péter 19437/19440, Marveen 9940): a festive italic for the one line under the picture.
// next/font hosts the file with the site (no outside request) and, with preload off, the browser fetches it only when
// that line is drawn, that is when a window is opened: the page itself does not wait for it. Péter chose Cormorant
// Garamond italic (19443) over a handwriting face; latin-ext carries the Hungarian ő and ű.
const adventCaption = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: "500", style: "italic", display: "swap", preload: false, variable: "--font-advent", fallback: ["Georgia", "serif"] });

// No canonical and no og:url here: a page would inherit them, and every page that forgot its own would name the
// root as its address (six did, until 2026-11-18). Each page states its own through src/lib/site.ts, and
// tests/site.test.mjs fails for a page that does not.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Google Search Console ownership of the https://pontmas.hu/ URL-prefix property (HTML-tag method, 2026-12-04).
  verification: { google: 'Su_PejEsVV-7ywVbFgYR56PvMuo5W1eyr3R0fbJPg1E' },
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_SHARE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "hu_HU",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = foundationJsonLd(SITE_URL);

  return (
    // suppressHydrationWarning: THEME_SCRIPT adds the "dark" class before React hydrates (by design)
    <html lang="hu" className={`scroll-smooth ${fraunces.variable} ${adventCaption.variable}`} suppressHydrationWarning>
      <head>
        {/* The page has its own dark theme: browsers then do not darken it on their own (review 2026-11-10) */}
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Motion only when allowed; decided before the first paint (src/lib/mozgas.ts) */}
        <script dangerouslySetInnerHTML={{ __html: MOZGAS_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
        />
      </head>
      <body className={`${inter.className} flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased`}>
        <SensoryProvider>
          {/* First stop for keyboard users: past the header straight to the page content */}
          <a
            href="#tartalom"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-blue-700 focus:shadow-lg"
          >
            Ugrás a tartalomra
          </a>
          <ReadingRuler />
          <Header />
          <main id="tartalom" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
          <AccessibilityToolbar />
          <MozgasKapu />
          <Footer />
        </SensoryProvider>
      </body>
    </html>
  );
}
