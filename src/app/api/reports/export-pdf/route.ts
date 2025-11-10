import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Add autoTable to jsPDF type
declare module 'jspdf' {
  interface jsPDF {
    autoTable: typeof autoTable;
  }
}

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

    // Calculate statistics
    const totalReports = reports.length;
    const temperatures = reports.map(r => Number(r.temperaturePa)).filter(t => !isNaN(t) && t > 0);
    const avgTemp = temperatures.length > 0 
      ? (temperatures.reduce((a, b) => a + b, 0) / temperatures.length).toFixed(1)
      : '0.0';
    const minTemp = temperatures.length > 0 ? Math.min(...temperatures).toFixed(1) : '0.0';
    const maxTemp = temperatures.length > 0 ? Math.max(...temperatures).toFixed(1) : '0.0';
    const withDisruption = reports.filter(r => r.serviceDisrupted === 'Ya').length;

    // Create PDF
    const doc = new jsPDF('landscape', 'mm', 'a4');
    
    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN TEMPERATURE POWER AMPLIFIER', doc.internal.pageSize.width / 2, 15, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const currentDate = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    doc.text(`Tanggal Export: ${currentDate}`, doc.internal.pageSize.width / 2, 22, { align: 'center' });

    // Filter info
    let filterText = 'Filter: ';
    const filters = [];
    if (dateFrom) filters.push(`Dari ${new Date(dateFrom).toLocaleDateString('id-ID')}`);
    if (dateTo) filters.push(`Sampai ${new Date(dateTo).toLocaleDateString('id-ID')}`);
    if (locationFilter) filters.push(`Lokasi ID: ${locationFilter}`);
    if (userFilter) filters.push(`User ID: ${userFilter}`);
    if (statusPaFilter) filters.push(`Status PA: ${statusPaFilter}`);
    if (gangguanFilter) filters.push(`Gangguan: ${gangguanFilter}`);
    
    if (filters.length > 0) {
      filterText += filters.join(', ');
      doc.setFontSize(8);
      doc.text(filterText, 14, 28);
    }

    // Statistics Box
    const statsY = filters.length > 0 ? 35 : 30;
    doc.setFillColor(240, 240, 240);
    doc.rect(14, statsY, 270, 18, 'F');
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('STATISTIK:', 16, statsY + 5);
    
    doc.setFont('helvetica', 'normal');
    const stats = [
      `Total Laporan: ${totalReports}`,
      `Suhu Rata-rata: ${avgTemp}°C`,
      `Suhu Min: ${minTemp}°C`,
      `Suhu Max: ${maxTemp}°C`,
      `Ada Gangguan: ${withDisruption}`,
    ];
    
    stats.forEach((stat, index) => {
      doc.text(stat, 50 + (index * 50), statsY + 5);
    });

    // Separator line
    doc.setDrawColor(200, 200, 200);
    doc.line(14, statsY + 20, 284, statsY + 20);

    // Table data
    const tableData = reports.map((report, index) => {
      const powerNominal = Number(report.powerNominal) || 0;
      const powerReal = Number(report.powerReal) || 0;
      const efficiency = powerNominal > 0 
        ? ((powerReal / powerNominal) * 100).toFixed(1) 
        : '0.0';

      return [
        index + 1,
        new Date(report.reportDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        new Date(report.reportTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        report.location.name.length > 15 ? report.location.name.substring(0, 15) + '...' : report.location.name,
        report.user.fullName.length > 15 ? report.user.fullName.substring(0, 15) + '...' : report.user.fullName,
        report.transmisiBrand.length > 12 ? report.transmisiBrand.substring(0, 12) + '...' : report.transmisiBrand,
        report.statusPa,
        `${powerNominal}W`,
        `${powerReal}W`,
        `${efficiency}%`,
        `${Number(report.temperaturePa) || 0}°C`,
        report.serviceDisrupted,
      ];
    });

    // AutoTable
    autoTable(doc, {
      startY: statsY + 25,
      head: [[
        'No',
        'Tanggal',
        'Waktu',
        'Lokasi',
        'Petugas',
        'Transmisi',
        'Status PA',
        'P.Nom',
        'P.Real',
        'Efis',
        'Temp',
        'Gangguan',
      ]],
      body: tableData,
      styles: {
        fontSize: 7,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center',
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },   // No
        1: { halign: 'center', cellWidth: 18 },  // Tanggal
        2: { halign: 'center', cellWidth: 14 },  // Waktu
        3: { halign: 'left', cellWidth: 30 },    // Lokasi
        4: { halign: 'left', cellWidth: 30 },    // Petugas
        5: { halign: 'left', cellWidth: 25 },    // Transmisi
        6: { halign: 'center', cellWidth: 18 },  // Status PA
        7: { halign: 'right', cellWidth: 18 },   // P.Nom
        8: { halign: 'right', cellWidth: 18 },   // P.Real
        9: { halign: 'right', cellWidth: 15 },   // Efis
        10: { halign: 'right', cellWidth: 15 },  // Temp
        11: { halign: 'center', cellWidth: 18 }, // Gangguan
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      margin: { left: 14, right: 14 },
    });

    // Footer with page numbers
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Halaman ${i} dari ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
      doc.text(
        'Sistem Informasi Pelaporan Suhu Pemancar Harian',
        14,
        doc.internal.pageSize.height - 10
      );
    }

    // Generate buffer
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

    // Generate filename
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `Laporan_Temperature_PA_${dateStr}.pdf`;

    // Return file
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error('PDF Export error:', error);
    return NextResponse.json({ error: 'Failed to export PDF' }, { status: 500 });
  }
}
