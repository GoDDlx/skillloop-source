import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { recordCourseCompletion,recordLearningStreak } from '@/lib/gamification';
export async function POST(request: NextRequest, context: { params: Promise<{ courseId: string; lessonId: string }> }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ error: 'Sign in to save your lesson progress.' }, { status: 401 });
  const { courseId, lessonId } = await context.params;
  const enrollment = await prisma.enrollment.findFirst({ where: { userId: user.id, courseId }, select: { id: true, status: true } });
  if (!enrollment) return NextResponse.json({ error: 'Enroll in this course before completing lessons.' }, { status: 403 });
  const lesson = await prisma.lesson.findFirst({ where: { id: lessonId, module: { courseId } }, select: { id: true } });
  if (!lesson) return NextResponse.json({ error: 'Lesson not found in this course.' }, { status: 404 });
  const result = await prisma.$transaction(async tx => {
    await tx.lessonProgress.upsert({ where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } }, create: { enrollmentId: enrollment.id, lessonId }, update: {} });
    const [total, completed] = await Promise.all([
      tx.lesson.count({ where: { module: { courseId } } }),
      tx.lessonProgress.count({ where: { enrollmentId: enrollment.id } })
    ]);
    const isComplete = total > 0 && completed >= total;
    if (isComplete && enrollment.status !== 'COMPLETED') await tx.enrollment.update({ where: { id: enrollment.id }, data: { status: 'COMPLETED', completedAt: new Date() } });
    return { completed, total, courseComplete: isComplete, percent: total ? Math.round(completed / total * 100) : 0 };
  });
  await recordLearningStreak(user.id);
  if(result.courseComplete)await recordCourseCompletion(user.id,courseId);
  return NextResponse.json(result);
}
