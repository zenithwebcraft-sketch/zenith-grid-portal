import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { PortalNavbar } from '@/components/PortalNavbar';
import { DashboardClient } from '@/components/DashboardClient';

export const instant = false;

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0E14]">
      <PortalNavbar user={user} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <DashboardClient clientId={user.clientId} />
      </main>
    </div>
  );
}
