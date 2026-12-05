import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin } from '@/lib/security';
const schema=z.object({published:z.boolean()});
export async function PATCH(request:NextRequest,context:{params:Promise<{courseId:string}>}){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user||user.role!=='ADMIN')return NextResponse.json({error:'Administrator access required.'},{status:403});const {courseId}=await context.params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid publish status.'},{status:422});const course=await prisma.course.update({where:{id:courseId},data:{published:parsed.data.published}});await prisma.auditLog.create({data:{actorId:user.id,action:parsed.data.published?'COURSE_PUBLISHED':'COURSE_UNPUBLISHED',targetType:'COURSE',targetId:courseId}});return NextResponse.json({course});}
