import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { appUrl, sendEmail } from '@/lib/email';
import { assertSameOrigin, hashToken, newOpaqueToken } from '@/lib/security';
import { emailSchema } from '@/lib/validation';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const { allowed } = await rateLimit('forgot-password', getClientIp(request), 5, 60 * 60_000);
  if (!allowed) return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
  const parsed = emailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 422 });
  const emailLimit = await rateLimit('forgot-email', parsed.data.email, 4, 60 * 60_000);
  if (!emailLimit.allowed) return NextResponse.json({ message: 'If an active account matches, password reset instructions have been sent.' });
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user && user.isActive) {
    const token = newOpaqueToken();
    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60_000) } })
    ]);
    try { await sendEmail({ to: user.email, subject: 'Reset your SkillLoop password', title: 'Password reset requested', body: 'A password reset was requested for your account. This secure link expires in one hour. If you did not request it, you can ignore this email.', actionLabel: 'Reset password', actionUrl: `${appUrl()}/reset-password?token=${encodeURIComponent(token)}` }); }
    catch (error) { console.error('Password reset email failed:', error); }
  }
  return NextResponse.json({ message: 'If an active account matches, password reset instructions have been sent.' });
}
