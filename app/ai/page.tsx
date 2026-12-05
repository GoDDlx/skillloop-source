import { Bot,Sparkles } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { AIAssistant } from '@/components/ai-assistant';
export default async function AIPage(){await requireUser();return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-7xl px-5 py-10 md:px-8"><div className="mb-6"><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-700"><Sparkles size={14}/> AI learning companion</div><h1 className="text-3xl font-black">A helpful place to get unstuck.</h1><p className="mt-2 text-sm text-slate-500">AI-generated guidance can be wrong. Use it as a study aid, not a source of truth.</p></div><AIAssistant/></main>}
