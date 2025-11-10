import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ActivitiesClient } from '@/components/admin/ActivitiesClient';

export default async function ActivitiesPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'admin') {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Activity Log</h1>
        <p className="text-white/70 mt-1">
          Riwayat aktivitas sistem dari semua pengguna
        </p>
      </div>

      <ActivitiesClient />
    </div>
  );
}
