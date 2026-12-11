import type { APIRoute } from 'astro';
import { storageAvailable } from '../lib/db';

export const GET: APIRoute = () => {
  try {
    storageAvailable();
    return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
