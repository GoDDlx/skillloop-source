import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
const schema=z.object({reason:z.string().trim().min(5).max(500)});
export async function POST(request:NextRequest,context:{params:Promise<{discussionId:string}>}){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in to report content.'},{status:401});const {discussionId}=await context.params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Please explain the report.'},{status:422});const post=await prisma.discussion.findFirst({where:{id:discussionId,isHidden:false},select:{id:true}});if(!post)return NextResponse.json({error:'Discussion not found.'},{status:404});const report=await prisma.report.create({data:{reporterId:user.id,targetType:'DISCUSSION',targetId:discussionId,reason:parsed.data.reason}});return NextResponse.json({message:'Report submitted for moderator review.',reportId:report.id},{status:201});}
