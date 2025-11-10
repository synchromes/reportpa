'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, TrendingUp, Activity, Loader2, Plus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDate, formatTime } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface Stats {
  totalReports: number;
  todayReports: number;
  weekReports: number;
  monthReports: number;
}

interface ChartData {
  date: string;
  count: number;
}

interface RecentReport {
  id: number;
  reportDate: Date;
  reportTime: Date;
  locationName: string;
  temperaturePa: number;
  statusPa: string;
  statusMux: string;
  createdAt: Date;
}

interface DashboardData {
  stats: Stats;
  chartData: ChartData[];
  recentReports: RecentReport[];
}

export function PetugasDashboardClient() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/petugas-stats');
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="pt-6">
          <p className="text-white">Error: {error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const { stats, chartData, recentReports } = data;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Normal':
        return <Badge variant="success">Normal</Badge>;
      case 'Abnormal':
        return <Badge variant="warning">Abnormal</Badge>;
      case 'Off':
        return <Badge variant="destructive">Off</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Buat laporan baru dengan cepat</p>
              <p className="text-white text-lg font-semibold mt-1">Laporan Temperature PA</p>
            </div>
            <Button
              onClick={() => router.push('/petugas/reports/create')}
              className="bg-blue-500 hover:bg-blue-600"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Buat Laporan Baru
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Total Laporan</CardTitle>
            <FileText className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.totalReports}</div>
            <p className="text-xs text-white/70 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Semua waktu
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Hari Ini</CardTitle>
            <Activity className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.todayReports}</div>
            <p className="text-xs text-white/70 mt-2">Laporan hari ini</p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Minggu Ini</CardTitle>
            <Calendar className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.weekReports}</div>
            <p className="text-xs text-white/70 mt-2">7 hari terakhir</p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Bulan Ini</CardTitle>
            <Calendar className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.monthReports}</div>
            <p className="text-xs text-white/70 mt-2">Bulan berjalan</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Grafik Laporan (7 Hari Terakhir)</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 && chartData.some(d => d.count > 0) ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.7)" />
                <YAxis stroke="rgba(255,255,255,0.7)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'white' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#60a5fa"
                  strokeWidth={3}
                  dot={{ fill: '#60a5fa', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="w-12 h-12 text-white/30 mb-4" />
              <p className="text-white/70 text-center">Belum ada data laporan dalam 7 hari terakhir</p>
              <Button
                onClick={() => router.push('/petugas/reports/create')}
                className="mt-4 bg-blue-500 hover:bg-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Buat Laporan Pertama
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-white">Laporan Terbaru Saya</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/petugas/reports')}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            Lihat Semua
          </Button>
        </CardHeader>
        <CardContent>
          {recentReports.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/20 hover:bg-white/5">
                    <TableHead className="text-white/90">Tanggal</TableHead>
                    <TableHead className="text-white/90">Waktu</TableHead>
                    <TableHead className="text-white/90">Lokasi</TableHead>
                    <TableHead className="text-white/90">Temp. PA</TableHead>
                    <TableHead className="text-white/90">Status PA</TableHead>
                    <TableHead className="text-white/90">Status MUX</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReports.map((report) => (
                    <TableRow 
                      key={report.id} 
                      className="border-white/10 hover:bg-white/5 cursor-pointer"
                      onClick={() => router.push(`/petugas/reports/${report.id}`)}
                    >
                      <TableCell className="text-white">
                        {formatDate(report.reportDate)}
                      </TableCell>
                      <TableCell className="text-white">{formatTime(report.reportTime)}</TableCell>
                      <TableCell className="text-white">{report.locationName}</TableCell>
                      <TableCell className="text-white">{report.temperaturePa}°C</TableCell>
                      <TableCell>{getStatusBadge(report.statusPa)}</TableCell>
                      <TableCell>{getStatusBadge(report.statusMux)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="w-12 h-12 text-white/30 mb-4" />
              <p className="text-white/70 text-center mb-4">Belum ada laporan</p>
              <Button
                onClick={() => router.push('/petugas/reports/create')}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Buat Laporan Pertama
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
