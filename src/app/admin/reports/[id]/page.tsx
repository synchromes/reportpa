import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ReportDetailClient } from '@/components/petugas/ReportDetailClient';
import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminReportDetailPage({ params }: Props) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'admin') {
    redirect('/login');
  }

  const { id } = await params;

  return (
    <div className="space-y-6">
      <ReportDetailClient reportId={id} isAdmin={true} />
    </div>
  );
}
