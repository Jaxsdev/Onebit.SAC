import type { APIRoute } from 'astro';
import { publicProjects } from '../lib/db';
import { publicOrigin } from '../lib/public-origin';

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = () => {
  const origin = publicOrigin();
  if (!origin) return new Response(null, { status: 404 });
  const paths = ['/', '/proyectos', '/contacto', ...publicProjects().map((item) => `/proyectos/${item.slug}`)];
  const urls = paths.map((path) => `<url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=UTF-8', 'Cache-Control': 'public, max-age=300' },
  });
};
