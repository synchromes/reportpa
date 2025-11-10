import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { DashboardClient } from '@/components/admin/DashboardClient';

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard Admin</h1>
          <p className="text-white/70 mt-1">Selamat datang, {session?.user.name}!</p>
        </div>
      </div>

      <DashboardClient />
    </div>
  );
}
