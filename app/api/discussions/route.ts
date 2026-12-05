import { NextRequest,NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { currentApiUser } from '@/lib/api-auth';
import { assertSameOrigin } from '@/lib/security';
import { rateLimit } from '@/lib/rate-limit';
import { awardAchievement } from '@/lib/gamification';
const categories=['PROGRAMMING','WEB_DEVELOPMENT','ARTIFICIAL_INTELLIGENCE','DATABASE','NETWORKING','CAREER','GENERAL_LEARNING','PROJECT_DISCUSSION'] as const;
const schema=z.object({title:z.string().trim().min(5).max(160),body:z.string().trim().min(10).max(10000),category:z.enum(categories)});
export async function GET(request:NextRequest){const q=request.nextUrl.searchParams.get('q')?.trim().slice(0,100);const category=request.nextUrl.searchParams.get('category');const posts=await prisma.discussion.findMany({where:{isHidden:false,...(category&&categories.includes(category as typeof categories[number])?{category:category as typeof categories[number]}:{}),...(q?{OR:[{title:{contains:q,mode:'insensitive'}},{body:{contains:q,mode:'insensitive'}}]}:{})},include:{author:{select:{name:true,username:true}},_count:{select:{comments:true,likes:true}}},orderBy:{createdAt:'desc'},take:60});return NextResponse.json({discussions:posts});}
export async function POST(request:NextRequest){if(!assertSameOrigin(request))return NextResponse.json({error:'Invalid origin.'},{status:403});const user=await currentApiUser(request);if(!user)return NextResponse.json({error:'Sign in to start a discussion.'},{status:401});const limit=await rateLimit('discussion-create',user.id,12,86400000);if(!limit.allowed)return NextResponse.json({error:'Discussion posting limit reached.'},{status:429});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message??'Invalid post.'},{status:422});const post=await prisma.discussion.create({data:{...parsed.data,authorId:user.id},include:{author:{select:{name:true,username:true}},_count:{select:{comments:true,likes:true}}}});await awardAchievement(user.id,'community-contributor');return NextResponse.json({discussion:post},{status:201});}
