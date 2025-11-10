import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * API endpoint for auto export cron job
 * This should be called every hour by a cron service (e.g., Vercel Cron, external cron)
 *
 * Example cron setup:
 * - Vercel cron: Add to vercel.json
 * - External: curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/whatsapp/auto-export every hour
 */
export async function GET(request: NextRequest) {
  try {
    // Cron authentication check
    const authHeader = request.headers.get('authorization');
    const expectedAuth = `Bearer ${process.env.NEXTAUTH_SECRET}`;

    if (authHeader !== expectedAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if auto export is enabled
    const autoExportSetting = await prisma.setting.findUnique({
      where: { settingKey: 'whatsapp_auto_export' }
    });

    if (autoExportSetting?.settingValue !== 'true') {
      return NextResponse.json({
        success: false,
        message: 'Auto export is disabled',
        exported: false
      });
    }

    // Get export time setting
    const exportTimeSetting = await prisma.setting.findUnique({
      where: { settingKey: 'whatsapp_export_time' }
    });

    const exportTime = exportTimeSetting?.settingValue || '16:00';
    const [targetHour, targetMinute] = exportTime.split(':').map(Number);

    // Get current time (server time)
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Check if it's time to export (within the same hour and minute)
    if (currentHour === targetHour && currentMinute >= targetMinute && currentMinute < targetMinute + 5) {
      // It's time to export! Check if we already exported today
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Check for existing export log today
      const existingExport = await prisma.setting.findUnique({
        where: { settingKey: 'whatsapp_last_export_date' }
      });

      const lastExportDate = existingExport?.settingValue || '';
      const todayStr = today.toISOString().split('T')[0];

      if (lastExportDate === todayStr) {
        return NextResponse.json({
          success: false,
          message: 'Already exported today',
          exported: false,
          lastExport: lastExportDate
        });
      }

      // Time to export! Call the export function
      const exportResult = await exportReportsToWhatsApp();

      if (exportResult.success) {
        // Update last export date
        await prisma.setting.upsert({
          where: { settingKey: 'whatsapp_last_export_date' },
          update: { settingValue: todayStr },
          create: {
            settingKey: 'whatsapp_last_export_date',
            settingValue: todayStr,
            description: 'Last date when auto export was executed'
          }
        });

        return NextResponse.json({
          success: true,
          message: 'Reports exported successfully',
          exported: true,
          exportDate: todayStr,
          details: exportResult
        });
      } else {
        return NextResponse.json({
          success: false,
          message: 'Export failed',
          exported: false,
          error: exportResult.error
        }, { status: 500 });
      }
    }

    // Not time yet
    return NextResponse.json({
      success: false,
      message: `Not time yet. Scheduled: ${exportTime}, Current: ${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`,
      exported: false,
      scheduledTime: exportTime,
      currentTime: `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`
    });

  } catch (error: any) {
    console.error('Auto export error:', error);
    return NextResponse.json({
      success: false,
      message: 'Auto export failed',
      exported: false,
      error: error.message
    }, { status: 500 });
  }
}

/**
 * Export today's reports to WhatsApp as PNG image
 */
async function exportReportsToWhatsApp() {
  try {
    // Get today's date
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD

    // Generate PNG using server-side render
    const imageBase64 = await generateReportImage(dateStr);

    if (!imageBase64) {
      return {
        success: false,
        error: 'Failed to generate report image'
      };
    }

    // Send image to WhatsApp using existing send-image endpoint
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/whatsapp/send-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-secret': process.env.NEXTAUTH_SECRET || ''
      },
      body: JSON.stringify({
        imageBase64: imageBase64,
        date: dateStr
      })
    });

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        message: 'Report image sent successfully',
        details: result.details
      };
    } else {
      return {
        success: false,
        error: result.error || 'Failed to send image'
      };
    }

  } catch (error: any) {
    console.error('Export to WhatsApp error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate report image using puppeteer
 */
async function generateReportImage(date: string): Promise<string | null> {
  try {
    const puppeteer = require('puppeteer');

    // Get report data
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all locations
    const locations = await prisma.location.findMany({
      orderBy: { name: 'asc' }
    });

    // Get reports for today
    const reports = await prisma.report.findMany({
      where: {
        reportDate: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      include: {
        user: {
          select: {
            fullName: true
          }
        },
        location: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        reportTime: 'asc'
      }
    });

    if (reports.length === 0) {
      return null;
    }

    // Generate HTML table
    const html = generateHTMLTable(locations, reports, date);

    // Launch puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setContent(html);
    await page.setViewport({ width: 1200, height: 800 });

    // Take screenshot
    const screenshot = await page.screenshot({
      type: 'png',
      fullPage: true
    });

    await browser.close();

    // Convert buffer to base64
    const base64 = screenshot.toString('base64');
    return `data:image/png;base64,${base64}`;

  } catch (error: any) {
    console.error('Generate image error:', error);
    return null;
  }
}

/**
 * Generate HTML table for report
 */
function generateHTMLTable(locations: any[], reports: any[], date: string): string {
  const dateFormatted = new Date(date).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  let html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h2 {
      text-align: center;
      color: #1e40af;
      margin-bottom: 10px;
    }
    .date {
      text-align: center;
      color: #666;
      margin-bottom: 20px;
      font-size: 14px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: center;
    }
    th {
      background-color: #1e40af;
      color: white;
      font-weight: bold;
    }
    tr:nth-child(even) {
      background-color: #f9fafb;
    }
    .location-header {
      background-color: #3b82f6;
      color: white;
      font-weight: bold;
      text-align: left;
    }
    .no-data {
      color: #999;
      font-style: italic;
    }
    .status-normal {
      color: #16a34a;
      font-weight: bold;
    }
    .status-abnormal {
      color: #dc2626;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="container">
    <h2>📊 LAPORAN HARIAN TRANSMISI TVRI</h2>
    <div class="date">${dateFormatted}</div>
    <table>
      <thead>
        <tr>
          <th style="width: 5%">No</th>
          <th style="width: 15%">Lokasi</th>
          <th style="width: 8%">Jam</th>
          <th style="width: 15%">Petugas</th>
          <th style="width: 10%">Merk</th>
          <th style="width: 7%">Mux</th>
          <th style="width: 7%">PA</th>
          <th style="width: 10%">Exiter</th>
          <th style="width: 10%">Power (W)</th>
          <th style="width: 8%">Suhu (°C)</th>
          <th style="width: 10%">Gangguan</th>
        </tr>
      </thead>
      <tbody>
  `;

  let rowNum = 1;
  locations.forEach(location => {
    const locationReports = reports.filter(r => r.location.name === location.name);

    html += `
      <tr class="location-header">
        <td colspan="11">${location.name}</td>
      </tr>
    `;

    if (locationReports.length === 0) {
      html += `
        <tr>
          <td colspan="11" class="no-data">Tidak ada laporan</td>
        </tr>
      `;
    } else {
      locationReports.forEach(report => {
        const time = new Date(report.reportTime).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit'
        });

        const muxClass = report.statusMux === 'Normal' ? 'status-normal' : 'status-abnormal';
        const paClass = report.statusPa === 'Normal' ? 'status-normal' : 'status-abnormal';
        const gangguan = report.serviceDisrupted === 'Ya' ? '⚠️ Ya' : '✅ Tidak';

        html += `
          <tr>
            <td>${rowNum}</td>
            <td style="text-align: left">${location.name}</td>
            <td>${time}</td>
            <td style="text-align: left">${report.user.fullName}</td>
            <td>${report.transmisiBrand}</td>
            <td class="${muxClass}">${report.statusMux}</td>
            <td class="${paClass}">${report.statusPa}</td>
            <td>${report.exiter || '-'}</td>
            <td>${report.powerReal} / ${report.powerNominal}</td>
            <td>${report.temperaturePa}</td>
            <td>${gangguan}</td>
          </tr>
        `;
        rowNum++;
      });
    }
  });

  html += `
      </tbody>
    </table>
    <div style="margin-top: 20px; text-align: center; color: #666; font-size: 12px;">
      🤖 Laporan otomatis dari Sistem Pelaporan TVRI
    </div>
  </div>
</body>
</html>
  `;

  return html;
}
