import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin, hashToken } from '@/lib/security';
import { resetSchema } from '@/lib/validation';
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const parsed = resetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Password must be at least 10 characters and include uppercase, lowercase, and a number.' }, { status: 422 });
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(parsed.data.token) } });
  if (!record || record.expiresAt <= new Date()) return NextResponse.json({ error: 'This reset link is invalid or has expired. Request a new one.' }, { status: 400 });
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const consumed = await prisma.$transaction(async tx => {
    const claimed = await tx.passwordResetToken.deleteMany({ where: { tokenHash: hashToken(parsed.data.token) } });
    if (claimed.count !== 1) return false;
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await tx.passwordResetToken.deleteMany({ where: { userId: record.userId } });
    await tx.session.deleteMany({ where: { userId: record.userId } });
    return true;
  });
  if (!consumed) return NextResponse.json({ error: 'This reset link has already been used.' }, { status: 400 });
  return NextResponse.json({ message: 'Password updated. You can now sign in with your new password.' });
}
