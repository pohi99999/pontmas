// The content editor's main switch (Péter, Telegram 19919, via Marveen 10416 and 10420): Edina does not use the
// editor, she sends updates by e-mail, so the editor is off unless EDITOR_ENABLED is set to exactly "1" in the
// environment. Off means: /szerkeszto, its login page and every /api/szerkeszto/* route answer 404, as if they
// did not exist. To turn it back on: set EDITOR_ENABLED=1 for Production in Vercel and redeploy; nothing else
// changes (the store, the editor's code and its tests stay as they were), EXCEPT the privacy notice: its section
// on the editors (login link, session cookie, login brake, draft, change notice) was taken out while the editor is
// off (Péter 19927), so it has to be put back first (git history of src/app/adatkezeles/page.tsx, section
// "5. A weboldal szerkesztői"), with the Resend row's editor mails. tests/legal.test.mjs fails until then.
//
// The public pages do not depend on this switch: their news and programs come from the seed either way, and the
// advent calendar from the store (src/content/public.ts publicSiteContent).

export const EDITOR_SWITCH_ENV = 'EDITOR_ENABLED';

export function editorEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env[EDITOR_SWITCH_ENV]?.trim() === '1';
}

/** The answer of an editor API route while the editor is off: a plain 404, nothing about why. */
export function editorOffResponse(): Response {
  return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
