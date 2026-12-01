import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const ready = import.meta.env.PUBLIC_SITE_READY === 'true';
  const body = ready
    ? 'User-agent: *\nAllow: /\n\nSitemap: ' + new URL('/sitemap.xml', site).href + '\n'
    : 'User-agent: *\nAllow: /\n'; // Let crawlers see staging noindex directives.
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
