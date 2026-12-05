import { NextRequest, NextResponse } from 'next/server';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { prisma } from '@/lib/prisma';
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  const response = NextResponse.json({ message: 'All sessions have been signed out.' });
  response.cookies.set('skillloop_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: new Date(0) });
  return response;
}
