import type { Role } from '@prisma/client';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
const grants: Record<Role, readonly Role[]> = {
  ADMIN: ['ADMIN', 'INSTRUCTOR', 'MODERATOR', 'STUDENT'],
  INSTRUCTOR: ['INSTRUCTOR', 'STUDENT'],
  MODERATOR: ['MODERATOR', 'STUDENT'],
  STUDENT: ['STUDENT']
};
export function hasRole(actorRole: Role, required: Role) { return grants[actorRole].includes(required); }
export async function requireRole(required: Role) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!hasRole(user.role, required)) redirect('/dashboard');
  return user;
}
