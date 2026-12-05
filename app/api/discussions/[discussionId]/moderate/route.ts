import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
const schema=z.object({hidden:z.boolean()});
export async function PATCH(request:NextRequest,context:{params:Promise<{discussionId:string}>}){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user||!['ADMIN','MODERATOR'].includes(user.role))return NextResponse.json({error:'Moderator access required.'},{status:403});const {discussionId}=await context.params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid moderation action.'},{status:422});const post=await prisma.discussion.update({where:{id:discussionId},data:{isHidden:parsed.data.hidden}});await prisma.auditLog.create({data:{actorId:user.id,action:parsed.data.hidden?'DISCUSSION_HIDDEN':'DISCUSSION_RESTORED',targetType:'DISCUSSION',targetId:discussionId}});return NextResponse.json({id:post.id,isHidden:post.isHidden});}
