import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { LoginForm } from '@/components/LoginForm';

export const instant = false;

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#0B0E14] px-4 py-12">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-violet-600/10 blur-[120px]" />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <LoginForm />
        <p className="mt-6 text-center text-xs text-slate-500">
          ZenithWebCraft · Plataforma de contenido estratégico
        </p>
      </div>
    </main>
  );
}
