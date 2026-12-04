// next/navigation outside a Next server: the hooks the site uses, answering as on the home page
// with no query string, so a page that reads them (the contact form, the header) can be rendered.
export const useSearchParams = () => new URLSearchParams();
export const usePathname = () => '/';
export const useRouter = () => ({ push() {}, replace() {}, refresh() {}, back() {}, prefetch() {} });
// notFound() as Next has it: it throws, and the error carries Next's 404 digest.
export const notFound = () => {
  const e = new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  e.digest = 'NEXT_HTTP_ERROR_FALLBACK;404';
  throw e;
};
