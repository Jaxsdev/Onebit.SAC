import type { APIRoute } from 'astro';
import { closeSession, sameOrigin } from '../../lib/security';

export const POST: APIRoute = ({ request, cookies, redirect }) => {
  if (!sameOrigin(request)) return new Response('Solicitud no permitida.', { status: 403 });
  closeSession(cookies);
  return redirect('/admin/login', 303);
};
