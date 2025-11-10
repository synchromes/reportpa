import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import axios from 'axios';

export async function POST(request: NextRequest) {
  try {
    // Authentication check
    const userSession = await getServerSession(authOptions);

    if (!userSession || userSession.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { apiUrl, session, groupId, groupIds } = body;

    // Support both groupId (single) and groupIds (array) - use first group for test
    const testGroupId = (groupIds && groupIds.length > 0) ? groupIds[0] : groupId;

    // Validate inputs
    if (!apiUrl || !session || !testGroupId) {
      return NextResponse.json({
        success: false,
        message: 'API URL, Session, dan Group ID harus diisi',
      }, { status: 400 });
    }

    // Create test message
    const testMessage = `🧪 *Test Message from Report PA System*

📅 ${new Date().toLocaleString('id-ID')}

✅ WhatsApp Integration berhasil dikonfigurasi!

_Pesan ini dikirim otomatis untuk testing koneksi._`;

    // Send via WhatsApp Gateway
    // Format berdasarkan guide: GET /message/send-text
    try {
      const response = await axios.get(`${apiUrl}/message/send-text`, {
        params: {
          session: session,
          to: testGroupId,
          text: testMessage,
          is_group: 'true',
        },
        timeout: 15000, // 15 seconds
      });

      // Log response for debugging
      console.log('WhatsApp Gateway Response:', {
        status: response.status,
        data: response.data,
      });

      // Check if success
      // Success jika: 1) HTTP 200, 2) data.success = true, 3) status = 'success', atau 4) tidak ada error
      const isSuccess = response.status === 200 || 
                        response.data?.success === true || 
                        response.data?.status === 'success' ||
                        !response.data?.error;
      
      if (isSuccess) {
        return NextResponse.json({
          success: true,
          message: '✅ Test message berhasil dikirim ke WhatsApp!',
          details: {
            messageId: response.data?.messageId || response.data?.id || 'sent',
            timestamp: new Date().toISOString(),
            rawResponse: response.data,
          },
        });
      } else {
        return NextResponse.json({
          success: false,
          message: '❌ Gagal mengirim message',
          details: response.data,
        });
      }

    } catch (error: any) {
      console.error('Send message error:', error);

      // Handle specific errors
      if (error.response) {
        // Gateway responded with error
        const errorMessage = error.response.data?.message || error.response.data?.error || 'Unknown error';
        
        if (errorMessage.includes('session')) {
          return NextResponse.json({
            success: false,
            message: '❌ Session tidak ditemukan atau belum authenticated',
            details: {
              error: errorMessage,
              suggestion: 'Pastikan session sudah di-scan QR code dan status AUTHENTICATED',
            },
          });
        }

        if (errorMessage.includes('group') || errorMessage.includes('not found')) {
          return NextResponse.json({
            success: false,
            message: '❌ Group tidak ditemukan',
            details: {
              error: errorMessage,
              suggestion: 'Pastikan bot sudah join group dan Group ID benar',
            },
          });
        }

        return NextResponse.json({
          success: false,
          message: '❌ Gagal mengirim message',
          details: {
            error: errorMessage,
            httpCode: error.response.status,
          },
        });
      }

      // Network errors
      if (error.code === 'ECONNREFUSED') {
        return NextResponse.json({
          success: false,
          message: '❌ Gateway tidak dapat diakses',
          details: {
            error: 'Connection refused',
            suggestion: 'Pastikan WhatsApp Gateway service running',
          },
        });
      }

      if (error.code === 'ETIMEDOUT') {
        return NextResponse.json({
          success: false,
          message: '❌ Request timeout',
          details: {
            error: 'Timeout',
            suggestion: 'Gateway terlalu lama merespons, coba lagi',
          },
        });
      }

      // Generic error
      return NextResponse.json({
        success: false,
        message: '❌ Gagal mengirim test message',
        details: {
          error: error.message,
          code: error.code,
        },
      });
    }

  } catch (error: any) {
    console.error('Test send error:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      details: error.message,
    }, { status: 500 });
  }
}
