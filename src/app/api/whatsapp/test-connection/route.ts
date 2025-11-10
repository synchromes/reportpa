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
    const { apiUrl, session } = body;

    if (!apiUrl) {
      return NextResponse.json({
        success: false,
        message: 'API URL is required',
      }, { status: 400 });
    }

    // Test 1: Check if API is accessible
    // Try to access actual endpoint that exists: /message/send-text with dummy params
    try {
      const response = await axios.get(`${apiUrl}/message/send-text`, {
        params: {
          session: session || 'test',
          to: '6281234567890',
          text: 'test',
          is_group: 'false',
        },
        timeout: 10000, // 10 seconds
        validateStatus: (status) => true, // Don't throw on any status, we'll handle it
      });

      // Log for debugging
      console.log('Gateway Test Response:', {
        status: response.status,
        statusText: response.statusText,
        data: response.data,
      });

      // Check if response shows gateway is running
      // Even if session not found (401), it means gateway is accessible
      if (response.status >= 200 && response.status < 300) {
        // Success - Gateway is accessible
        let sessionStatus = null;
        
        // Test 2: Check session status (if session provided)
        if (session) {
          try {
            const sessionResponse = await axios.get(`${apiUrl}/session/status/${session}`, {
              timeout: 5000,
            });
            sessionStatus = sessionResponse.data;
          } catch (sessionError: any) {
            console.log('Session check failed:', sessionError.message);
          }
        }

        return NextResponse.json({
          success: true,
          message: 'WhatsApp Gateway terkoneksi!',
          details: {
            //httpCode: response.status,
            session: session || 'Not tested',
            //status: sessionStatus?.status || 'Unknown',
            apiVersion: response.data?.version || 'Unknown',
          },
        });
      } else if (response.status === 401 || response.status === 403) {
        // Unauthorized/Forbidden - BUT Gateway is accessible!
        return NextResponse.json({
          success: true,
          message: 'WhatsApp Gateway terkoneksi (Session tidak terautentikasi)',
          details: {
            httpCode: response.status,
            session: session || 'Not tested',
            status: 'Not authenticated',
            suggestion: 'Gateway berjalan, tapi session belum di-scan QR code',
          },
        });
      } else if (response.status >= 500) {
        // Server error
        return NextResponse.json({
          success: false,
          message: 'Gateway server error',
          details: {
            httpCode: response.status,
            error: 'SERVER_ERROR',
            suggestion: 'Gateway mengalami error. Check Gateway logs.',
          },
        });
      } else {
        // Other errors
        return NextResponse.json({
          success: false,
          message: `Gateway returned error status: ${response.status}`,
          details: {
            httpCode: response.status,
            statusText: response.statusText,
            suggestion: 'Check Gateway configuration',
          },
        });
      }

    } catch (error: any) {
      if (error.code === 'ECONNREFUSED') {
        return NextResponse.json({
          success: false,
          message: 'Gateway tidak bisa diakses - Connection refused',
          details: {
            error: 'ECONNREFUSED',
            suggestion: 'Pastikan WhatsApp Gateway service sedang berjalan',
          },
        });
      }

      if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
        return NextResponse.json({
          success: false,
          message: '❌ Gateway timeout - Cannot reach server',
          details: {
            error: error.code,
            suggestion: 'Check URL dan network connection',
          },
        });
      }

      return NextResponse.json({
        success: false,
        message: 'Gagal mengakses WhatsApp Gateway',
        details: {
          error: error.message,
          code: error.code,
        },
      });
    }

  } catch (error: any) {
    console.error('Test connection error:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      details: error.message,
    }, { status: 500 });
  }
}
