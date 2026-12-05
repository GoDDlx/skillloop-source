import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/security';

export const SESSION_COOKIE = 'skillloop_session';
export const SESSION_DAYS = 14;
export async function createSession(userId: string) {
  const raw = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await prisma.session.create({ data: { userId, tokenHash: hashToken(raw), expiresAt } });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, raw, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt });
}
export async function destroySession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (raw) await prisma.session.deleteMany({ where: { tokenHash: hashToken(raw) } });
  jar.delete(SESSION_COOKIE);
}
export async function getCurrentUser() {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(raw) }, include: { user: { include: { profile: true } } } });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive || !session.user.emailVerifiedAt) return null;
  return session.user;
}
export async function requireUser() { const user = await getCurrentUser(); if (!user) redirect('/login'); return user; }
