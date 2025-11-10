import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PetugasDashboardClient } from '@/components/petugas/PetugasDashboardClient';

export default async function PetugasDashboard() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard Petugas</h1>
          <p className="text-white/70 mt-1">Selamat datang, {session?.user.name}!</p>
        </div>
      </div>

      <PetugasDashboardClient />
    </div>
  );
}
