import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { hashToken } from '@/lib/security';
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('token');
  if (!raw || raw.length > 100) return NextResponse.redirect(new URL('/verify-email?status=invalid', request.url));
  const tokenHash = hashToken(raw);
  const record = await prisma.verificationToken.findUnique({ where: { tokenHash } });
  if (!record || record.expiresAt <= new Date()) {
    if (record) await prisma.verificationToken.deleteMany({ where: { id: record.id } });
    return NextResponse.redirect(new URL('/verify-email?status=expired', request.url));
  }
  const consumed = await prisma.$transaction(async tx => {
    const claimed = await tx.verificationToken.deleteMany({ where: { tokenHash } });
    if (claimed.count !== 1) return false;
    await tx.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } });
    await tx.verificationToken.deleteMany({ where: { userId: record.userId } });
    return true;
  });
  if (consumed) {
    const user = await prisma.user.findUnique({ where: { id: record.userId }, select: { email: true, name: true } });
    if (user) { try { await sendEmail({ to: user.email, subject: 'Your SkillLoop email is verified', title: 'You are all set', body: `Hi ${user.name}, your email is verified and your SkillLoop account is ready.` }); } catch (error) { console.error('Verification success email failed:', error); } }
  }
  return NextResponse.redirect(new URL(consumed ? '/verify-email?status=success' : '/verify-email?status=invalid', request.url));
}
