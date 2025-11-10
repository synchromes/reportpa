import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'petugas') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      reportDate,
      reportTime,
      transmisiBrand,
      statusMux,
      statusPa,
      exiter,
      powerNominal,
      powerReal,
      temperaturePa,
      serviceDisrupted,
      disruptionTime,
      disruptionDuration,
      disruptionDescription,
      mitraMux,
      photo,
      photos,
      isLate,
      notes,
    } = body;

    // Validation
    if (!reportDate || !reportTime || !transmisiBrand || !statusMux || !statusPa) {
      return NextResponse.json(
        { error: 'Required fields are missing' },
        { status: 400 }
      );
    }

    if (!exiter || !powerNominal || !powerReal || !temperaturePa) {
      return NextResponse.json(
        { error: 'Technical data fields are required' },
        { status: 400 }
      );
    }

    // Validate numeric values
    const powerNominalNum = parseFloat(powerNominal);
    const powerRealNum = parseFloat(powerReal);
    const temperaturePaNum = parseFloat(temperaturePa);

    if (isNaN(powerNominalNum) || isNaN(powerRealNum) || isNaN(temperaturePaNum)) {
      return NextResponse.json(
        { error: 'Power nominal, power real, and temperature must be valid numbers' },
        { status: 400 }
      );
    }

    if (powerNominalNum <= 0 || powerRealNum <= 0) {
      return NextResponse.json(
        { error: 'Power values must be greater than 0' },
        { status: 400 }
      );
    }

    if (!mitraMux || !Array.isArray(mitraMux) || mitraMux.length === 0) {
      return NextResponse.json(
        { error: 'At least one Mitra Mux is required' },
        { status: 400 }
      );
    }

    if (!photos || !Array.isArray(photos) || photos.length === 0) {
      return NextResponse.json(
        { error: 'At least one photo is required' },
        { status: 400 }
      );
    }

    if (photos.length > 5) {
      return NextResponse.json(
        { error: 'Maximum 5 photos allowed' },
        { status: 400 }
      );
    }

    if (serviceDisrupted && !disruptionDescription) {
      return NextResponse.json(
        { error: 'Disruption description is required when service is disrupted' },
        { status: 400 }
      );
    }

    const userId = parseInt(session.user.id);
    const locationId = session.user.locationId;

    if (!locationId) {
      return NextResponse.json(
        { error: 'User has no assigned location' },
        { status: 400 }
      );
    }

    // Create report
    const report = await prisma.report.create({
      data: {
        userId,
        locationId,
        reportDate: new Date(reportDate),
        reportTime: new Date(reportTime),
        transmisiBrand,
        statusMux,
        statusPa,
        exiter,
        powerNominal: powerNominalNum,
        powerReal: powerRealNum,
        temperaturePa: temperaturePaNum,
        serviceDisrupted: serviceDisrupted ? 'Ya' : 'Tidak',
        disruptionTime: disruptionTime ? new Date(disruptionTime) : null,
        disruptionDuration: disruptionDuration ? parseInt(disruptionDuration) : null,
        disruptionDescription: disruptionDescription || null,
        mitraMux: mitraMux.join(', '),
        photo: photos[0], // First photo for backward compatibility
        photos: JSON.stringify(photos), // All photos as JSON array
        isLate: isLate || false, // Late report flag
        notes: notes || null,
      },
      include: {
        location: true,
        user: {
          select: {
            fullName: true,
            nip: true,
          },
        },
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'CREATE',
        description: `Membuat laporan baru untuk lokasi ${report.location.name}${isLate ? ' (TELAT)' : ''}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error('Create Report Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = session.user.role === 'petugas' ? parseInt(session.user.id) : null;
    const search = searchParams.get('search') || '';

    const where: any = {};

    // Petugas only see their own reports
    if (userId) {
      where.userId = userId;
    }

    // Search
    if (search) {
      where.OR = [
        { location: { name: { contains: search } } },
        { transmisiBrand: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    const reports = await prisma.report.findMany({
      where,
      orderBy: [
        { reportDate: 'desc' },
        { reportTime: 'desc' },
      ],
      include: {
        location: {
          select: {
            name: true,
            code: true,
          },
        },
        user: {
          select: {
            fullName: true,
            nip: true,
          },
        },
      },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Get Reports Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
