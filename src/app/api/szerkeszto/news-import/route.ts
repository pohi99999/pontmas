import { handleNewsImport } from '@/lib/newsImport';
import { editorDeps } from '@/lib/editorServer';

// One-time import of the two grant news into the stored content (src/lib/newsImport.ts); removed again after use.
export async function POST(request: Request) {
  return handleNewsImport(request, await editorDeps());
}
