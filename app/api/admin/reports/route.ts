import { NextRequest,NextResponse } from 'next/server';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
export async function GET(request:NextRequest){const actor=await currentApiUser(request);if(!actor||!['ADMIN','MODERATOR'].includes(actor.role))return NextResponse.json({error:'Moderator access required.'},{status:403});const reports=await prisma.report.findMany({include:{reporter:{select:{name:true,username:true}},moderator:{select:{name:true}}},orderBy:{createdAt:'desc'},take:100});return NextResponse.json({reports});}
