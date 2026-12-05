import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DiscussionDetail } from '@/components/discussion-detail';
export default async function DiscussionPage({params}:{params:Promise<{discussionId:string}>}){const {discussionId}=await params;return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-4xl px-5 py-10 md:px-8"><Link href="/community" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700"><ArrowLeft size={16}/>Community</Link><div className="mt-6"><DiscussionDetail id={discussionId}/></div></main>}
