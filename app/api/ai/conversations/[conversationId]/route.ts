import { NextRequest,NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
export async function GET(request:NextRequest,context:{params:Promise<{conversationId:string}>}){const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const {conversationId}=await context.params;const conversation=await prisma.aIConversation.findFirst({where:{id:conversationId,userId:user.id},include:{messages:{orderBy:{createdAt:'asc'},take:100}}});if(!conversation)return NextResponse.json({error:'Conversation not found.'},{status:404});return NextResponse.json({conversation});}
