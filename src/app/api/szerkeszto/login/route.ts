import { handleLogin } from '@/lib/editorApi';
import { editorDeps } from '@/lib/editorServer';
import { editorEnabled, editorOffResponse } from '@/lib/editorSwitch';

// POST { email }: mails a login link if the address is allowed; the same answer either way.
export async function POST(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleLogin(request, await editorDeps());
}
