import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/security';
export async function currentApiUser(request: NextRequest) {
  const raw = request.cookies.get('skillloop_session')?.value;
  if (!raw) return null;
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(raw) }, include: { user: true } });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive || !session.user.emailVerifiedAt) return null;
  return { ...session.user, currentSessionHash: session.tokenHash };
}
