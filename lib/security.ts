import { createHmac, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export function newOpaqueToken() { return randomBytes(32).toString('base64url'); }
export function hashToken(token: string) {
  if (process.env.NODE_ENV === 'production' && !process.env.AUTH_SECRET) throw new Error('AUTH_SECRET must be set in production.');
  return createHmac('sha256', process.env.AUTH_SECRET || 'skillloop-local-development-token-pepper').update(token).digest('hex');
}
export function safeEqualString(a: string, b: string) { return a.length === b.length && Buffer.from(a).equals(Buffer.from(b)); }
export function jsonError(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // non-browser clients may omit Origin; cookie SameSite remains enforced
  try {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    const proto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? request.nextUrl.protocol.replace(':', '');
    return Boolean(host) && new URL(origin).origin === `${proto}://${host}`;
  } catch { return false; }
}
