import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { date } = body;

    if (!date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 });
    }

    // Get all locations (active and inactive)
    const locations = await prisma.location.findMany({
      orderBy: {
        name: 'asc',
      },
    });

    // Get reports for the selected date
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const reports = await prisma.report.findMany({
      where: {
        reportDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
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

    // Return data to be rendered on client
    return NextResponse.json({
      locations,
      reports,
      date,
    });

  } catch (error) {
    console.error('Image export error:', error);
    return NextResponse.json({ error: 'Failed to prepare export data' }, { status: 500 });
  }
}
