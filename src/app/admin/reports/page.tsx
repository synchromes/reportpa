import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { AdminReportsClient } from '@/components/admin/AdminReportsClient';
import { redirect } from 'next/navigation';

export default async function AdminReportsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'admin') {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Semua Laporan</h1>
        <p className="text-white/70 mt-1">
          Kelola dan pantau semua laporan dari seluruh petugas
        </p>
      </div>

      <AdminReportsClient adminName={session.user.name || ''} />
    </div>
  );
}
