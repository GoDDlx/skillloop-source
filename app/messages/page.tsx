import { requireUser } from '@/lib/auth';
import { MessageCenter } from '@/components/message-center';
export default async function MessagesPage(){await requireUser();return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-6xl px-5 py-10 md:px-8"><h1 className="text-3xl font-black">Messages</h1><p className="mb-6 mt-2 text-sm text-slate-500">Team chat refreshes automatically. Conversation membership is checked on every request.</p><MessageCenter/></main>}
