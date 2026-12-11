import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { publicOrigin } from './public-origin';

const cookieName = 'onebit_session';
const sessionAge = 8 * 60 * 60;

export function configured() {
  return (process.env.ADMIN_PASSWORD?.length || 0) >= 12 && (process.env.SESSION_SECRET?.length || 0) >= 32;
}

function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

function signature(payload: string) {
  return createHmac('sha256', process.env.SESSION_SECRET || '')
    .update(payload).update(digest(process.env.ADMIN_PASSWORD || '')).digest('hex');
}

export function correctPassword(value: string) {
  return configured() && timingSafeEqual(digest(value), digest(process.env.ADMIN_PASSWORD || ''));
}

export function signedIn(cookies: AstroCookies) {
  const token = cookies.get(cookieName)?.value;
  if (!configured() || !token || !/^\d{9,12}\.[a-f0-9]{24}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expiry, nonce, signed] = token.split('.');
  return Number(expiry) > Date.now() / 1000 &&
    timingSafeEqual(Buffer.from(signed, 'hex'), Buffer.from(signature(`${expiry}.${nonce}`), 'hex'));
}

export function openSession(cookies: AstroCookies, secure: boolean) {
  const expiry = Math.floor(Date.now() / 1000) + sessionAge;
  const payload = `${expiry}.${randomBytes(12).toString('hex')}`;
  cookies.set(cookieName, `${payload}.${signature(payload)}`, { path: '/', httpOnly: true, maxAge: sessionAge, sameSite: 'strict', secure });
}
export function closeSession(cookies: AstroCookies) {
  cookies.delete(cookieName, { path: '/' });
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return origin !== null && origin === (publicOrigin() || new URL(request.url).origin);
}

export async function formWithin(request: Request, limit: number) {
  const type = request.headers.get('content-type') || '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(;|$)/i.test(type)) throw new Error('El formato del formulario es inválido.');
  const declared = Number(request.headers.get('content-length'));
  if (declared > limit || !request.body) throw new Error('El formulario supera el tamaño permitido.');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new Error('El formulario supera el tamaño permitido.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(Buffer.concat(chunks), { headers: { 'content-type': type } }).formData();
}

const limits = new Map<string, { count: number; until: number }>();
export function canAttempt(key: string, maximum: number, windowMs: number) {
  const now = Date.now();
  if (limits.size > 1000) {
    for (const [entry, info] of limits) if (info.until <= now) limits.delete(entry);
    if (limits.size > 1000 && !limits.has(key)) return false;
  }
  const last = limits.get(key);
  const current = !last || last.until <= now ? { count: 0, until: now + windowMs } : last;
  limits.set(key, current);
  if (current.count >= maximum) return false;
  current.count++;
  return true;
}
