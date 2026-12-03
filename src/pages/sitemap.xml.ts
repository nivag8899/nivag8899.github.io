import type { APIRoute } from 'astro';

const ROUTES = ['/', '/projects', '/photography'];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://nivag8899.github.io');
  const urls = ROUTES.map((p) => `  <url><loc>${new URL(p, base).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
