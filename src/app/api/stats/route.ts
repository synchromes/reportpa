import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [totalReports, totalUsers, totalLocations, todayReports] = await Promise.all([
      prisma.report.count(),
      prisma.user.count({
        where: {
          role: 'petugas',
          status: 'active',
        },
      }),
      prisma.location.count({
        where: {
          status: 'active',
        },
      }),
      prisma.report.count({
        where: {
          reportDate: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      }),
    ]);

    const chartData = await prisma.$queryRaw<Array<{ date: string; count: bigint }>>`
      SELECT DATE_FORMAT(report_date, '%d/%m') as date, COUNT(*) as count
      FROM reports
      WHERE report_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY report_date
      ORDER BY report_date ASC
    `;

    const recentReports = await prisma.report.findMany({
      take: 10,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            fullName: true,
          },
        },
        location: {
          select: {
            name: true,
          },
        },
      },
    });

    const activeUsers = await prisma.$queryRaw<
      Array<{ fullName: string; locationName: string; reportCount: bigint }>
    >`
      SELECT u.full_name as fullName, l.name as locationName, COUNT(r.id) as reportCount
      FROM users u
      LEFT JOIN reports r ON u.id = r.user_id AND r.report_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      LEFT JOIN locations l ON u.location_id = l.id
      WHERE u.role = 'petugas' AND u.status = 'active'
      GROUP BY u.id
      ORDER BY reportCount DESC
      LIMIT 5
    `;

    return NextResponse.json({
      stats: {
        totalReports,
        totalUsers,
        totalLocations,
        todayReports,
      },
      chartData: chartData.map((item) => ({
        date: item.date,
        count: Number(item.count),
      })),
      recentReports: recentReports.map((report) => ({
        id: report.id,
        reportDate: report.reportDate,
        reportTime: report.reportTime,
        userName: report.user.fullName,
        locationName: report.location.name,
        temperaturePa: report.temperaturePa,
        statusPa: report.statusPa,
        createdAt: report.createdAt,
      })),
      activeUsers: activeUsers.map((user) => ({
        fullName: user.fullName,
        locationName: user.locationName || 'Tidak ada lokasi',
        reportCount: Number(user.reportCount),
      })),
    });
  } catch (error) {
    console.error('Stats API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
