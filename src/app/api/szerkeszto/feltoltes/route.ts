import { handleUpload } from '@/lib/editorApi';
import { editorDeps } from '@/lib/editorServer';
import { editorEnabled, editorOffResponse } from '@/lib/editorSwitch';

// POST the image bytes as the body (the editor has already resized it); answers { url, width, height }.
export async function POST(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleUpload(request, await editorDeps());
}
