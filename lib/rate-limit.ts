import { createHash } from 'node:crypto';
import { prisma } from '@/lib/prisma';
/** Persistent fixed-window limiter. Key material is hashed before storing it. */
export async function rateLimit(scope: string, identity: string, limit: number, windowMs: number) {
  const key = createHash('sha256').update(`${scope}:${identity}`).digest('hex');
  const now = new Date();
  const current = await prisma.authRateLimit.findUnique({ where: { key } });
  if (!current || current.resetAt <= now) {
    await prisma.authRateLimit.upsert({ where: { key }, create: { key, count: 1, resetAt: new Date(now.getTime() + windowMs) }, update: { count: 1, resetAt: new Date(now.getTime() + windowMs) } });
    return { allowed: true, retryAfter: 0 };
  }
  if (current.count >= limit) return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt.getTime() - now.getTime()) / 1000)) };
  await prisma.authRateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  return { allowed: true, retryAfter: 0 };
}
export function getClientIp(request: Request) { return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'; }
