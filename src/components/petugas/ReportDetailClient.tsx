'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, MapPin, Calendar, Clock, Thermometer, Zap, Image as ImageIcon } from 'lucide-react';
import { formatDate, formatTime, formatDateTime } from '@/lib/utils';

interface Report {
  id: number;
  reportDate: Date;
  reportTime: Date;
  transmisiBrand: string;
  statusMux: string;
  statusPa: string;
  exiter: string;
  powerNominal: number;
  powerReal: number;
  temperaturePa: number;
  serviceDisrupted: string;
  disruptionTime: Date | null;
  disruptionDuration: number | null;
  disruptionDescription: string | null;
  mitraMux: string;
  photo: string | null;
  photos: string | null;
  isLate: boolean;
  notes: string | null;
  createdAt: Date;
  user: {
    fullName: string;
    nip: string;
  };
  location: {
    name: string;
    code: string;
    address: string | null;
  };
}

interface Props {
  reportId: string;
  isAdmin?: boolean;
}

export function ReportDetailClient({ reportId, isAdmin = false }: Props) {
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`/api/reports/${reportId}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Laporan tidak ditemukan');
        }
        throw new Error('Gagal memuat laporan');
      }
      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Normal') {
      return <Badge variant="success">Normal</Badge>;
    } else if (status.includes('F')) {
      return <Badge variant="warning">{status}</Badge>;
    } else if (status === 'Abnormal') {
      return <Badge variant="warning">Abnormal</Badge>;
    } else if (status === 'Off') {
      return <Badge variant="destructive">Off</Badge>;
    }
    return <Badge>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <p className="text-white font-medium">{error || 'Laporan tidak ditemukan'}</p>
            <Button
              onClick={() => router.push(isAdmin ? '/admin/reports' : '/petugas/reports')}
              variant="outline"
              className="mt-4 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Daftar Laporan
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            onClick={() => router.push(isAdmin ? '/admin/reports' : '/petugas/reports')}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-white">Detail Laporan</h1>
            {report.isLate && (
              <span className="px-3 py-1 bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-sm font-semibold rounded-full">
                ⚠️ TELAT
              </span>
            )}
          </div>
          <p className="text-white/70 mt-1">
            Laporan #{report.id} - {formatDate(report.reportDate)}
          </p>
        </div>
      </div>
      
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between text-sm">
            <div>
              <p className="text-white/70">Dilaporkan oleh</p>
              <p className="text-white font-medium">
                {report.user.fullName} ({report.user.nip})
              </p>
            </div>
            <div className="text-right">
              <p className="text-white/70">Waktu Pelaporan</p>
              <p className="text-white font-medium">{formatDateTime(report.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <MapPin className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-white/70 text-sm">Lokasi</p>
                <p className="text-white font-semibold">{report.location.name}</p>
                <p className="text-white/50 text-xs">{report.location.code}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-white/70 text-sm">Tanggal & Waktu</p>
                <p className="text-white font-semibold">{formatDate(report.reportDate)}</p>
                <p className="text-white/50 text-xs">{formatTime(report.reportTime)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Thermometer className="w-8 h-8 text-red-400" />
              <div>
                <p className="text-white/70 text-sm">Temperature PA</p>
                <p className="text-white font-semibold text-2xl">{report.temperaturePa}°C</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Equipment Info */}
          <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Informasi Peralatan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-white/70 text-sm">Transmisi Brand</p>
                <p className="text-white font-medium">{report.transmisiBrand}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/70 text-sm">Status MUX</p>
                  <div className="mt-1">{getStatusBadge(report.statusMux)}</div>
                </div>
                <div>
                  <p className="text-white/70 text-sm">Status PA (Alarm)</p>
                  <div className="mt-1">{getStatusBadge(report.statusPa)}</div>
                </div>
              </div>

              <div>
                <p className="text-white/70 text-sm">Exiter</p>
                <p className="text-white font-medium">{report.exiter}</p>
              </div>

              <div>
                <p className="text-white/70 text-sm">Mitra Mux</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {report.mitraMux ? (
                    report.mitraMux.split(', ').map((mitra, index) => (
                      <Badge key={index} variant="outline" className="text-white">
                        {mitra}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-white/50 text-sm">-</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Power Data */}
          <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Data Power
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/70 text-sm">Power Nominal</p>
                  <p className="text-white font-semibold text-xl">{report.powerNominal} W</p>
                </div>
                <div>
                  <p className="text-white/70 text-sm">Power Real</p>
                  <p className="text-white font-semibold text-xl">{report.powerReal} W</p>
                </div>
              </div>

              <div>
                <p className="text-white/70 text-sm">Efisiensi</p>
                <p className="text-white font-semibold text-xl">
                  {((report.powerReal / report.powerNominal) * 100).toFixed(1)}%
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Photo - Multiple Photos Support */}
          <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Foto Laporan
                {report.photos && JSON.parse(report.photos || '[]').length > 1 && (
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                    {JSON.parse(report.photos || '[]').length} foto
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {report.photos ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {JSON.parse(report.photos || '[]').map((photoUrl: string, index: number) => (
                    <div key={index} className="relative group">
                      <div className="relative aspect-video bg-black/20 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500/50 transition"
                        onClick={() => window.open(photoUrl, '_blank')}
                      >
                        <img
                          src={photoUrl}
                          alt={`Foto ${index + 1}`}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                          {index + 1}/{JSON.parse(report.photos || '[]').length}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : report.photo ? (
                <div className="relative aspect-video bg-black/20 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => window.open(report.photo!, '_blank')}
                >
                  <img
                    src={report.photo}
                    alt="Foto Laporan"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <p className="text-white/50 italic">Tidak ada foto</p>
              )}
              <p className="text-xs text-white/50 mt-2">
                Klik foto untuk memperbesar
              </p>
            </CardContent>
          </Card>

          {/* Gangguan */}
          {report.serviceDisrupted === 'Ya' && (
            <Card className="glass-card backdrop-blur-xl bg-yellow-500/10 border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-white">⚠️ Gangguan Siaran</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {report.disruptionTime && (
                  <div>
                    <p className="text-white/70 text-sm">Waktu Gangguan</p>
                    <p className="text-white font-medium">{formatTime(report.disruptionTime)}</p>
                  </div>
                )}

                {report.disruptionDuration && (
                  <div>
                    <p className="text-white/70 text-sm">Durasi</p>
                    <p className="text-white font-medium">{report.disruptionDuration} menit</p>
                  </div>
                )}

                {report.disruptionDescription && (
                  <div>
                    <p className="text-white/70 text-sm">Keterangan</p>
                    <p className="text-white">{report.disruptionDescription}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {report.notes && (
            <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Catatan</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white whitespace-pre-wrap">{report.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Footer Info */}
      
    </div>
  );
}
