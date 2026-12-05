import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const search = q.get('q')?.trim().slice(0, 100);
  const category = q.get('category');
  const difficulty = q.get('difficulty');
  const sort = q.get('sort');
  const courses = await prisma.course.findMany({
    where: { published: true, ...(category ? { category } : {}), ...(difficulty && ['BEGINNER','INTERMEDIATE','ADVANCED'].includes(difficulty) ? { difficulty: difficulty as 'BEGINNER'|'INTERMEDIATE'|'ADVANCED' } : {}), ...(search ? { OR: [{ title: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }, { category: { contains: search, mode: 'insensitive' } }] } : {}) },
    include: { _count: { select: { enrollments: true, modules: true } } },
    orderBy: sort === 'popular' ? { enrollments: { _count: 'desc' } } : { createdAt: 'desc' },
    take: 48
  });
  return NextResponse.json({ courses: courses.map(({ _count, ...course }) => ({ ...course, enrollmentCount: _count.enrollments, moduleCount: _count.modules })) });
}
