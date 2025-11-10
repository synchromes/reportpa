import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import axios from 'axios';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Authentication check: either admin user OR internal call with secret
    const internalSecret = request.headers.get('x-internal-secret');
    const isInternalCall = internalSecret === process.env.NEXTAUTH_SECRET;

    if (!isInternalCall) {
      const userSession = await getServerSession(authOptions);

      if (!userSession || userSession.user.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const body = await request.json();
    const { imageBase64, date } = body;

    if (!imageBase64) {
      return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
    }

    // Get WhatsApp configuration from database
    let WHATSAPP_API_URL = '';
    let WHATSAPP_SESSION = '';
    let WHATSAPP_GROUP_IDS: string[] = [];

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

      WHATSAPP_API_URL = settingsMap['WHATSAPP_API_URL'];
      WHATSAPP_SESSION = settingsMap['WHATSAPP_SESSION'];
      
      // Parse groupIds from JSON
      try {
        const groupIdsStr = settingsMap['WHATSAPP_GROUP_IDS'];
        if (groupIdsStr) {
          WHATSAPP_GROUP_IDS = JSON.parse(groupIdsStr);
        } else if (settingsMap['WHATSAPP_GROUP_ID']) {
          WHATSAPP_GROUP_IDS = [settingsMap['WHATSAPP_GROUP_ID']];
        }
      } catch (e) {
        WHATSAPP_GROUP_IDS = settingsMap['WHATSAPP_GROUP_ID'] ? [settingsMap['WHATSAPP_GROUP_ID']] : [];
      }
    } catch (dbError) {
      console.error('Database error fetching WhatsApp settings:', dbError);
      return NextResponse.json({ 
        error: 'Gagal mengambil konfigurasi WhatsApp dari database.' 
      }, { status: 500 });
    }

    if (!WHATSAPP_API_URL || !WHATSAPP_SESSION || WHATSAPP_GROUP_IDS.length === 0) {
      return NextResponse.json({ 
        error: 'WhatsApp belum dikonfigurasi. Silakan atur di menu WhatsApp Integration.' 
      }, { status: 500 });
    }

    // Remove data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    
    // Convert base64 to buffer
    const imageBuffer = Buffer.from(base64Data, 'base64');

    // Save to temporary file in public folder
    const fs = require('fs');
    const path = require('path');
    const publicDir = path.join(process.cwd(), 'public', 'temp');
    
    // Create temp directory if not exists
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Generate unique filename
    const filename = `report-${date || Date.now()}-${Math.random().toString(36).substring(7)}.png`;
    const filePath = path.join(publicDir, filename);
    
    // Write file
    fs.writeFileSync(filePath, imageBuffer);

    // Generate public URL
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3002';
    const imageUrl = `${baseUrl}/temp/${filename}`;

    // Add caption
    const caption = `📊 *LAPORAN HARIAN TRANSMISI TVRI*\n\nTanggal: ${formatDate(date)}\n\n✅ Laporan otomatis dari Sistem Pelaporan TVRI`;

    // Send to all WhatsApp Groups
    const sendResults: any[] = [];
    let successCount = 0;
    let failCount = 0;

    for (const groupId of WHATSAPP_GROUP_IDS) {
      try {
        const response = await axios.get(`${WHATSAPP_API_URL}/message/send-image`, {
          params: {
            session: WHATSAPP_SESSION,
            to: groupId,
            text: caption,
            image_url: imageUrl,
            is_group: 'true',
          },
          timeout: 30000, // 30 seconds timeout
        });

        // Log response for debugging
        console.log(`WhatsApp Gateway Image Response (${groupId}):`, {
          status: response.status,
          data: response.data,
        });

        // Check if success
        const isSuccess = response.status === 200 || 
                          response.data?.success === true || 
                          response.data?.status === 'success' ||
                          !response.data?.error;

        if (isSuccess) {
          successCount++;
          sendResults.push({ groupId, success: true, response: response.data });
        } else {
          failCount++;
          sendResults.push({ groupId, success: false, error: response.data });
        }
      } catch (error: any) {
        failCount++;
        sendResults.push({ 
          groupId, 
          success: false, 
          error: error.message || 'Failed to send'
        });
        console.error(`Failed to send to group ${groupId}:`, error.message);
      }
    }

    // Cleanup: delete file after 5 minutes
    setTimeout(() => {
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        console.error('Failed to cleanup temp file:', err);
      }
    }, 5 * 60 * 1000); // 5 minutes

    // Return results
    if (successCount > 0) {
      return NextResponse.json({ 
        success: true, 
        message: `Image berhasil dikirim ke ${successCount} dari ${WHATSAPP_GROUP_IDS.length} group WhatsApp`,
        details: {
          total: WHATSAPP_GROUP_IDS.length,
          success: successCount,
          failed: failCount,
          results: sendResults,
        }
      });
    } else {
      return NextResponse.json({ 
        error: 'Gagal mengirim ke semua WhatsApp groups',
        details: {
          total: WHATSAPP_GROUP_IDS.length,
          success: successCount,
          failed: failCount,
          results: sendResults,
        }
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('WhatsApp send error:', error);
    return NextResponse.json({ 
      error: 'Failed to send to WhatsApp', 
      details: error.message 
    }, { status: 500 });
  }
}

// Helper to format date
function formatDate(dateString: string) {
  if (!dateString) return new Date().toLocaleDateString('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}
