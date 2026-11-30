// The foundation's fixed facts, in one place (card c017f163, 2026-11-10). Before this file the tax
// number, the bank account, the address and the phone were typed into eleven files; a change had to
// find every copy. Every page, the footer, the JSON-LD and (later) the chat's knowledge read them
// from here, and tests/foundation.test.mjs fails if a copy of a number reappears anywhere else.
//
// Source of each value: the foundation's own data as published on the site before this change
// (README "Jogi és Támogatási Adatok"); the bank name and the contact phone from Rumi Edina's answer
// of 2026-11-03 (card 92c278ae). These are changed only through a reviewed pull request: the editor
// (/szerkeszto) has no field for them, on purpose (src/content/types.ts).

export const FOUNDATION = {
  /** The registered name. */
  name: 'PontMás Vas Megyei Autista Gyermekekért Alapítvány',
  shortName: 'PontMás Alapítvány',
  /** Adószám, also the beneficiary number of the 1% offer. */
  taxNumber: '18654996-1-18',
  /** Nyilvántartási szám. */
  registrationNumber: '18-01-0000323',
  /** The court that keeps the register, and the case number on its extract (Edina 2026-11-30, Marveen 9739). */
  registryCourt: 'Szombathelyi Törvényszék',
  registryCaseNumber: '1800/Pk.60043/2015',
  /** Where requests about personal data go: Edina 2026-11-30 ("A pontmas2024@gmailre írhatnak"), Marveen 9741.
   *  Shown on the privacy notice only; tests/contact-data.test.mjs keeps it off every other page. */
  privacyEmail: 'pontmas2024@gmail.com',
  bankName: 'Erste Bank',
  bankAccount: '11600006-00000000-75701521',
  address: {
    postalCode: '9700',
    city: 'Szombathely',
    street: 'Váci M. utca 12. 3./15.',
    country: 'HU',
  },
  contactPerson: 'Rumi Edina',
  /** The foundation's own address, live since 2026-11-30 15:04 (ImprovMX forwards it to the foundation's Gmail;
   *  Marveen 9748: test mail DELIVERED). Shown on /kapcsolat and in the footer. */
  email: 'info@pontmas.hu',
  /** As shown on the page. Edina 2026-11-30: the Google business profile and her signature carry this number too. */
  phone: '+36 20 969 8715',
  /** The foundation's public Facebook page (Edina 2026-11-30, Marveen 9739); the closed group is a separate link. */
  facebookPage: 'https://www.facebook.com/profile.php?id=61596841852254',
} as const;

/** "9700 Szombathely, Váci M. utca 12. 3./15." */
export const ADDRESS_LINE = `${FOUNDATION.address.postalCode} ${FOUNDATION.address.city}, ${FOUNDATION.address.street}`;

/** "mailto:info@pontmas.hu" */
export const EMAIL_HREF = `mailto:${FOUNDATION.email}`;

/** "tel:+36209698715": the shown number without spaces. */
export const PHONE_HREF = `tel:${FOUNDATION.phone.replace(/\s+/g, '')}`;

/** The schema.org NGO block of the root layout. `url` is the site's own address (src/lib/site.ts SITE_URL). */
export function foundationJsonLd(url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: FOUNDATION.name,
    url,
    telephone: FOUNDATION.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: FOUNDATION.address.street,
      addressLocality: FOUNDATION.address.city,
      postalCode: FOUNDATION.address.postalCode,
      addressCountry: FOUNDATION.address.country,
    },
  };
}
