import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { rateLimit } from '@/lib/rate-limit';
export async function POST(request: NextRequest, context: { params: Promise<{ courseId: string }> }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in to enroll in a course.' }, { status: 401 });
  if (user.role !== 'STUDENT') return NextResponse.json({ error: 'Only student accounts can enroll in courses.' }, { status: 403 });
  const { courseId } = await context.params;
  const rate = await rateLimit('course-enroll', user.id, 20, 60 * 60_000); if (!rate.allowed) return NextResponse.json({ error: 'Too many enrollments. Try again later.' }, { status: 429 });
  const course = await prisma.course.findFirst({ where: { id: courseId, published: true }, select: { id: true } });
  if (!course) return NextResponse.json({ error: 'Course not found.' }, { status: 404 });
  const existing = await prisma.enrollment.findUnique({where:{userId_courseId:{userId:user.id,courseId}}});
  const enrollment = existing ?? await prisma.enrollment.create({data:{userId:user.id,courseId}});
  if(!existing)await prisma.notification.create({data:{userId:user.id,type:'COURSE_ENROLLMENT',title:'Course enrollment confirmed',body:'Your course is ready. Start with the first lesson.',href:'/dashboard'}});
  return NextResponse.json({ message: 'You are enrolled. Your learning progress will be saved.', enrollmentId: enrollment.id }, { status: 200 });
}
