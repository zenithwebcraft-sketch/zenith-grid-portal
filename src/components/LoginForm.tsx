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

  function handleDemoLogin() {
    void submitLogin({ mode: 'code', accessCode: 'PEOPLES-DEMO' });
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111622]/90 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-blue-500 shadow-lg shadow-indigo-500/25">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Zenith Grid Portal
          </h1>
          <p className="text-xs text-slate-400">
            Acceso de clientes · grid.zenithwebcraft.com
          </p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 rounded-xl border border-white/[0.07] bg-[#0B0E14] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('credentials');
            setError(null);
          }}
          className={`rounded-lg py-2 text-xs font-medium transition ${
            mode === 'credentials'
              ? 'bg-indigo-500/20 text-indigo-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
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
              ? 'bg-indigo-500/20 text-indigo-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Código de acceso
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'credentials' ? (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cliente@tumarca.com"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0B0E14] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0B0E14] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Código de acceso del cliente
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                required
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Ej. PEOPLES-DEMO"
                className="w-full rounded-xl border border-white/[0.08] bg-[#0B0E14] py-2.5 pl-10 pr-3.5 font-mono text-sm uppercase text-white placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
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

      <div className="mt-6 border-t border-white/[0.08] pt-5">
        <p className="mb-2.5 text-center text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Cuenta Piloto Preconfigurada
        </p>
        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="flex w-full items-center justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-left transition hover:border-indigo-400/50 hover:bg-indigo-500/15 disabled:opacity-60"
        >
          <div>
            <span className="block text-xs font-semibold text-indigo-200">
              Probar como @peoplesinlimites
            </span>
            <span className="block font-mono text-[11px] text-indigo-300/80">
              demo@peoplesinlimites.com · PEOPLES-DEMO
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-indigo-300" />
        </button>
      </div>
    </div>
  );
}
