import { NextRequest,NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
export async function GET(request:NextRequest){const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const conversations=await prisma.aIConversation.findMany({where:{userId:user.id},orderBy:{updatedAt:'desc'},take:50,include:{messages:{orderBy:{createdAt:'desc'},take:1}}});return NextResponse.json({conversations});}
