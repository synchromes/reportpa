'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { 
  History, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  User,
  Calendar,
  FileText,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

interface ActivityLog {
  id: number;
  userId: number;
  action: string;
  description: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user: {
    id: number;
    fullName: string;
    nip: string;
    role: string;
  };
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function ActivitiesClient() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Fetch activities
  const fetchActivities = async (page: number = 1) => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (search) params.append('search', search);
      if (action) params.append('action', action);
      if (dateFrom) params.append('dateFrom', dateFrom);
      if (dateTo) params.append('dateTo', dateTo);

      const response = await fetch(`/api/activities?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch activities');
      }

      const data = await response.json();
      setActivities(data.activities);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Fetch activities error:', error);
      alert('Gagal memuat activity log');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchActivities(1);
  }, []);

  // Handle search
  const handleSearch = () => {
    fetchActivities(1);
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setSearch('');
    setAction('');
    setDateFrom('');
    setDateTo('');
    fetchActivities(1);
  };

  // Format date
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm', { locale: localeId });
    } catch {
      return dateString;
    }
  };

  // Get action color
  const getActionColor = (action: string) => {
    if (action.includes('CREATE') || action.includes('create')) {
      return 'text-green-400 bg-green-500/10 border-green-500/30';
    } else if (action.includes('UPDATE') || action.includes('update') || action.includes('edit')) {
      return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
    } else if (action.includes('DELETE') || action.includes('delete')) {
      return 'text-red-400 bg-red-500/10 border-red-500/30';
    } else if (action.includes('LOGIN') || action.includes('login')) {
      return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
    }
    return 'text-white/70 bg-white/5 border-white/10';
  };

  // Get role badge
  const getRoleBadge = (role: string) => {
    if (role === 'admin') {
      return <span className="px-2 py-0.5 text-xs rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">Admin</span>;
    }
    return <span className="px-2 py-0.5 text-xs rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">Petugas</span>;
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <Card className="bg-white/5 border-white/10 backdrop-blur">
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Cari aktivitas, user, atau deskripsi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
              </div>
              <Button
                onClick={handleSearch}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <Search className="w-4 h-4 mr-2" />
                Cari
              </Button>
              <Button
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="bg-white/5 border-white/10 text-white hover:bg-white/10"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="grid md:grid-cols-3 gap-4 p-4 bg-white/5 border border-white/10 rounded-lg">
                <div className="space-y-2">
                  <Label className="text-white text-sm">Aksi</Label>
                  <select
                    value={action}
                    onChange={(e) => setAction(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-md text-white text-sm"
                  >
                    <option value="">Semua Aksi</option>
                    <option value="CREATE">Create</option>
                    <option value="UPDATE">Update</option>
                    <option value="DELETE">Delete</option>
                    <option value="LOGIN">Login</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label className="text-white text-sm">Dari Tanggal</Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white text-sm">Sampai Tanggal</Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                </div>

                <div className="md:col-span-3 flex gap-2">
                  <Button
                    onClick={handleSearch}
                    className="bg-green-500 hover:bg-green-600 text-white"
                    size="sm"
                  >
                    Terapkan Filter
                  </Button>
                  <Button
                    onClick={handleClearFilters}
                    variant="outline"
                    className="bg-white/5 border-white/10 text-white hover:bg-white/10"
                    size="sm"
                  >
                    Reset Filter
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Activities List */}
      <Card className="bg-white/5 border-white/10 backdrop-blur">
        <CardContent className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-12 h-12 text-white/30 mx-auto mb-4" />
              <p className="text-white/70">Tidak ada activity log</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      {/* Action */}
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 text-xs font-semibold rounded border ${getActionColor(activity.action)}`}>
                          {activity.action}
                        </span>
                        {getRoleBadge(activity.user.role)}
                      </div>

                      {/* Description */}
                      {activity.description && (
                        <p className="text-white/90 text-sm">
                          {activity.description}
                        </p>
                      )}

                      {/* Meta Info */}
                      <div className="flex flex-wrap gap-4 text-xs text-white/50">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{activity.user.fullName} ({activity.user.nip})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(activity.createdAt)}</span>
                        </div>
                        {activity.ipAddress && (
                          <div className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            <span>IP: {activity.ipAddress}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && activities.length > 0 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-white/70">
                Menampilkan {(pagination.page - 1) * pagination.limit + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total} aktivitas
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => fetchActivities(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  variant="outline"
                  size="sm"
                  className="bg-white/5 border-white/10 text-white hover:bg-white/10 disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                <span className="text-white text-sm">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>

                <Button
                  onClick={() => fetchActivities(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  variant="outline"
                  size="sm"
                  className="bg-white/5 border-white/10 text-white hover:bg-white/10 disabled:opacity-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
