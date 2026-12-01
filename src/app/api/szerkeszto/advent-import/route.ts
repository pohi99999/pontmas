import { handleAdventImport } from '@/lib/adventImport';
import { editorDeps } from '@/lib/editorServer';

// One-time import of the advent days by the developers (src/lib/adventImport.ts); removed again after use.
export async function POST(request: Request) {
  return handleAdventImport(request, await editorDeps());
}
