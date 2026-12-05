import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { loginSchema } from '@/lib/validation';
import { assertSameOrigin, hashToken } from '@/lib/security';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { randomBytes } from 'node:crypto';

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 422 });
  const { email, password } = parsed.data;
  const ip = getClientIp(request);
  const [ipLimit, userLimit] = await Promise.all([rateLimit('login-ip', ip, 20, 15 * 60_000), rateLimit('login-email', email, 8, 15 * 60_000)]);
  if (!ipLimit.allowed || !userLimit.allowed) return NextResponse.json({ error: 'Too many login attempts. Wait a little and try again.' }, { status: 429 });
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? '$2a$12$BSHchqhP/hz51xgWDEt/xuxtw4J12UDP9TEUoxBt8yOpqb7NaF/je');
  if (!user || !valid) return NextResponse.json({ error: 'Email or password is incorrect.' }, { status: 401 });
  if (!user.emailVerifiedAt) return NextResponse.json({ error: 'Verify your email before signing in.', code: 'EMAIL_NOT_VERIFIED' }, { status: 403 });
  if (!user.isActive) return NextResponse.json({ error: 'This account is currently deactivated.' }, { status: 403 });
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + 14 * 86400000);
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId: user.id, expiresAt } });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, username: user.username, email: user.email, role: user.role } });
  response.cookies.set('skillloop_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt });
  return response;
}
