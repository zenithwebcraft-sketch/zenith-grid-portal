'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<'credentials' | 'code'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submitLogin(payload: {
    mode: 'credentials' | 'code';
    email?: string;
    password?: string;
    accessCode?: string;
  }) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Error de red al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'code') {
      void submitLogin({ mode: 'code', accessCode });
    } else {
      void submitLogin({ mode: 'credentials', email, password });
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/70 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#111622]/90 dark:shadow-2xl dark:shadow-black/50 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 shadow-lg shadow-indigo-500/25">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Zenith Studio Portal
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Acceso de clientes · studio.zenithwebcraft.com
          </p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.07] dark:bg-[#0B0E14]">
        <button
          type="button"
          onClick={() => {
            setMode('credentials');
            setError(null);
          }}
          className={`rounded-lg py-2 text-xs font-medium transition ${
            mode === 'credentials'
              ? 'bg-white text-indigo-700 shadow-xs dark:bg-indigo-500/20 dark:text-indigo-300 dark:shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Correo y contraseña
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('code');
            setError(null);
          }}
          className={`rounded-lg py-2 text-xs font-medium transition ${
            mode === 'code'
              ? 'bg-white text-indigo-700 shadow-xs dark:bg-indigo-500/20 dark:text-indigo-300 dark:shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Código de acceso
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'credentials' ? (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cliente@tumarca.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500/60 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-white dark:placeholder-slate-500 dark:focus:bg-[#0B0E14]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500/60 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-white dark:placeholder-slate-500 dark:focus:bg-[#0B0E14]"
                />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Código de acceso del cliente
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                required
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Ej. CODIGO-ACCESO"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 font-mono text-sm uppercase text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500/60 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-white/[0.08] dark:bg-[#0B0E14] dark:text-white dark:placeholder-slate-500 dark:focus:bg-[#0B0E14]"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
        >
          <span>{loading ? 'Verificando...' : 'Entrar al portal'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
