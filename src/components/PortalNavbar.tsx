'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarDays,
  LogOut,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { SessionUser } from '@/types/portal';

interface PortalNavbarProps {
  user: SessionUser;
}

export function PortalNavbar({ user }: PortalNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0B0E14]/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-slate-900 transition hover:opacity-90 dark:text-slate-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                Zenith Studio Portal
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                by ZenithWebCraft
              </span>
            </div>
          </Link>

          <span className="hidden rounded-full border border-indigo-500/30 bg-indigo-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300 sm:inline-flex">
            {user.clientId}
          </span>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/dashboard"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              pathname === '/dashboard'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-white/[0.08] dark:text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200'
            }`}
          >
            <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Grilla</span>
          </Link>

          <Link
            href="/onboarding"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              pathname === '/onboarding'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-white/[0.08] dark:text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            <span>Onboarding</span>
          </Link>

          <div className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-white/[0.08] sm:block" />

          <ThemeToggle />

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Cerrar sesión"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/[0.15] dark:hover:bg-white/[0.07] dark:hover:text-white sm:px-3"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {loggingOut ? 'Saliendo...' : 'Salir'}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
