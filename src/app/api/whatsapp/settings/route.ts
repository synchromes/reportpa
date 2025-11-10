import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const authSession = await getServerSession(authOptions);

    if (!authSession || authSession.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { apiUrl, session: waSession, groupId, groupIds, autoExport, exportTime } = body;

    // Support both groupId (single) and groupIds (array)
    const finalGroupIds = groupIds && groupIds.length > 0 ? groupIds : (groupId ? [groupId] : []);

    // Validate inputs
    if (!apiUrl || !waSession || finalGroupIds.length === 0) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Validate Group IDs format
    for (const gid of finalGroupIds) {
      if (gid && !gid.endsWith('@g.us')) {
        return NextResponse.json({ 
          error: `Group ID harus dalam format: 120363xxxxx@g.us (Invalid: ${gid})` 
        }, { status: 400 });
      }
    }

    // Validate API URL format
    try {
      new URL(apiUrl);
    } catch {
      return NextResponse.json({
        error: 'API URL tidak valid'
      }, { status: 400 });
    }

    // Validate exportTime format (HH:mm)
    if (exportTime) {
      const timeRegex = /^([0-1][0-9]|2[0-3]):([0-5][0-9])$/;
      if (!timeRegex.test(exportTime)) {
        return NextResponse.json({
          error: 'Export time harus dalam format HH:mm (contoh: 16:00)'
        }, { status: 400 });
      }
    }

    // Save to database - store groupIds as JSON string
    const settings = [
      { key: 'WHATSAPP_API_URL', value: apiUrl, description: 'WhatsApp Gateway API Base URL' },
      { key: 'WHATSAPP_SESSION', value: waSession, description: 'WhatsApp Gateway Session Name' },
      { key: 'WHATSAPP_GROUP_IDS', value: JSON.stringify(finalGroupIds), description: 'WhatsApp Group IDs for Reports (JSON array)' },
      { key: 'whatsapp_auto_export', value: autoExport ? 'true' : 'false', description: 'Enable automatic daily export to WhatsApp' },
      { key: 'whatsapp_export_time', value: exportTime || '16:00', description: 'Time to automatically export reports (HH:mm format, 24-hour)' },
    ];

    for (const setting of settings) {
      await prisma.setting.upsert({
        where: { settingKey: setting.key },
        update: {
          settingValue: setting.value,
          description: setting.description,
        },
        create: {
          settingKey: setting.key,
          settingValue: setting.value,
          description: setting.description,
        },
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'WhatsApp settings saved successfully' 
    });

  } catch (error: any) {
    console.error('Save settings error:', error);
    return NextResponse.json({ 
      error: 'Failed to save settings', 
      details: error.message 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const authSession = await getServerSession(authOptions);

    if (!authSession || authSession.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const settings = await prisma.setting.findMany({
        where: {
          settingKey: {
            in: ['WHATSAPP_API_URL', 'WHATSAPP_SESSION', 'WHATSAPP_GROUP_ID', 'WHATSAPP_GROUP_IDS', 'whatsapp_auto_export', 'whatsapp_export_time']
          }
        }
      });

      const settingsMap: Record<string, string> = {};
      settings.forEach(setting => {
        settingsMap[setting.settingKey] = setting.settingValue || '';
      });

      // Parse groupIds from JSON, fallback to old groupId if not found
      let groupIds: string[] = [];
      try {
        const groupIdsStr = settingsMap['WHATSAPP_GROUP_IDS'];
        if (groupIdsStr) {
          groupIds = JSON.parse(groupIdsStr);
        } else if (settingsMap['WHATSAPP_GROUP_ID']) {
          // Backward compatibility: migrate old groupId to array
          groupIds = [settingsMap['WHATSAPP_GROUP_ID']];
        }
      } catch (e) {
        console.error('Error parsing groupIds:', e);
        groupIds = settingsMap['WHATSAPP_GROUP_ID'] ? [settingsMap['WHATSAPP_GROUP_ID']] : [];
      }

      return NextResponse.json({
        apiUrl: settingsMap['WHATSAPP_API_URL'] || '',
        session: settingsMap['WHATSAPP_SESSION'] || '',
        groupId: groupIds[0] || '', // Keep for backward compatibility
        groupIds: groupIds,
        autoExport: settingsMap['whatsapp_auto_export'] === 'true',
        exportTime: settingsMap['whatsapp_export_time'] || '16:00',
      });
    } catch (dbError: any) {
      console.error('Database error in GET settings:', dbError);
      // Return empty defaults on database error
      return NextResponse.json({
        apiUrl: '',
        session: '',
        groupId: '',
        groupIds: [],
        autoExport: false,
        exportTime: '16:00',
      });
    }

  } catch (error: any) {
    console.error('Get settings error:', error);
    return NextResponse.json({ 
      error: 'Failed to get settings', 
      details: error.message 
    }, { status: 500 });
  }
}
