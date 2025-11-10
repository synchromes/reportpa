import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { address: { contains: search } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const locations = await prisma.location.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(locations);
  } catch (error) {
    console.error('Locations GET Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, code, address, coordinates, status } = body;

    if (!name || !code) {
      return NextResponse.json({ error: 'Nama dan kode wajib diisi' }, { status: 400 });
    }

    const existingLocation = await prisma.location.findUnique({
      where: { code },
    });

    if (existingLocation) {
      return NextResponse.json({ error: 'Kode lokasi sudah terdaftar' }, { status: 400 });
    }

    const location = await prisma.location.create({
      data: {
        name,
        code,
        address: address || null,
        coordinates: coordinates || null,
        status: status || 'active',
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: parseInt(session.user.id),
        action: 'Create Location',
        description: `Membuat lokasi baru: ${name} (${code})`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json(location, { status: 201 });
  } catch (error) {
    console.error('Locations POST Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
