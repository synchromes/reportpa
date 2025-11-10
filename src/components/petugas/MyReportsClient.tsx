'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pagination, PaginationSelect } from '@/components/ui/pagination';
import { Search, Loader2, FileText, Plus, Eye, Calendar } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/utils';

interface Report {
  id: number;
  reportDate: Date;
  reportTime: Date;
  transmisiBrand: string;
  statusMux: string;
  statusPa: string;
  exiter: string | null;
  powerNominal: number;
  powerReal: number;
  temperaturePa: number;
  serviceDisrupted: string;
  disruptionTime: Date | null;
  disruptionDuration: number | null;
  disruptionDescription: string | null;
  mitraMux: string | null;
  photo: string | null;
  notes: string | null;
  createdAt: Date;
  location: {
    name: string;
    code: string;
  };
}

export function MyReportsClient() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, search, dateFilter]);

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/reports');
      if (!response.ok) throw new Error('Failed to fetch reports');
      const data = await response.json();
      setReports(data);
      setFilteredReports(data);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = [...reports];

    // Search filter
    if (search) {
      filtered = filtered.filter(
        (report) =>
          report.transmisiBrand.toLowerCase().includes(search.toLowerCase()) ||
          report.mitraMux?.toLowerCase().includes(search.toLowerCase()) ||
          report.notes?.toLowerCase().includes(search.toLowerCase()) ||
          report.location.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter((report) => {
        const reportDate = new Date(report.reportDate).toISOString().split('T')[0];
        return reportDate === dateFilter;
      });
    }

    setFilteredReports(filtered);
    setCurrentPage(1); // Reset to first page when filtering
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

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredReports.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  const handleViewDetail = (reportId: number) => {
    router.push(`/petugas/reports/${reportId}`);
  };

  return (
    <div className="space-y-6">
      {/* Quick Action */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Total Laporan Anda</p>
              <p className="text-white text-3xl font-bold mt-1">{reports.length}</p>
            </div>
            <Button
              onClick={() => router.push('/petugas/reports/create')}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Buat Laporan Baru
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Daftar Laporan
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <PaginationSelect value={itemsPerPage} onChange={handleItemsPerPageChange} />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-white">Cari</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Cari transmisi, mitra mux, lokasi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label className="text-white">Filter Tanggal</Label>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/20 hover:bg-white/5">
                    <TableHead className="text-white/90">Tanggal</TableHead>
                    <TableHead className="text-white/90">Waktu</TableHead>
                    <TableHead className="text-white/90">Lokasi</TableHead>
                    <TableHead className="text-white/90">Transmisi</TableHead>
                    <TableHead className="text-white/90">Status PA</TableHead>
                    <TableHead className="text-white/90">Temp. PA</TableHead>
                    <TableHead className="text-white/90">Gangguan</TableHead>
                    <TableHead className="text-white/90 text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.length > 0 ? (
                    currentItems.map((report) => (
                      <TableRow
                        key={report.id}
                        className="border-white/10 hover:bg-white/5 cursor-pointer"
                        onClick={() => handleViewDetail(report.id)}
                      >
                        <TableCell className="text-white">
                          {formatDate(report.reportDate)}
                        </TableCell>
                        <TableCell className="text-white">{formatTime(report.reportTime)}</TableCell>
                        <TableCell className="text-white">{report.location.name}</TableCell>
                        <TableCell className="text-white">{report.transmisiBrand}</TableCell>
                        <TableCell>{getStatusBadge(report.statusPa)}</TableCell>
                        <TableCell className="text-white">{report.temperaturePa}°C</TableCell>
                        <TableCell>
                          {report.serviceDisrupted === 'Ya' ? (
                            <Badge variant="warning">Ada Gangguan</Badge>
                          ) : (
                            <Badge variant="success">Normal</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewDetail(report.id);
                            }}
                            className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <div className="flex flex-col items-center gap-4">
                          <FileText className="w-12 h-12 text-white/30" />
                          <div>
                            <p className="text-white font-medium">
                              {search || dateFilter ? 'Tidak ada laporan yang sesuai' : 'Belum ada laporan'}
                            </p>
                            <p className="text-white/70 text-sm mt-1">
                              {search || dateFilter
                                ? 'Coba ubah filter pencarian'
                                : 'Mulai buat laporan pertama Anda'}
                            </p>
                          </div>
                          {!search && !dateFilter && (
                            <Button
                              onClick={() => router.push('/petugas/reports/create')}
                              className="bg-blue-500 hover:bg-blue-600"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Buat Laporan Pertama
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {!loading && filteredReports.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredReports.length}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
