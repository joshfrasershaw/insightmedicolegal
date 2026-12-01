import type { APIRoute } from 'astro';
import { expertise } from '../data/site';

const routes = ['/', '/about', '/areas-of-expertise', '/instructions', '/contact',
  '/glasgow', '/edinburgh', ...expertise.map(item => '/' + item.slug),
  '/privacy-policy', '/cookie-policy', '/terms-of-engagement', '/accessibility'];

export const GET: APIRoute = ({ site }) => {
  const urls = import.meta.env.PUBLIC_SITE_READY === 'true' ? routes : [];
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(path => '  <url><loc>' + new URL(path, site).href + '</loc></url>').join('\n')
    + '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
