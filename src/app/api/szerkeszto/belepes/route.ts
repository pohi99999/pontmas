import { handleRedeem } from '@/lib/editorApi';
import { editorDeps } from '@/lib/editorServer';
import { editorEnabled, editorOffResponse } from '@/lib/editorSwitch';

// POST { token }: the "Belépés" button of the link page; sets the session cookie.
export async function POST(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleRedeem(request, await editorDeps());
}
