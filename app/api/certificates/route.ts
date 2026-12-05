import { NextRequest,NextResponse } from 'next/server';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
export async function GET(request:NextRequest){const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const certificates=await prisma.certificate.findMany({where:{userId:user.id},include:{course:{select:{title:true,slug:true,instructor:{select:{name:true}}}}},orderBy:{issuedAt:'desc'}});return NextResponse.json({certificates});}
