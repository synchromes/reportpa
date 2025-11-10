import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const location = await prisma.location.findUnique({
      where: { id: parseInt(id) },
    });

    if (!location) {
      return NextResponse.json({ error: 'Lokasi tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json(location);
  } catch (error) {
    console.error('Location GET Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, code, address, coordinates, status } = body;

    const { id } = await params;
    const locationId = parseInt(id);

    const existingLocation = await prisma.location.findUnique({
      where: { id: locationId },
    });

    if (!existingLocation) {
      return NextResponse.json({ error: 'Lokasi tidak ditemukan' }, { status: 404 });
    }

    if (code !== existingLocation.code) {
      const codeExists = await prisma.location.findUnique({
        where: { code },
      });

      if (codeExists) {
        return NextResponse.json({ error: 'Kode lokasi sudah terdaftar' }, { status: 400 });
      }
    }

    const location = await prisma.location.update({
      where: { id: locationId },
      data: {
        name,
        code,
        address: address || null,
        coordinates: coordinates || null,
        status,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: parseInt(session.user.id),
        action: 'Update Location',
        description: `Mengupdate lokasi: ${name} (${code})`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json(location);
  } catch (error) {
    console.error('Location PUT Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const locationId = parseInt(id);

    const location = await prisma.location.findUnique({
      where: { id: locationId },
      include: {
        users: true,
        reports: true,
      },
    });

    if (!location) {
      return NextResponse.json({ error: 'Lokasi tidak ditemukan' }, { status: 404 });
    }

    if (location.users.length > 0 || location.reports.length > 0) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus lokasi yang masih memiliki petugas atau laporan' },
        { status: 400 }
      );
    }

    await prisma.location.delete({
      where: { id: locationId },
    });

    await prisma.activityLog.create({
      data: {
        userId: parseInt(session.user.id),
        action: 'Delete Location',
        description: `Menghapus lokasi: ${location.name} (${location.code})`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json({ message: 'Lokasi berhasil dihapus' });
  } catch (error) {
    console.error('Location DELETE Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
