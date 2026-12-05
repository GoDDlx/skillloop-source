import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
export const metadata: Metadata = { title: 'SkillLoop — Learn together, grow further', description: 'An AI-powered learning and collaboration platform built for curious minds.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader />{children}<footer className="border-t border-violet-100 bg-white px-6 py-8 text-center text-sm text-slate-500">© {new Date().getFullYear()} SkillLoop · Learn together, grow further</footer></body></html>;
}
