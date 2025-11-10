import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { WhatsAppSettingsClient } from '@/components/admin/WhatsAppSettingsClient';
import prisma from '@/lib/prisma';

async function getWhatsAppSettings() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        settingKey: {
          in: ['WHATSAPP_API_URL', 'WHATSAPP_SESSION', 'WHATSAPP_GROUP_ID', 'WHATSAPP_GROUP_IDS']
        }
      }
    });

    const settingsMap: Record<string, string> = {};
    settings.forEach(setting => {
      settingsMap[setting.settingKey] = setting.settingValue || '';
    });

    // Parse groupIds from JSON
    let groupIds: string[] = [];
    try {
      const groupIdsStr = settingsMap['WHATSAPP_GROUP_IDS'];
      if (groupIdsStr) {
        groupIds = JSON.parse(groupIdsStr);
      } else if (settingsMap['WHATSAPP_GROUP_ID']) {
        groupIds = [settingsMap['WHATSAPP_GROUP_ID']];
      }
    } catch (e) {
      groupIds = settingsMap['WHATSAPP_GROUP_ID'] ? [settingsMap['WHATSAPP_GROUP_ID']] : [];
    }

    return {
      apiUrl: settingsMap['WHATSAPP_API_URL'] || '',
      session: settingsMap['WHATSAPP_SESSION'] || '',
      groupId: groupIds[0] || '',
      groupIds: groupIds,
    };
  } catch (error) {
    console.error('Error fetching WhatsApp settings:', error);
    // Return empty defaults if database error
    return {
      apiUrl: '',
      session: '',
      groupId: '',
      groupIds: [],
    };
  }
}

export default async function WhatsAppPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'admin') {
    redirect('/login');
  }

  const whatsappSettings = await getWhatsAppSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">WhatsApp Integration</h1>
        <p className="text-white/70 mt-1">
          Konfigurasi WhatsApp Gateway untuk mengirim laporan otomatis
        </p>
      </div>

      <WhatsAppSettingsClient initialSettings={whatsappSettings} />
    </div>
  );
}
