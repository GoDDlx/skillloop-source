import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { appUrl, sendEmail } from '@/lib/email';
import { assertSameOrigin, hashToken, newOpaqueToken } from '@/lib/security';
import { emailSchema } from '@/lib/validation';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const { allowed } = await rateLimit('resend', getClientIp(request), 5, 60 * 60_000);
  if (!allowed) return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  const parsed = emailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 422 });
  const emailLimit = await rateLimit('resend-email', parsed.data.email, 4, 60 * 60_000);
  if (!emailLimit.allowed) return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user && !user.emailVerifiedAt && user.isActive) {
    const token = newOpaqueToken();
    await prisma.$transaction([
      prisma.verificationToken.deleteMany({ where: { userId: user.id } }),
      prisma.verificationToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 86400000) } })
    ]);
    try { await sendEmail({ to: user.email, subject: 'Verify your SkillLoop account', title: 'Confirm your email', body: 'Use the link below to activate your account. It expires in 24 hours.', actionLabel: 'Verify email', actionUrl: `${appUrl()}/api/auth/verify?token=${encodeURIComponent(token)}` }); }
    catch (error) { console.error('Resend verification email failed:', error); }
  }
  return NextResponse.json({ message: 'If that account needs verification, a new link has been sent.' });
}
