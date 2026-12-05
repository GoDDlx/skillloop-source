import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashToken } from '@/lib/security';
export async function GET(request: NextRequest) {
  const token = request.cookies.get('skillloop_session')?.value;
  if (!token) return NextResponse.json({ user: null }, { status: 401 });
  const session = await prisma.session.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: { select: { id: true, name: true, username: true, email: true, role: true, emailVerifiedAt: true, isActive: true } } } });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive || !session.user.emailVerifiedAt) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: session.user });
}
