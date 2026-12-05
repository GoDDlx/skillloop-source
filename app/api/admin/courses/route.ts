import { NextRequest,NextResponse } from 'next/server';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
export async function GET(request:NextRequest){const user=await currentApiUser(request);if(!user||user.role!=='ADMIN')return NextResponse.json({error:'Administrator access required.'},{status:403});const courses=await prisma.course.findMany({include:{instructor:{select:{name:true,email:true}},_count:{select:{enrollments:true,modules:true}}},orderBy:{createdAt:'desc'},take:100});return NextResponse.json({courses});}
