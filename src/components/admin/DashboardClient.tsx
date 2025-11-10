'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, MapPin, FileText, Activity, TrendingUp, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatDate, formatTime } from '@/lib/utils';

interface Stats {
  totalReports: number;
  totalUsers: number;
  totalLocations: number;
  todayReports: number;
}

interface ChartData {
  date: string;
  count: number;
}

interface RecentReport {
  id: number;
  reportDate: Date;
  reportTime: Date;
  userName: string;
  locationName: string;
  temperaturePa: number;
  statusPa: string;
  createdAt: Date;
}

interface ActiveUser {
  fullName: string;
  locationName: string;
  reportCount: number;
}

interface DashboardData {
  stats: Stats;
  chartData: ChartData[];
  recentReports: RecentReport[];
  activeUsers: ActiveUser[];
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/stats');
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

  const { stats, chartData, recentReports, activeUsers } = data;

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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Total Laporan</CardTitle>
            <FileText className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.totalReports.toLocaleString()}</div>
            <p className="text-xs text-white/70 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Semua waktu
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Petugas Aktif</CardTitle>
            <Users className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
            <p className="text-xs text-white/70 mt-2">Status aktif</p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Lokasi</CardTitle>
            <MapPin className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.totalLocations}</div>
            <p className="text-xs text-white/70 mt-2">Satuan transmisi</p>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 hover:bg-white/15 transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Hari Ini</CardTitle>
            <Activity className="h-5 w-5 text-white/70" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{stats.todayReports}</div>
            <p className="text-xs text-white/70 mt-2">Laporan baru</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Grafik Laporan (7 Hari Terakhir)</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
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
                    strokeWidth={2}
                    dot={{ fill: '#60a5fa', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-white/70 text-center py-12">Belum ada data laporan</p>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Petugas Teraktif (7 Hari)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeUsers.length > 0 ? (
                activeUsers.map((user, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-white font-medium">{user.fullName}</p>
                      <p className="text-white/60 text-sm">{user.locationName}</p>
                    </div>
                    <Badge variant="secondary" className="bg-blue-500/20 text-blue-300">
                      {user.reportCount} laporan
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-white/70 text-center py-8">Belum ada data</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Laporan Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          {recentReports.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/20 hover:bg-white/5">
                    <TableHead className="text-white/90">Tanggal</TableHead>
                    <TableHead className="text-white/90">Waktu</TableHead>
                    <TableHead className="text-white/90">Petugas</TableHead>
                    <TableHead className="text-white/90">Lokasi</TableHead>
                    <TableHead className="text-white/90">Temp. PA</TableHead>
                    <TableHead className="text-white/90">Status PA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentReports.map((report) => (
                    <TableRow key={report.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">
                        {formatDate(report.reportDate)}
                      </TableCell>
                      <TableCell className="text-white">{formatTime(report.reportTime)}</TableCell>
                      <TableCell className="text-white">{report.userName}</TableCell>
                      <TableCell className="text-white">{report.locationName}</TableCell>
                      <TableCell className="text-white">{report.temperaturePa}°C</TableCell>
                      <TableCell>{getStatusBadge(report.statusPa)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-white/70 text-center py-8">Belum ada laporan</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
