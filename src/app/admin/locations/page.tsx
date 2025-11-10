import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { LocationsClient } from '@/components/admin/LocationsClient';

export default async function LocationsPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Manajemen Lokasi</h1>
          <p className="text-white/70 mt-1">Kelola data lokasi satuan transmisi</p>
        </div>
      </div>

      <LocationsClient />
    </div>
  );
}
