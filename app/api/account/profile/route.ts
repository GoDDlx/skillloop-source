import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { prisma } from '@/lib/prisma';
const schema = z.object({ name: z.string().trim().min(2).max(80), bio: z.string().trim().max(500).optional().default('') });
export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid profile.' }, { status: 422 });
  const updated = await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name, profile: { upsert: { create: { bio: parsed.data.bio }, update: { bio: parsed.data.bio } } } }, select: { name: true, username: true, email: true } });
  return NextResponse.json({ user: updated });
}
