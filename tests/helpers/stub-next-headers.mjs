// next/headers outside a Next server: a request with no cookies and no headers, so an editor page can be rendered
// as a visitor who is not logged in sees it.
export const cookies = async () => ({ get: () => undefined, has: () => false, getAll: () => [] });
export const headers = async () => new Headers();
