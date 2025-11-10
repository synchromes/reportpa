import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { Navbar } from '@/components/shared/Navbar';

export default async function PetugasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  if (session.user.role === 'admin') {
    redirect('/admin/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-x-hidden">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 max-w-full">
        <Navbar />
        <div className="max-w-full overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
