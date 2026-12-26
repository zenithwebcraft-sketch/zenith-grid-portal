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
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0E14]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 text-slate-100 transition hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-white">
                Zenith Studio Portal
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                by ZenithWebCraft
              </span>
            </div>
          </Link>

          <span className="hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-300 sm:inline-flex">
            {user.clientId}
          </span>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/dashboard"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              pathname === '/dashboard'
                ? 'bg-white/[0.08] text-white'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
          >
            <CalendarDays className="h-4 w-4 text-indigo-400" />
            <span>Grilla</span>
          </Link>

          <Link
            href="/onboarding"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              pathname === '/onboarding'
                ? 'bg-white/[0.08] text-white'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 text-violet-400" />
            <span>Onboarding</span>
          </Link>

          <div className="mx-1 hidden h-5 w-px bg-white/[0.08] sm:block" />

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Cerrar sesión"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/[0.15] hover:bg-white/[0.07] hover:text-white disabled:opacity-50 sm:px-3"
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
