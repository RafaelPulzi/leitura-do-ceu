// Cloudflare Pages Function — root locale redirect.
//
// Intercepts GET / and 302-redirects to /pt/ or /en/ based on the browser's
// Accept-Language header. See docs/adr/0005-url-and-i18n-routing.md.
//
// This file matches ONLY the root path "/". All other paths are served by
// Astro's static output (dist/) without any function involvement.

export const onRequestGet: PagesFunction = async ({ request }) => {
  const url = new URL(request.url);

  const header = request.headers.get('accept-language') ?? '';
  const first = header.split(',')[0]?.trim().toLowerCase() ?? '';
  const prefersEnglish = first.startsWith('en');

  const target = new URL(prefersEnglish ? '/en/' : '/pt/', url.origin);
  return Response.redirect(target.toString(), 302);
};
