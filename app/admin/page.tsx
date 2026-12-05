import { requireRole } from '@/lib/authorization';
import { AdminConsole } from '@/components/admin-console';
export default async function AdminPage(){await requireRole('ADMIN');return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-7xl px-5 py-10 md:px-8"><div className="mb-7"><div className="text-xs font-bold uppercase tracking-widest text-violet-700">Platform operations</div><h1 className="mt-2 text-3xl font-black">Administrator console</h1><p className="mt-2 text-sm text-slate-500">Account and moderation tools; access is checked on the server.</p></div><AdminConsole/></main>}
