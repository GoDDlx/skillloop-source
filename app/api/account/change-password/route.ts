import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { prisma } from '@/lib/prisma';
const schema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(10).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/) });
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: 'New password must be at least 10 characters and include uppercase, lowercase, and a number.' }, { status: 422 });
  if (!await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)) return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 403 });
  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { userId: user.id, tokenHash: { not: user.currentSessionHash } } })
  ]);
  return NextResponse.json({ message: 'Password changed. Other active sessions have been signed out.' });
}
