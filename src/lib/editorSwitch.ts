// The content editor's main switch (Péter, Telegram 19919, via Marveen 10416 and 10420): Edina does not use the
// editor, she sends updates by e-mail, so the editor is off unless EDITOR_ENABLED is set to exactly "1" in the
// environment. Off means: /szerkeszto, its login page and every /api/szerkeszto/* route answer 404, as if they
// did not exist (the one exception is the one-time, keyed /api/szerkeszto/seed-sync, src/lib/seedSync.ts).
//
// 2026-12-07 (Péter, Telegram 20161, Marveen 10804): Edina wants to edit again, so the switch goes back on. The
// privacy notice has its section on the editors again (src/app/adatkezeles/page.tsx, "5. A weboldal szerkesztői").
// The public pages follow the switch (src/content/public.ts publicSiteContent): ON, the news and programs come from
// the store (what Edina saves is what the site shows); OFF, from the seed, as between 2026-12-04 and 12-07. The
// advent calendar comes from the store either way. The order of the switch-over: deploy this, measure the store
// against the seed with GET /api/szerkeszto/seed-sync and sync it if it differs, then set EDITOR_ENABLED=1 for
// Production in Vercel and redeploy (the pages are built with the switch's value).

export const EDITOR_SWITCH_ENV = 'EDITOR_ENABLED';

export function editorEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env[EDITOR_SWITCH_ENV]?.trim() === '1';
}

/** The answer of an editor API route while the editor is off: a plain 404, nothing about why. */
export function editorOffResponse(): Response {
  return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
