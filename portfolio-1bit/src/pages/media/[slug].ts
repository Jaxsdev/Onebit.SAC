import type { APIRoute } from 'astro';
import { projectImage } from '../../lib/db';
import { signedIn } from '../../lib/security';

export const GET: APIRoute = ({ params, cookies }) => {
  const record = projectImage(params.slug || '', signedIn(cookies));
  if (!record) return new Response('Imagen no encontrada.', { status: 404 });
  return new Response(Buffer.from(record.image), { headers: {
    'Content-Type': record.type,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': record.state === 'published' ? 'public, max-age=0, must-revalidate' : 'private, no-store',
  } });
};
