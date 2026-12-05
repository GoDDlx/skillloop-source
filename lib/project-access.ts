import { prisma } from '@/lib/prisma';
export async function projectAccess(projectId: string, userId: string) {
  const [project, member] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId }, select: { id: true, ownerId: true, isPublic: true } }),
    prisma.projectMember.findUnique({ where: { projectId_userId: { projectId, userId } }, select: { role: true, status: true } })
  ]);
  if (!project) return { project: null, member: null, allowed: false, canManage: false };
  const allowed = project.ownerId === userId || member?.status === 'ACTIVE';
  const canManage = project.ownerId === userId || (member?.status === 'ACTIVE' && ['OWNER','ADMIN'].includes(member.role));
  return { project, member, allowed, canManage };
}
