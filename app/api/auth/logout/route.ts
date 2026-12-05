import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin, hashToken } from '@/lib/security';
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const token = request.cookies.get('skillloop_session')?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  const response = NextResponse.json({ message: 'Signed out.' });
  response.cookies.set('skillloop_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: new Date(0) });
  return response;
}
