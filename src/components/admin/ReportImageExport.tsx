'use client';

import { useRef } from 'react';

interface Report {
  id: number;
  reportDate: Date;
  location: { name: string };
  transmisiBrand: string;
  statusMux: string;
  statusPa: string;
  exiter: string;
  powerNominal: number;
  powerReal: number;
  temperaturePa: number;
  serviceDisrupted: string;
  disruptionDescription: string | null;
  mitraMux: string | null;
  isLate: boolean;
  user: { fullName: string };
}

interface Location {
  id: number;
  name: string;
}

interface ReportImageExportProps {
  reports: Report[];
  allLocations: Location[];
  selectedDate: string;
  adminName?: string;
  onGenerated?: (imageUrl: string) => void;
}

export function ReportImageExport({ reports, allLocations, selectedDate, adminName, onGenerated }: ReportImageExportProps) {
  const tableRef = useRef<HTMLDivElement>(null);

  const formatDate = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const getMonthYear = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    }).toUpperCase();
  };

  // Group reports by location
  const reportsByLocation = new Map<string, Report>();
  reports.forEach(report => {
    reportsByLocation.set(report.location.name, report);
  });

  // Get row background color based on status
  const getRowColor = (location: Location, report: Report | undefined) => {
    // Check if location is inactive/off
    const locationData = allLocations.find(l => l.name === location.name);
    if (locationData && (locationData as any).status === 'inactive') {
      // Lokasi OFF - Abu-abu
      return '#CCCCCC'; // Gray
    }
    
    if (!report) {
      // Tidak ada laporan - Kuning cerah
      return '#FFFF00'; // Bright yellow
    }
    
    if (report.serviceDisrupted === 'Ya') {
      // Terjadi gangguan - Merah cerah
      return '#FF0000'; // Bright red
    }
    
    if (report.isLate) {
      // Laporan telat - Orange/Kuning tua
      return '#FFD54F'; // Amber/Orange-yellow (darker than no report yellow)
    }
    
    // Normal - Putih
    return '#FFFFFF';
  };

  // Sort locations: Active with reports first, then no reports, then inactive
  const sortedLocations = [...allLocations].sort((a, b) => {
    const reportA = reportsByLocation.get(a.name);
    const reportB = reportsByLocation.get(b.name);
    const statusA = (a as any).status;
    const statusB = (b as any).status;
    
    // Inactive locations go last
    if (statusA === 'inactive' && statusB !== 'inactive') return 1;
    if (statusA !== 'inactive' && statusB === 'inactive') return -1;
    
    // Among active locations: with reports first
    if (reportA && !reportB) return -1;
    if (!reportA && reportB) return 1;
    
    // Keep original order
    return 0;
  });

  // Get petugas name (admin who exports)
  const petugasName = adminName ? adminName.toUpperCase() : 'TIM TEKNIK';

  return (
    <div ref={tableRef} style={{ padding: '30px', paddingBottom: '180px', backgroundColor: 'white', color: 'black', fontFamily: 'Arial, sans-serif', position: 'relative', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '20px', color: 'black' }}>
        <h1 style={{ fontSize: '14px', fontWeight: 'bold', margin: '5px 0', color: 'black' }}>
          LAPORAN REKAP DAILY REPORT TEMPERATURE PA TRANSMISI KALIMANTAN BARAT
        </h1>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', margin: '5px 0', color: 'black' }}>
          SATUAN TRANSMISI KALIMANTAN BARAT
        </h2>
        <h3 style={{ fontSize: '12px', fontWeight: 'bold', margin: '5px 0', color: 'black' }}>
          BULAN {getMonthYear(selectedDate)}
        </h3>
      </div>

      {/* Info */}
      <div style={{ marginBottom: '15px', fontSize: '11px', color: 'black' }}>
        <div><strong>TIM TEKNIK</strong></div>
        <div><strong>REPORT TRANSMISI DAERAH, {formatDate(selectedDate).toUpperCase()}</strong></div>
      </div>

      {/* Table */}
      <table style={{ 
        width: '100%', 
        borderCollapse: 'collapse', 
        border: '2px solid black',
        fontSize: '9px',
        tableLayout: 'fixed',
      }}>
        <thead>
          <tr style={{ backgroundColor: '#E9ECEF', color: 'black' }}>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '3%', color: 'black' }}>NO.</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '12%', color: 'black' }}>LOKASI TRANSMISI</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '8%', color: 'black' }}>MERK TX</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '6%', color: 'black' }}>STATUS<br/>MUX</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '6%', color: 'black' }}>STATUS<br/>PA<br/>(ALARM)</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '6%', color: 'black' }}>EXCITER</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '7%', color: 'black' }}>POWER<br/>NOMINAL<br/>TX (W)</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '7%', color: 'black' }}>POWER<br/>REAL<br/>(W)</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '8%', color: 'black' }}>TEMPERATURE<br/>PA</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '7%', color: 'black' }}>LAYANAN<br/>TERGANGGU</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '8%', color: 'black' }}>WAKTU<br/>LAYANAN<br/>TERGANGGU</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '10%', color: 'black' }}>DURASI<br/>TERGANGGU</th>
            <th style={{ border: '1px solid black', padding: '8px', fontWeight: 'bold', verticalAlign: 'middle', textAlign: 'center', width: '12%', color: 'black' }}>MITRA MUX</th>
          </tr>
        </thead>
        <tbody>
          {sortedLocations.map((location, index) => {
            const report = reportsByLocation.get(location.name);

            const bgColor = getRowColor(location, report);

            return (
              <tr key={location.id} style={{ backgroundColor: bgColor, color: 'black' }}>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {index + 1}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {location.name.toUpperCase()}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? report.transmisiBrand.toUpperCase() : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? report.statusMux.toUpperCase() : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? report.statusPa : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? report.exiter : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? Number(report.powerNominal) : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? Number(report.powerReal) : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? `${Number(report.temperaturePa)}°C` : ''}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report ? (report.serviceDisrupted === 'Ya' ? 'YA' : '-') : '-'}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report && report.serviceDisrupted === 'Ya' ?
                    new Date(report.reportDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                    : '-'}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', verticalAlign: 'middle', color: 'black' }}>
                  {report && report.serviceDisrupted === 'Ya' && report.disruptionDescription ?
                    report.disruptionDescription
                    : '-'}
                </td>
                <td style={{ border: '1px solid black', padding: '6px', textAlign: 'center', fontSize: '8px', verticalAlign: 'middle', color: 'black' }}>
                  {report?.mitraMux || ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Footer */}
      <div style={{ marginTop: '20px', fontSize: '10px', color: 'black' }}>
        <div><strong>{formatDate(selectedDate).toUpperCase()}</strong></div>
        <div><strong>TIM TEKNIK TRANSMISI</strong></div>
        <div style={{ marginTop: '10px', fontSize: '9px', fontStyle: 'italic' }}>
          Laporan dibuat otomatis dengan Sistem Informasi Pelaporan Suhu Harian
        </div>
        <div style={{ marginTop: '20px' }}>
          <strong>{petugasName}</strong>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute',
        bottom: '30px',
        right: '30px',
        border: '2px solid black',
        fontSize: '9px',
        backgroundColor: 'white',
        color: 'black',
      }}>
        <table style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th colSpan={2} style={{
                border: '1px solid black',
                padding: '5px',
                textAlign: 'center',
                fontWeight: 'bold',
                color: 'black'
              }}>
                *KETERANGAN
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{
                border: '1px solid black',
                padding: '5px',
                backgroundColor: '#FFFFFF',
                width: '80px',
                textAlign: 'center',
                color: 'black'
              }}>&nbsp;</td>
              <td style={{ border: '1px solid black', padding: '5px', color: 'black' }}>NORMAL</td>
            </tr>
            <tr>
              <td style={{
                border: '1px solid black',
                padding: '5px',
                backgroundColor: '#FF0000',
                textAlign: 'center',
                color: 'black'
              }}>&nbsp;</td>
              <td style={{ border: '1px solid black', padding: '5px', color: 'black' }}>TERJADI GANGGUAN</td>
            </tr>
            <tr>
              <td style={{
                border: '1px solid black',
                padding: '5px',
                backgroundColor: '#FFFF00',
                textAlign: 'center',
                color: 'black'
              }}>&nbsp;</td>
              <td style={{ border: '1px solid black', padding: '5px', color: 'black' }}>TIDAK ADA LAPORAN</td>
            </tr>
            <tr>
              <td style={{
                border: '1px solid black',
                padding: '5px',
                backgroundColor: '#CCCCCC',
                textAlign: 'center',
                color: 'black'
              }}>&nbsp;</td>
              <td style={{ border: '1px solid black', padding: '5px', color: 'black' }}>TRANSMISI OFF</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
