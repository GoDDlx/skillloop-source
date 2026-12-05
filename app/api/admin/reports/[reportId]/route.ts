import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin } from '@/lib/security';
const schema=z.object({status:z.enum(['REVIEWED','RESOLVED','DISMISSED']),resolution:z.string().trim().max(1000).optional()});
export async function PATCH(request:NextRequest,context:{params:Promise<{reportId:string}>}){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const actor=await currentApiUser(request);if(!actor||!['ADMIN','MODERATOR'].includes(actor.role))return NextResponse.json({error:'Moderator access required.'},{status:403});const {reportId}=await context.params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid report action.'},{status:422});const report=await prisma.report.update({where:{id:reportId},data:{...parsed.data,moderatorId:actor.id}});await prisma.auditLog.create({data:{actorId:actor.id,action:'REPORT_MODERATED',targetType:'REPORT',targetId:reportId,metadata:parsed.data}});return NextResponse.json({report});}
