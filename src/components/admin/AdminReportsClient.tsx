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
import { ExportDialog } from '@/components/admin/ExportDialog';
import { ReportImageExport } from '@/components/admin/ReportImageExport';
import html2canvas from 'html2canvas';
import { Search, Loader2, FileText, Eye, Calendar, Filter, Download, RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/utils';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';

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
  mitraMux: string | null;
  photo: string | null;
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
  };
}

interface Location {
  id: number;
  name: string;
  code: string;
}

interface User {
  id: number;
  fullName: string;
  nip: string;
}

interface AdminReportsClientProps {
  adminName?: string;
}

export function AdminReportsClient({ adminName }: AdminReportsClientProps = {}) {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [imageExportData, setImageExportData] = useState<{
    reports: any[];
    locations: any[];
    date: string;
  } | null>(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [statusPaFilter, setStatusPaFilter] = useState('');
  const [gangguanFilter, setGangguanFilter] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  
  // Chart filters
  const [chartDays, setChartDays] = useState(14);
  const [locationChartFilter, setLocationChartFilter] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, search, dateFrom, dateTo, locationFilter, userFilter, statusPaFilter, gangguanFilter]);

  const fetchData = async () => {
    try {
      const [reportsRes, locationsRes, usersRes] = await Promise.all([
        fetch('/api/reports'),
        fetch('/api/locations'),
        fetch('/api/users?role=petugas'),
      ]);

      if (reportsRes.ok) {
        const reportsData = await reportsRes.json();
        // Ensure temperaturePa is number
        const cleanedData = reportsData.map((r: any) => ({
          ...r,
          temperaturePa: Number(r.temperaturePa) || 0,
          powerNominal: Number(r.powerNominal) || 0,
          powerReal: Number(r.powerReal) || 0,
        }));
        setReports(cleanedData);
        setFilteredReports(cleanedData);
      }

      if (locationsRes.ok) {
        const locationsData = await locationsRes.json();
        setLocations(locationsData);
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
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
          report.user.fullName.toLowerCase().includes(search.toLowerCase()) ||
          report.user.nip.includes(search) ||
          report.location.name.toLowerCase().includes(search.toLowerCase()) ||
          report.notes?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Date range filter
    if (dateFrom) {
      filtered = filtered.filter((report) => {
        const reportDate = new Date(report.reportDate).toISOString().split('T')[0];
        return reportDate >= dateFrom;
      });
    }

    if (dateTo) {
      filtered = filtered.filter((report) => {
        const reportDate = new Date(report.reportDate).toISOString().split('T')[0];
        return reportDate <= dateTo;
      });
    }

    // Location filter
    if (locationFilter) {
      filtered = filtered.filter((report) => report.location.name === locationFilter);
    }

    // User filter
    if (userFilter) {
      filtered = filtered.filter((report) => report.user.fullName === userFilter);
    }

    // Status PA filter
    if (statusPaFilter) {
      filtered = filtered.filter((report) => report.statusPa === statusPaFilter);
    }

    // Gangguan filter
    if (gangguanFilter) {
      filtered = filtered.filter((report) => report.serviceDisrupted === gangguanFilter);
    }

    setFilteredReports(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  };

  const clearFilters = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setLocationFilter('');
    setUserFilter('');
    setStatusPaFilter('');
    setGangguanFilter('');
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
    router.push(`/admin/reports/${reportId}`);
  };

  const handleExportClick = () => {
    setExportDialogOpen(true);
  };

  const handleImageExport = async (exportDateFrom: string, sendToWhatsApp: boolean = false) => {
    try {
      // Get data from API
      const response = await fetch('/api/reports/export-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ date: exportDateFrom }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch export data');
      }

      const data = await response.json();

      // Set data to trigger re-render
      setImageExportData(data);

      // Wait for React to render
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Find the hidden export element
      const exportElement = document.getElementById('hidden-image-export');
      if (!exportElement) {
        throw new Error('Export element not found');
      }

      // Capture with html2canvas
      const canvas = await html2canvas(exportElement, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
        width: 1200,
      });

      // Convert to blob and download
      canvas.toBlob(async (blob) => {
        if (blob) {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `Laporan_Rekap_Daily_${exportDateFrom}.png`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);

          // Send to WhatsApp if requested
          if (sendToWhatsApp) {
            try {
              // Convert canvas to base64
              const base64Image = canvas.toDataURL('image/png');
              
              // Send to WhatsApp API
              const whatsappResponse = await fetch('/api/whatsapp/send-image', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  imageBase64: base64Image,
                  date: exportDateFrom,
                }),
              });

              const result = await whatsappResponse.json();

              // Check both HTTP status and response data
              if (whatsappResponse.ok && result.success !== false) {
                alert('✅ Laporan berhasil dikirim ke WhatsApp!');
              } else {
                alert(`❌ Gagal mengirim ke WhatsApp: ${result.error || result.message || 'Unknown error'}`);
              }
            } catch (whatsappError) {
              console.error('WhatsApp send error:', whatsappError);
              alert('❌ Gagal mengirim ke WhatsApp. Silakan coba lagi.');
            }
          }
        }

        // Reset data
        setImageExportData(null);
      });

    } catch (error) {
      console.error('Image export error:', error);
      setImageExportData(null);
      throw error;
    }
  };

  const handleExport = async (format: 'excel' | 'pdf' | 'image', exportDateFrom: string, exportDateTo: string, allData: boolean, sendToWhatsApp: boolean = false) => {
    try {
      // Build query params
      const params = new URLSearchParams();
      
      // Use export dialog dates if provided, otherwise use current filters
      if (allData) {
        // Export all data - no date filter
      } else if (exportDateFrom || exportDateTo) {
        // Use dates from dialog
        if (exportDateFrom) params.append('dateFrom', exportDateFrom);
        if (exportDateTo) params.append('dateTo', exportDateTo);
      } else {
        // Use current page filters
        if (dateFrom) params.append('dateFrom', dateFrom);
        if (dateTo) params.append('dateTo', dateTo);
      }

      // Add other filters
      if (search) params.append('search', search);
      if (locationFilter) {
        const location = locations.find(l => l.name === locationFilter);
        if (location) params.append('location', location.id.toString());
      }
      if (userFilter) {
        const user = users.find(u => u.fullName === userFilter);
        if (user) params.append('user', user.id.toString());
      }
      if (statusPaFilter) params.append('statusPa', statusPaFilter);
      if (gangguanFilter) params.append('gangguan', gangguanFilter);

      // Handle image export differently
      if (format === 'image') {
        if (!exportDateFrom) {
          throw new Error('Tanggal harus dipilih untuk export image');
        }
        await handleImageExport(exportDateFrom, sendToWhatsApp);
        return;
      }

      // Determine endpoint and file extension
      const endpoint = format === 'excel' ? '/api/reports/export' : '/api/reports/export-pdf';
      const extension = format === 'excel' ? 'xlsx' : 'pdf';

      // Fetch file
      const response = await fetch(`${endpoint}?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Laporan_Temperature_PA_${new Date().toISOString().split('T')[0]}.${extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal export data. Silakan coba lagi.');
      throw error;
    }
  };

  const hasActiveFilters = search || dateFrom || dateTo || locationFilter || userFilter || statusPaFilter || gangguanFilter;

  // Temperature Analytics
  const getTemperatureStats = () => {
    // Filter by location for chart
    const chartReports = locationChartFilter 
      ? filteredReports.filter(r => r.location.name === locationChartFilter)
      : filteredReports;

    if (chartReports.length === 0) {
      return { min: 0, max: 0, avg: 0, count: 0 };
    }

    const temps = chartReports.map(r => Number(r.temperaturePa)).filter(t => !isNaN(t) && t > 0);
    
    if (temps.length === 0) {
      return { min: 0, max: 0, avg: 0, count: 0 };
    }

    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const sum = temps.reduce((a, b) => a + b, 0);
    const avg = sum / temps.length;

    return { 
      min: Math.round(min * 10) / 10, 
      max: Math.round(max * 10) / 10, 
      avg: Math.round(avg * 10) / 10,
      count: chartReports.length
    };
  };

  const getCombinedTemperatureData = () => {
    // Filter by location for chart
    const chartReports = locationChartFilter 
      ? filteredReports.filter(r => r.location.name === locationChartFilter)
      : filteredReports;

    // Group by date and location
    const dateLocationGroups: { [key: string]: { [key: string]: number[] } } = {};
    
    chartReports.forEach(report => {
      const date = new Date(report.reportDate).toISOString().split('T')[0];
      const location = report.location.name;
      
      if (!dateLocationGroups[date]) {
        dateLocationGroups[date] = {};
      }
      if (!dateLocationGroups[date][location]) {
        dateLocationGroups[date][location] = [];
      }
      const temp = Number(report.temperaturePa);
      if (!isNaN(temp) && temp > 0) {
        dateLocationGroups[date][location].push(temp);
      }
    });

    // Get all unique locations from chart reports
    const allLocations = Array.from(new Set(chartReports.map(r => r.location.name)));
    
    // Sort dates and take last N days based on filter
    const sortedDates = Object.keys(dateLocationGroups).sort().slice(-chartDays);
    
    // Build chart data
    const chartData = sortedDates.map(date => {
      const dataPoint: any = {
        date: new Date(date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        fullDate: date,
      };
      
      // For each location, calculate avg/min/max
      allLocations.forEach(location => {
        const temps = dateLocationGroups[date][location] || [];
        if (temps.length > 0) {
          const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
          dataPoint[`${location}_avg`] = Math.round(avg * 10) / 10;
          dataPoint[`${location}_min`] = Math.min(...temps);
          dataPoint[`${location}_max`] = Math.max(...temps);
          dataPoint[`${location}_count`] = temps.length;
        }
      });
      
      return dataPoint;
    });

    // Get location colors and stats
    const locationColors = [
      '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981',
      '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
      '#d946ef', '#ec4899', '#f43f5e', '#fb923c', '#fbbf24',
    ];

    // Filter chartReports by date range (last N days only)
    const dateFilteredReports = chartReports.filter(r => {
      const reportDate = new Date(r.reportDate).toISOString().split('T')[0];
      return sortedDates.includes(reportDate);
    });

    const locationStats = allLocations.map((location, index) => {
      const locationReports = dateFilteredReports.filter(r => r.location.name === location);
      const temps = locationReports.map(r => Number(r.temperaturePa)).filter(t => !isNaN(t) && t > 0);
      
      if (temps.length === 0) return null;
      
      return {
        name: location,
        avgTemp: Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10,
        minTemp: Math.min(...temps),
        maxTemp: Math.max(...temps),
        count: temps.length,
        color: locationColors[index % locationColors.length],
      };
    }).filter(Boolean);

    return {
      chartData,
      locations: locationStats.sort((a: any, b: any) => b.avgTemp - a.avgTemp),
    };
  };

  const getTemperatureDistribution = () => {
    // Filter by location for chart
    const chartReports = locationChartFilter 
      ? filteredReports.filter(r => r.location.name === locationChartFilter)
      : filteredReports;

    // Filter by date range (last N days)
    if (chartReports.length > 0) {
      // Get dates from last N days
      const allDates = chartReports.map(r => new Date(r.reportDate).toISOString().split('T')[0]);
      const uniqueDates = Array.from(new Set(allDates)).sort();
      const recentDates = uniqueDates.slice(-chartDays);
      
      // Filter reports to only include recent dates
      const recentReports = chartReports.filter(r => {
        const reportDate = new Date(r.reportDate).toISOString().split('T')[0];
        return recentDates.includes(reportDate);
      });

      // Create temperature ranges
      const ranges = [
        { range: '< 40°C', min: 0, max: 40, count: 0, color: '#10b981' },
        { range: '40-45°C', min: 40, max: 45, count: 0, color: '#3b82f6' },
        { range: '45-50°C', min: 45, max: 50, count: 0, color: '#f59e0b' },
        { range: '50-55°C', min: 50, max: 55, count: 0, color: '#f97316' },
        { range: '> 55°C', min: 55, max: 999, count: 0, color: '#ef4444' },
      ];

      recentReports.forEach(report => {
        const temp = Number(report.temperaturePa);
        if (!isNaN(temp) && temp > 0) {
          const range = ranges.find(r => temp >= r.min && temp < r.max);
          if (range) range.count++;
        }
      });

      return ranges;
    }

    // Return empty ranges if no data
    return [
      { range: '< 40°C', min: 0, max: 40, count: 0, color: '#10b981' },
      { range: '40-45°C', min: 40, max: 45, count: 0, color: '#3b82f6' },
      { range: '45-50°C', min: 45, max: 50, count: 0, color: '#f59e0b' },
      { range: '50-55°C', min: 50, max: 55, count: 0, color: '#f97316' },
      { range: '> 55°C', min: 55, max: 999, count: 0, color: '#ef4444' },
    ];
  };

  // Get unique locations for chart filter
  const uniqueChartLocations = Array.from(new Set(filteredReports.map(r => r.location.name))).sort();

  const tempStats = getTemperatureStats();
  const { chartData: combinedChartData, locations: locationStats } = getCombinedTemperatureData();
  const distributionData = getTemperatureDistribution();

  return (
    <div className="space-y-6">
      {/* Temperature Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card backdrop-blur-xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Suhu Rata-rata</p>
                <p className="text-white text-3xl font-bold mt-1">{tempStats.avg > 0 ? tempStats.avg.toFixed(1) : '0.0'}°C</p>
                <p className="text-white/50 text-xs mt-1">
                  {locationChartFilter ? `${locationChartFilter} - ` : ''}{tempStats.count} laporan
                </p>
              </div>
              <Activity className="w-10 h-10 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Suhu Terendah</p>
                <p className="text-white text-3xl font-bold mt-1">{tempStats.min > 0 ? tempStats.min.toFixed(1) : '0.0'}°C</p>
                <p className="text-white/50 text-xs mt-1">{locationChartFilter || 'Semua Lokasi'}</p>
              </div>
              <TrendingDown className="w-10 h-10 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-gradient-to-br from-red-500/20 to-red-600/20 border-red-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Suhu Tertinggi</p>
                <p className="text-white text-3xl font-bold mt-1">{tempStats.max > 0 ? tempStats.max.toFixed(1) : '0.0'}°C</p>
                <p className="text-white/50 text-xs mt-1">{locationChartFilter || 'Semua Lokasi'}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Rentang Suhu</p>
                <p className="text-white text-3xl font-bold mt-1">{tempStats.max > 0 ? (tempStats.max - tempStats.min).toFixed(1) : '0.0'}°C</p>
                <p className="text-white/50 text-xs mt-1">Stability indicator</p>
              </div>
              <div className="w-10 h-10 flex items-center justify-center text-2xl">📊</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Combined Temperature Chart */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle className="text-white">📈 Grafik Suhu per Lokasi</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              {/* Location Filter */}
              <div className="flex items-center gap-2">
                <Label className="text-white text-sm">Lokasi Transmisi:</Label>
                <select
                  value={locationChartFilter}
                  onChange={(e) => setLocationChartFilter(e.target.value)}
                  className="h-9 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
                >
                  <option value="">Semua Lokasi</option>
                  {uniqueChartLocations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
              {/* Days Filter */}
              <div className="flex items-center gap-2">
                <Label className="text-white text-sm">Tampilkan:</Label>
                <select
                  value={chartDays}
                  onChange={(e) => setChartDays(Number(e.target.value))}
                  className="h-9 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
                >
                  <option value={7}>7 Hari</option>
                  <option value={14}>14 Hari</option>
                  <option value={30}>30 Hari</option>
                  <option value={60}>60 Hari</option>
                  <option value={90}>90 Hari</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {combinedChartData.length > 0 ? (
            <div className="space-y-4">
              {/* Chart */}
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={combinedChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis 
                    dataKey="date" 
                    stroke="rgba(255,255,255,0.7)" 
                    style={{ fontSize: '12px' }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    stroke="rgba(255,255,255,0.7)" 
                    style={{ fontSize: '12px' }}
                    label={{ value: 'Suhu (°C)', angle: -90, position: 'insideLeft', style: { fill: 'rgba(255,255,255,0.7)' } }}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const dataPoint = payload[0]?.payload;
                        // Get locations that have data for this date
                        const activeLocations = locationStats.filter((loc: any) => {
                          const avgKey = `${loc.name}_avg`;
                          return dataPoint && dataPoint[avgKey];
                        });

                        // Split into columns for better display
                        const halfLength = Math.ceil(activeLocations.length / 2);
                        const leftColumn = activeLocations.slice(0, halfLength);
                        const rightColumn = activeLocations.slice(halfLength);

                        return (
                          <div className="bg-black/95 border border-white/20 rounded-lg p-3 shadow-2xl" style={{ maxWidth: '500px' }}>
                            <p className="text-white font-bold mb-3 pb-2 border-b border-white/20">{label}</p>
                            <div className="grid grid-cols-2 gap-3">
                              {/* Left Column */}
                              <div className="space-y-2">
                                {leftColumn.map((loc: any) => {
                                  const avgKey = `${loc.name}_avg`;
                                  const minKey = `${loc.name}_min`;
                                  const maxKey = `${loc.name}_max`;
                                  return (
                                    <div key={loc.name} className="text-xs">
                                      <div className="flex items-center gap-1.5 mb-1">
                                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: loc.color }} />
                                        <span className="text-white font-semibold text-[11px] truncate">{loc.name}</span>
                                      </div>
                                      <div className="ml-4 space-y-0.5">
                                        <div className="text-white/90">Avg: <span className="font-bold text-white">{dataPoint[avgKey]}°C</span></div>
                                        <div className="text-blue-300/80">Min: {dataPoint[minKey]}°C</div>
                                        <div className="text-orange-300/80">Max: {dataPoint[maxKey]}°C</div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {/* Right Column */}
                              {rightColumn.length > 0 && (
                                <div className="space-y-2">
                                  {rightColumn.map((loc: any) => {
                                    const avgKey = `${loc.name}_avg`;
                                    const minKey = `${loc.name}_min`;
                                    const maxKey = `${loc.name}_max`;
                                    return (
                                      <div key={loc.name} className="text-xs">
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: loc.color }} />
                                          <span className="text-white font-semibold text-[11px] truncate">{loc.name}</span>
                                        </div>
                                        <div className="ml-4 space-y-0.5">
                                          <div className="text-white/90">Avg: <span className="font-bold text-white">{dataPoint[avgKey]}°C</span></div>
                                          <div className="text-blue-300/80">Min: {dataPoint[minKey]}°C</div>
                                          <div className="text-orange-300/80">Max: {dataPoint[maxKey]}°C</div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    wrapperStyle={{ 
                      paddingTop: '20px',
                      maxHeight: '100px',
                      overflowY: 'auto',
                    }}
                    formatter={(value) => {
                      if (value.includes('_avg')) {
                        return value.replace('_avg', '');
                      }
                      return value;
                    }}
                  />
                  {locationStats.map((loc: any) => (
                    <Line
                      key={loc.name}
                      type="monotone"
                      dataKey={`${loc.name}_avg`}
                      stroke={loc.color}
                      strokeWidth={2}
                      dot={{ fill: loc.color, r: 3 }}
                      activeDot={{ r: 5 }}
                      name={loc.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>

              {/* Location Stats Summary */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-4 border-t border-white/10">
                {locationStats.slice(0, 10).map((loc: any) => (
                  <div 
                    key={loc.name} 
                    className="p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: loc.color }} />
                      <p className="text-white text-xs font-medium truncate">{loc.name}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-white/60">Avg:</span>
                        <span className="text-white font-bold">{loc.avgTemp}°C</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-blue-300">Min:</span>
                        <span className="text-blue-300">{loc.minTemp}°C</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-orange-300">Max:</span>
                        <span className="text-orange-300">{loc.maxTemp}°C</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Data:</span>
                        <span className="text-white/60">{loc.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[400px]">
              <div className="text-center">
                <FileText className="w-12 h-12 text-white/30 mx-auto mb-3" />
                <p className="text-white/50">Tidak ada data untuk ditampilkan</p>
                <p className="text-white/30 text-sm mt-1">Coba ubah filter atau periode waktu</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Temperature Distribution */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <CardTitle className="text-white">📊 Distribusi Suhu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {distributionData.map((range, index) => (
              <div key={index} className="text-center p-4 rounded-lg" style={{ backgroundColor: `${range.color}20`, border: `1px solid ${range.color}50` }}>
                <p className="text-white/70 text-sm">{range.range}</p>
                <p className="text-white text-3xl font-bold mt-2">{range.count}</p>
                <p className="text-white/50 text-xs mt-1">laporan</p>
                <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-500" 
                    style={{ 
                      width: `${filteredReports.length > 0 ? (range.count / filteredReports.length) * 100 : 0}%`,
                      backgroundColor: range.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Total Laporan</p>
                <p className="text-white text-3xl font-bold mt-1">{reports.length}</p>
              </div>
              <FileText className="w-10 h-10 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Hari Ini</p>
                <p className="text-white text-3xl font-bold mt-1">
                  {reports.filter(r => {
                    const today = new Date().toISOString().split('T')[0];
                    const reportDate = new Date(r.reportDate).toISOString().split('T')[0];
                    return reportDate === today;
                  }).length}
                </p>
              </div>
              <Calendar className="w-10 h-10 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Ada Gangguan</p>
                <p className="text-white text-3xl font-bold mt-1">
                  {reports.filter(r => r.serviceDisrupted === 'Ya').length}
                </p>
              </div>
              <div className="w-10 h-10 flex items-center justify-center text-2xl">⚠️</div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">Hasil Filter</p>
                <p className="text-white text-3xl font-bold mt-1">{filteredReports.length}</p>
              </div>
              <Filter className="w-10 h-10 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Table */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-6 h-6" />
              Daftar Laporan
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => fetchData()}
                variant="outline"
                size="sm"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button
                onClick={handleExportClick}
                disabled={filteredReports.length === 0}
                variant="outline"
                size="sm"
                className="bg-green-500/20 border-green-500/50 text-white hover:bg-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <PaginationSelect value={itemsPerPage} onChange={handleItemsPerPageChange} />
            {hasActiveFilters && (
              <Button
                onClick={clearFilters}
                variant="outline"
                size="sm"
                className="bg-red-500/20 border-red-500/50 text-white hover:bg-red-500/30"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
            <div>
              <Label className="text-white text-xs">Cari</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Transmisi, petugas, lokasi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-9 text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-white text-xs">Dari Tanggal</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1 h-9 text-sm"
              />
            </div>

            <div>
              <Label className="text-white text-xs">Sampai Tanggal</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1 h-9 text-sm"
              />
            </div>

            <div>
              <Label className="text-white text-xs">Lokasi</Label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full h-9 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="">Semua Lokasi</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.name}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-white text-xs">Petugas</Label>
              <select
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="w-full h-9 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="">Semua Petugas</option>
                {users.map((user) => (
                  <option key={user.id} value={user.fullName}>
                    {user.fullName} ({user.nip})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-white text-xs">Status PA</Label>
              <select
                value={statusPaFilter}
                onChange={(e) => setStatusPaFilter(e.target.value)}
                className="w-full h-9 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="">Semua Status</option>
                <option value="Normal">Normal</option>
                <option value="1F">1F</option>
                <option value="2F">2F</option>
                <option value="3F">3F</option>
                <option value="4F">4F</option>
                <option value="Off">Off</option>
              </select>
            </div>

            <div>
              <Label className="text-white text-xs">Gangguan</Label>
              <select
                value={gangguanFilter}
                onChange={(e) => setGangguanFilter(e.target.value)}
                className="w-full h-9 mt-1 rounded-md border px-3 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 [&>option]:bg-slate-800 [&>option]:text-white"
              >
                <option value="">Semua</option>
                <option value="Ya">Ada Gangguan</option>
                <option value="Tidak">Tidak Ada</option>
              </select>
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
                    <TableHead className="text-white/90">ID</TableHead>
                    <TableHead className="text-white/90">Tanggal</TableHead>
                    <TableHead className="text-white/90">Waktu</TableHead>
                    <TableHead className="text-white/90">Petugas</TableHead>
                    <TableHead className="text-white/90">Lokasi</TableHead>
                    <TableHead className="text-white/90">Transmisi</TableHead>
                    <TableHead className="text-white/90">Status PA</TableHead>
                    <TableHead className="text-white/90">Temp.</TableHead>
                    <TableHead className="text-white/90">Gangguan</TableHead>
                    <TableHead className="text-white/90 text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.length > 0 ? (
                    currentItems.map((report) => (
                      <TableRow
                        key={report.id}
                        className={`border-white/10 hover:bg-white/5 cursor-pointer ${report.isLate ? 'bg-yellow-500/10' : ''}`}
                        onClick={() => handleViewDetail(report.id)}
                      >
                        <TableCell className="text-white font-mono">#{report.id}</TableCell>
                        <TableCell className="text-white">{formatDate(report.reportDate)}</TableCell>
                        <TableCell className="text-white">
                          <div className="flex items-center gap-2">
                            {formatTime(report.reportTime)}
                            {report.isLate && (
                              <span className="text-xs px-2 py-0.5 bg-yellow-500/30 text-yellow-300 rounded-full border border-yellow-500/50">
                                TELAT
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-white">
                          <div className="text-sm">
                            <div>{report.user.fullName}</div>
                            <div className="text-white/50 text-xs">{report.user.nip}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-white">{report.location.name}</TableCell>
                        <TableCell className="text-white">{report.transmisiBrand}</TableCell>
                        <TableCell>{getStatusBadge(report.statusPa)}</TableCell>
                        <TableCell className="text-white">{report.temperaturePa}°C</TableCell>
                        <TableCell>
                          {report.serviceDisrupted === 'Ya' ? (
                            <Badge variant="warning">Ya</Badge>
                          ) : (
                            <Badge variant="success">Tidak</Badge>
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
                      <TableCell colSpan={10} className="text-center py-12">
                        <div className="flex flex-col items-center gap-4">
                          <FileText className="w-12 h-12 text-white/30" />
                          <div>
                            <p className="text-white font-medium">
                              {hasActiveFilters ? 'Tidak ada laporan yang sesuai filter' : 'Belum ada laporan'}
                            </p>
                            <p className="text-white/70 text-sm mt-1">
                              {hasActiveFilters ? 'Coba ubah atau clear filter' : 'Laporan akan muncul di sini'}
                            </p>
                          </div>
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

      {/* Export Dialog */}
      <ExportDialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        onExport={handleExport}
      />

      {/* Hidden Image Export Container */}
      {imageExportData && (
        <div 
          id="hidden-image-export" 
          style={{ 
            position: 'fixed',
            left: '-9999px',
            top: 0,
            width: '1200px',
            backgroundColor: 'white',
          }}
        >
          <ReportImageExport
            reports={imageExportData.reports}
            allLocations={imageExportData.locations}
            selectedDate={imageExportData.date}
            adminName={adminName}
          />
        </div>
      )}
    </div>
  );
}
