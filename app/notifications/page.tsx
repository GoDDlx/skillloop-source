import { requireUser } from '@/lib/auth';
import { NotificationPageClient } from '@/components/notification-page-client';
export default async function NotificationsPage(){await requireUser();return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-4xl px-5 py-10 md:px-8"><h1 className="text-3xl font-black">Notifications</h1><p className="mb-6 mt-2 text-sm text-slate-500">Updates about your learning and collaborations.</p><NotificationPageClient/></main>}
