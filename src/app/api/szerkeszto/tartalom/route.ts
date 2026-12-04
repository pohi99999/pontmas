import { handleContentGet, handleContentPut } from '@/lib/editorApi';
import { editorDeps } from '@/lib/editorServer';
import { editorEnabled, editorOffResponse } from '@/lib/editorSwitch';

// GET: the content and its history for the editor. PUT { base, content } or { base, restore }.
export async function GET(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleContentGet(request, await editorDeps());
}

export async function PUT(request: Request) {
  if (!editorEnabled()) return editorOffResponse();
  return handleContentPut(request, await editorDeps());
}
