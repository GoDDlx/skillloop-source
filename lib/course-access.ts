import { prisma } from '@/lib/prisma';
export async function canManageCourse(courseId:string,userId:string,role:string){if(role==='ADMIN')return true;if(role!=='INSTRUCTOR')return false;return Boolean(await prisma.course.findFirst({where:{id:courseId,instructorId:userId},select:{id:true}}));}
