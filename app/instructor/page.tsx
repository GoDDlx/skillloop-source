import { requireUser } from '@/lib/auth';
import { InstructorConsole } from '@/components/instructor-console';
import { redirect } from 'next/navigation';
export default async function InstructorPage(){const user=await requireUser();if(!['INSTRUCTOR','ADMIN'].includes(user.role))redirect('/dashboard');return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-6xl px-5 py-10 md:px-8"><p className="text-xs font-bold uppercase tracking-widest text-violet-700">Teaching workspace</p><h1 className="mt-2 text-3xl font-black">Instructor dashboard</h1><p className="mb-6 mt-2 text-sm text-slate-500">Create draft courses and structure them into modules and lessons.</p><InstructorConsole/></main>}
