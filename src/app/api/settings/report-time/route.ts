import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Get report time settings
export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        settingKey: {
          in: ['REPORT_TIME_ENABLED', 'REPORT_TIME_START', 'REPORT_TIME_END']
        }
      }
    });

    const map: Record<string, string> = {};
    settings.forEach(s => {
      map[s.settingKey] = s.settingValue || '';
    });

    return NextResponse.json({
      enabled: map['REPORT_TIME_ENABLED'] === 'true',
      start: map['REPORT_TIME_START'] || '08:00',
      end: map['REPORT_TIME_END'] || '17:00',
    });
  } catch (error) {
    console.error('Get time settings error:', error);
    return NextResponse.json(
      { error: 'Failed to get time settings' },
      { status: 500 }
    );
  }
}

// POST - Update report time settings (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { enabled, start, end } = await request.json();

    // Validation
    if (typeof enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'enabled must be a boolean' },
        { status: 400 }
      );
    }

    if (!start || !end) {
      return NextResponse.json(
        { error: 'start and end time are required' },
        { status: 400 }
      );
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1][0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timeRegex.test(start) || !timeRegex.test(end)) {
      return NextResponse.json(
        { error: 'Invalid time format. Use HH:MM' },
        { status: 400 }
      );
    }

    // Update or create settings
    await prisma.setting.upsert({
      where: { settingKey: 'REPORT_TIME_ENABLED' },
      update: { settingValue: enabled ? 'true' : 'false' },
      create: { settingKey: 'REPORT_TIME_ENABLED', settingValue: enabled ? 'true' : 'false' },
    });

    await prisma.setting.upsert({
      where: { settingKey: 'REPORT_TIME_START' },
      update: { settingValue: start },
      create: { settingKey: 'REPORT_TIME_START', settingValue: start },
    });

    await prisma.setting.upsert({
      where: { settingKey: 'REPORT_TIME_END' },
      update: { settingValue: end },
      create: { settingKey: 'REPORT_TIME_END', settingValue: end },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: parseInt(session.user.id),
        action: 'UPDATE_SETTINGS',
        description: `Mengubah pengaturan jam pelaporan: ${enabled ? 'Aktif' : 'Nonaktif'} (${start} - ${end})`,
        ipAddress: request.headers.get('x-forwarded-for') || 
                   request.headers.get('x-real-ip') || 
                   'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    return NextResponse.json({ 
      success: true,
      message: 'Pengaturan jam pelaporan berhasil disimpan'
    });
  } catch (error) {
    console.error('Update time settings error:', error);
    return NextResponse.json(
      { error: 'Failed to update time settings' },
      { status: 500 }
    );
  }
}
