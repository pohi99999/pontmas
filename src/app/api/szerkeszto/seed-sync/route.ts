import { handleSeedSync } from '@/lib/seedSync';
import { editorDeps } from '@/lib/editorServer';

// One-time measurement (GET) and sync (POST) of the stored news and programs against the seed, before the editor is
// switched back on (src/lib/seedSync.ts). Keyed and time-boxed; it works with the editor off on purpose, because it
// has to run before the switch. Removed again after use.
export async function GET(request: Request) {
  return handleSeedSync(request, await editorDeps());
}

export async function POST(request: Request) {
  return handleSeedSync(request, await editorDeps());
}
