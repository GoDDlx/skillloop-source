import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { prisma } from '@/lib/prisma';
const schema = z.object({ password: z.string().min(1).max(128), confirm: z.literal(true) });
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: 'Confirm account deactivation and provide your password.' }, { status: 422 });
  if (!await bcrypt.compare(parsed.data.password, user.passwordHash)) return NextResponse.json({ error: 'Password is incorrect.' }, { status: 403 });
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { isActive: false } }),
    prisma.session.deleteMany({ where: { userId: user.id } })
  ]);
  const response = NextResponse.json({ message: 'Your account has been deactivated.' });
  response.cookies.set('skillloop_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: new Date(0) });
  return response;
}
