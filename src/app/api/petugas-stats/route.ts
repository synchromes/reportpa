import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'petugas') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = parseInt(session.user.id);

    const [totalReports, todayReports, weekReports, monthReports] = await Promise.all([
      prisma.report.count({
        where: { userId },
      }),
      prisma.report.count({
        where: {
          userId,
          reportDate: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      }),
      prisma.report.count({
        where: {
          userId,
          reportDate: {
            gte: new Date(new Date().setDate(new Date().getDate() - 7)),
          },
        },
      }),
      prisma.report.count({
        where: {
          userId,
          reportDate: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
    ]);

    // Chart data - last 7 days
    const chartData: Array<{ date: string; count: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = await prisma.report.count({
        where: {
          userId,
          reportDate: {
            gte: date,
            lt: nextDate,
          },
        },
      });

      chartData.push({
        date: date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        count,
      });
    }

    const recentReports = await prisma.report.findMany({
      where: { userId },
      take: 10,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        location: {
          select: {
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      stats: {
        totalReports,
        todayReports,
        weekReports,
        monthReports,
      },
      chartData,
      recentReports: recentReports.map((report) => ({
        id: report.id,
        reportDate: report.reportDate,
        reportTime: report.reportTime,
        locationName: report.location.name,
        temperaturePa: report.temperaturePa,
        statusPa: report.statusPa,
        statusMux: report.statusMux,
        createdAt: report.createdAt,
      })),
    });
  } catch (error) {
    console.error('Petugas Stats API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
