import { requireUser } from '@/lib/auth';
import { SettingsClient } from '@/components/settings-client';
import { NotificationPreferences } from '@/components/notification-preferences';
export default async function SettingsPage(){const user=await requireUser();return <main className="mx-auto min-h-[calc(100vh-145px)] max-w-4xl px-5 py-10 md:px-8"><div className="mb-8"><p className="text-sm font-semibold text-violet-700">Account</p><h1 className="mt-1 text-3xl font-black">Settings</h1><p className="mt-2 text-slate-500">Manage your profile and account security.</p></div><div className="space-y-5"><SettingsClient user={{name:user.name,email:user.email,bio:user.profile?.bio??''}}/><NotificationPreferences/></div></main>}
