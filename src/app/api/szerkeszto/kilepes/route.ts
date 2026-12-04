import { handleLogout } from '@/lib/editorApi';
import { editorDeps } from '@/lib/editorServer';
import { editorEnabled, editorOffResponse } from '@/lib/editorSwitch';

export async function POST(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleLogout(request, await editorDeps());
}
