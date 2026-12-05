import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { currentApiUser } from '@/lib/api-auth';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin } from '@/lib/security';
const schema=z.object({emailNotifications:z.boolean(),projectNotifications:z.boolean(),communityNotifications:z.boolean()});
export async function GET(request:NextRequest){const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const preferences=await prisma.userPreference.upsert({where:{userId:user.id},create:{userId:user.id},update:{}});return NextResponse.json({preferences});}
export async function PATCH(request:NextRequest){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid notification preferences.'},{status:422});const preferences=await prisma.userPreference.upsert({where:{userId:user.id},create:{userId:user.id,...parsed.data},update:parsed.data});return NextResponse.json({preferences});}
