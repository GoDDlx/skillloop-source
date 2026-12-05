import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { appUrl, sendEmail } from '@/lib/email';
import { hashToken, newOpaqueToken, assertSameOrigin } from '@/lib/security';
import { registerSchema } from '@/lib/validation';
import { getClientIp, rateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const limit = await rateLimit('register', getClientIp(request), 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the form fields.' }, { status: 422 });
  const { name, username, email, password } = parsed.data;
  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username: { equals: username, mode: 'insensitive' } }] }, select: { email: true, username: true } });
  if (existing) return NextResponse.json({ error: existing.email === email ? 'An account with that email already exists.' : 'That username is already taken.' }, { status: 409 });
  const passwordHash = await bcrypt.hash(password, 12);
  const rawToken = newOpaqueToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  try {
    const user = await prisma.user.create({ data: { name, username, email, passwordHash, profile: { create: {} }, verificationTokens: { create: { tokenHash: hashToken(rawToken), expiresAt } } }, select: { id: true, name: true, email: true } });
    const link = `${appUrl()}/api/auth/verify?token=${encodeURIComponent(rawToken)}`;
    try { await sendEmail({ to: user.email, subject: 'Verify your SkillLoop account', title: 'Welcome to SkillLoop', body: `Hi ${user.name}, verify your email to activate your learning account. This link expires in 24 hours.`, actionLabel: 'Verify email', actionUrl: link }); }
    catch (error) { console.error('Verification email delivery failed:', error); return NextResponse.json({ message: 'Your account was created, but verification email delivery is temporarily unavailable. Use resend verification after configuring SMTP.' }, { status: 202 }); }
    return NextResponse.json({ message: 'Account created. Check your email for a verification link.' }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === 'P2002') return NextResponse.json({ error: 'That email or username is already registered.' }, { status: 409 });
    console.error('Registration failed:', error);
    return NextResponse.json({ error: 'Registration could not be completed. Please try again.' }, { status: 500 });
  }
}
