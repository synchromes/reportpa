import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CreateReportForm } from '@/components/petugas/CreateReportForm';
import { redirect } from 'next/navigation';

export default async function CreateReportPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'petugas') {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Buat Laporan Baru</h1>
        <p className="text-white/70 mt-1">
          Isi form di bawah untuk membuat laporan temperature Power Amplifier
        </p>
      </div>

      <CreateReportForm />
    </div>
  );
}
