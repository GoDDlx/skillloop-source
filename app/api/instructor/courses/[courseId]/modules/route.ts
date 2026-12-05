import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { canManageCourse } from '@/lib/course-access';
const schema=z.object({title:z.string().trim().min(2).max(120),lessons:z.array(z.object({title:z.string().trim().min(2).max(140),content:z.string().trim().min(5).max(20000)})).min(1).max(30)});
export async function POST(request:NextRequest,context:{params:Promise<{courseId:string}>}){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const {courseId}=await context.params;if(!await canManageCourse(courseId,user.id,user.role))return NextResponse.json({error:'You cannot edit this course.'},{status:403});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message??'Invalid module.'},{status:422});const module=await prisma.$transaction(async tx=>{const sortOrder=await tx.courseModule.count({where:{courseId}});return tx.courseModule.create({data:{courseId,title:parsed.data.title,sortOrder,lessons:{create:parsed.data.lessons.map((l,i)=>({...l,sortOrder:i}))}},include:{lessons:true}})});return NextResponse.json({module},{status:201});}
