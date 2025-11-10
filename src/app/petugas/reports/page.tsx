import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { MyReportsClient } from '@/components/petugas/MyReportsClient';
import { redirect } from 'next/navigation';

export default async function MyReportsPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'petugas') {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Laporan Saya</h1>
        <p className="text-white/70 mt-1">
          Daftar semua laporan yang telah Anda buat
        </p>
      </div>

      <MyReportsClient />
    </div>
  );
}
