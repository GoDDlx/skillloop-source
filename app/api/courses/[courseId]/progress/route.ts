import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
export async function GET(request: NextRequest, context: { params: Promise<{ courseId: string }> }) {
  const user = await currentApiUser(request); if (!user) return NextResponse.json({ enrolled: false, completedLessonIds: [] });
  const { courseId } = await context.params;
  const enrollment = await prisma.enrollment.findUnique({where:{userId_courseId:{userId:user.id,courseId}},include:{progress:{select:{lessonId:true}},course:{include:{modules:{include:{lessons:{select:{id:true,content:true}}}}}}}});
  if(!enrollment)return NextResponse.json({enrolled:false,completedLessonIds:[]});
  const lessonContent=Object.fromEntries(enrollment.course.modules.flatMap(m=>m.lessons.map(l=>[l.id,l.content])));
  return NextResponse.json({enrolled:true,status:enrollment.status,completedLessonIds:enrollment.progress.map(p=>p.lessonId),lessonContent});
}
