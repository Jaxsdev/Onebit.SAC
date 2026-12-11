import type { APIRoute } from 'astro';
import { publicOrigin } from '../lib/public-origin';

export const GET: APIRoute = () => {
  const origin = publicOrigin();
  const body = origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=UTF-8' } });
};
