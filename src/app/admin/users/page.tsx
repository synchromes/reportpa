import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { UsersClient } from '@/components/admin/UsersClient';

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Manajemen Petugas</h1>
          <p className="text-white/70 mt-1">Kelola data petugas dan admin</p>
        </div>
      </div>

      <UsersClient />
    </div>
  );
}
