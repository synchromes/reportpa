import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get query parameters for filtering
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const locationFilter = searchParams.get('location') || '';
    const userFilter = searchParams.get('user') || '';
    const statusPaFilter = searchParams.get('statusPa') || '';
    const gangguanFilter = searchParams.get('gangguan') || '';

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { user: { fullName: { contains: search } } },
        { user: { nip: { contains: search } } },
        { location: { name: { contains: search } } },
        { location: { code: { contains: search } } },
        { transmisiBrand: { contains: search } },
        { statusPa: { contains: search } },
        { statusMux: { contains: search } },
      ];
    }

    if (dateFrom || dateTo) {
      where.reportDate = {};
      if (dateFrom) {
        where.reportDate.gte = new Date(dateFrom);
      }
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        where.reportDate.lte = toDate;
      }
    }

    if (locationFilter) {
      where.locationId = parseInt(locationFilter);
    }

    if (userFilter) {
      where.userId = parseInt(userFilter);
    }

    if (statusPaFilter) {
      where.statusPa = statusPaFilter;
    }

    if (gangguanFilter) {
      if (gangguanFilter === 'Ya') {
        where.serviceDisrupted = 'Ya';
      } else if (gangguanFilter === 'Tidak') {
        where.serviceDisrupted = 'Tidak';
      }
    }

    // Fetch reports
    const reports = await prisma.report.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            nip: true,
          },
        },
        location: {
          select: {
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        reportDate: 'desc',
      },
    });

    // Prepare data for Excel
    const excelData = reports.map((report, index) => {
      const powerNominal = Number(report.powerNominal) || 0;
      const powerReal = Number(report.powerReal) || 0;
      const efficiency = powerNominal > 0 
        ? ((powerReal / powerNominal) * 100).toFixed(2) 
        : '0.00';

      return {
        'No': index + 1,
        'Tanggal': new Date(report.reportDate).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }),
        'Waktu': new Date(report.reportTime).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        'Lokasi': report.location.name,
        'Kode Lokasi': report.location.code,
        'Petugas': report.user.fullName,
        'NIP': report.user.nip,
        'Transmisi Brand': report.transmisiBrand,
        'Status MUX': report.statusMux,
        'Status PA': report.statusPa,
        'Exiter': report.exiter,
        'Power Nominal (W)': powerNominal,
        'Power Real (W)': powerReal,
        'Efisiensi (%)': efficiency,
        'Temperature PA (°C)': Number(report.temperaturePa) || 0,
        'Gangguan Layanan': report.serviceDisrupted,
        'Keterangan Gangguan': report.disruptionDescription || '-',
        'Mitra MUX': report.mitraMux || '-',
        'Keterangan': report.notes || '-',
      };
    });

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Apply yellow background to late reports
    reports.forEach((report, index) => {
      if (report.isLate) {
        const rowNum = index + 2; // +2 because: +1 for 0-based to 1-based, +1 for header row
        const range = worksheet['!ref'];
        if (range) {
          const decoded = XLSX.utils.decode_range(range);
          for (let col = decoded.s.c; col <= decoded.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: rowNum - 1, c: col });
            if (worksheet[cellAddress]) {
              worksheet[cellAddress].s = {
                fill: {
                  fgColor: { rgb: 'FFF9C4' } // Light yellow color
                }
              };
            }
          }
        }
      }
    });

    // Set column widths
    const columnWidths = [
      { wch: 5 },  // No
      { wch: 15 }, // Tanggal
      { wch: 8 },  // Waktu
      { wch: 25 }, // Lokasi
      { wch: 12 }, // Kode Lokasi
      { wch: 25 }, // Petugas
      { wch: 15 }, // NIP
      { wch: 18 }, // Transmisi Brand
      { wch: 12 }, // Status MUX
      { wch: 12 }, // Status PA
      { wch: 10 }, // Exiter
      { wch: 15 }, // Power Nominal
      { wch: 15 }, // Power Real
      { wch: 12 }, // Efisiensi
      { wch: 18 }, // Temperature PA
      { wch: 15 }, // Gangguan Layanan
      { wch: 30 }, // Keterangan Gangguan
      { wch: 30 }, // Mitra MUX
      { wch: 30 }, // Keterangan
    ];
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Temperature PA');

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Generate filename
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `Laporan_Temperature_PA_${dateStr}.xlsx`;

    // Return file
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}
