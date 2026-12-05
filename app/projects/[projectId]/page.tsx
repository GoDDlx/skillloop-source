import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProjectWorkspace } from '@/components/project-workspace';
export default async function ProjectPage({params}:{params:Promise<{projectId:string}>}){const {projectId}=await params;return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-7xl px-5 py-10 md:px-8"><Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700"><ArrowLeft size={16}/>All projects</Link><div className="my-6"><div className="text-sm font-semibold text-violet-700">Project workspace</div><h1 className="mt-1 text-3xl font-black">Collaborate and build</h1></div><ProjectWorkspace id={projectId}/></main>}
